import { describe, expect, it } from "vitest";
import { CREATORS } from "@/data";
import { buildPlan, MAX_PICKS, MAX_SHARE_OF_FREE_BUDGET, scoreCreator, WEIGHTS } from "./score";
import { campaignTotals } from "./budget";
import type { Creator } from "@/types";

const maxF = Math.max(...CREATORS.map((c) => c.followers));
const base: Creator = CREATORS.find((c) => c.id === "k01")!;

describe("weights", () => {
  it("sum to 1 for each objective", () => {
    for (const w of Object.values(WEIGHTS)) {
      expect(w.alcance + w.interaccion + w.encaje + w.precio).toBeCloseTo(1, 10);
    }
  });
});

describe("scoreCreator", () => {
  it("the objective changes the ranking: reach favors the big creator, conversions the most engaged", () => {
    const grande: Creator = { ...base, id: "g", followers: 800000, engagement: 2.5, fee: 3000 };
    const interactivo: Creator = { ...base, id: "i", followers: 60000, engagement: 7.0, fee: 3000 };
    const alc = (c: Creator) => scoreCreator(c, "alcance", base.niche, maxF).total;
    const conv = (c: Creator) => scoreCreator(c, "conversiones", base.niche, maxF).total;
    expect(alc(grande)).toBeGreaterThan(alc(interactivo));
    expect(conv(interactivo)).toBeGreaterThan(conv(grande));
  });

  it("penalizes low brand safety", () => {
    const safe = scoreCreator({ ...base, brandSafety: "high" }, "conversiones", base.niche, maxF);
    const risky = scoreCreator({ ...base, brandSafety: "low" }, "conversiones", base.niche, maxF);
    expect(safe.total - risky.total).toBeCloseTo(0.25, 10);
    expect(risky.penalty).toBe(0.25);
  });

  it("a creator from another niche scores lower on fit", () => {
    const inNiche = scoreCreator(base, "conversiones", base.niche, maxF);
    const outNiche = scoreCreator(base, "conversiones", "Gaming", maxF);
    expect(outNiche.parts.encaje).toBeLessThan(inNiche.parts.encaje);
    expect(outNiche.total).toBeLessThan(inNiche.total);
  });

  it("keeps every part between 0 and 1 and the total non-negative", () => {
    for (const c of CREATORS) {
      const s = scoreCreator(c, "alcance", "Fintech", maxF);
      for (const v of Object.values(s.parts)) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
      expect(s.total).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("buildPlan", () => {
  const input = { creators: CREATORS, alreadyAssigned: [], objective: "conversiones" as const, campaignNiche: "AI & development" as const, budget: 12000, spent: 0 };

  it("stays within the budget and the creator limit", () => {
    const plan = buildPlan(input);
    const cost = plan.picks.reduce((s, p) => s + p.creator.fee, 0);
    expect(cost).toBeLessThanOrEqual(12000);
    expect(plan.picks.length).toBeLessThanOrEqual(MAX_PICKS);
    expect(plan.left).toBe(12000 - cost);
  });

  it("does not repeat already assigned creators", () => {
    const plan = buildPlan({ ...input, alreadyAssigned: [{ creatorId: "k09", status: "ok", posts: 1 }] });
    expect(plan.picks.some((p) => p.creator.id === "k09")).toBe(false);
  });

  it("spreads the spend: no one exceeds the free-budget cap (except the fallback case)", () => {
    const plan = buildPlan(input);
    if (plan.picks.length > 1) {
      for (const p of plan.picks) expect(p.creator.fee).toBeLessThanOrEqual(12000 * MAX_SHARE_OF_FREE_BUDGET);
    }
  });

  it("returns an empty plan if no one fits", () => {
    const plan = buildPlan({ ...input, budget: 500 });
    expect(plan.picks).toHaveLength(0);
    expect(plan.left).toBe(500);
  });

  it("with no applicable cap, picks the best one that fits", () => {
    const plan = buildPlan({ ...input, budget: 4300 }); // the cap (€1,935) leaves out almost everyone
    expect(plan.picks.length).toBeGreaterThan(0);
    expect(plan.picks[0].creator.fee).toBeLessThanOrEqual(4300);
  });
});

describe("campaignTotals", () => {
  it("sums cost, reach and split by platform", () => {
    const t = campaignTotals(10000, [{ creatorId: "k01", status: "pub", posts: 1 }, { creatorId: "k04", status: "prop", posts: 2 }], CREATORS);
    expect(t.spent).toBe(3400 + 900 * 2);
    expect(t.left).toBe(10000 - 5200);
    expect(t.byPlatform.yt).toBe(3400);
    expect(t.byPlatform.x).toBe(1800);
    expect(t.cpm).toBeGreaterThan(0);
  });
  it("with no assignments, CPM is zero", () => {
    expect(campaignTotals(5000, [], CREATORS).cpm).toBe(0);
  });
});

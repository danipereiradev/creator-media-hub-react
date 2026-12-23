import { useState } from "react";
import { CAMPAIGNS, CREATORS } from "@/data";
import { campaignTotals } from "@/lib/budget";
import { eur, compact } from "@/lib/format";
import { buildPlan, WEIGHTS } from "@/lib/score";
import type { Action } from "@/state";
import type { AssignmentsByCampaign, Objective, Plan } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Label, Select, Slider } from "@/components/ui/field";
import { PlatformCell } from "./shared";

const PART_LABELS = { alcance: "Reach", interaccion: "Engagement", encaje: "Niche fit", precio: "Price" } as const;

interface Props {
  campaignId: string;
  onSelect: (id: string) => void;
  assignments: AssignmentsByCampaign;
  dispatch: (a: Action) => void;
  onApplied: () => void;
}

export function PlannerView({ campaignId, onSelect, assignments, dispatch, onApplied }: Props) {
  const camp = CAMPAIGNS.find((c) => c.id === campaignId)!;
  const [objective, setObjective] = useState<Objective>("conversiones");
  const [budget, setBudget] = useState(camp.budget);
  const [plan, setPlan] = useState<Plan | null>(null);

  const list = assignments[campaignId] ?? [];
  const spent = campaignTotals(budget, list, CREATORS).spent;
  const w = WEIGHTS[objective];

  const generate = () =>
    setPlan(buildPlan({ creators: CREATORS, alreadyAssigned: list, objective, campaignNiche: camp.niche, budget, spent }));

  const change = <T,>(setter: (v: T) => void) => (v: T) => { setter(v); setPlan(null); };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-2xl font-bold">Plan assistant</h2>
        <p className="mt-1 max-w-[68ch] text-muted-foreground">
          Suggests which creators to hire with the remaining budget and explains each score. It uses visible rules, no language model: it is meant to validate the flow before connecting one.
        </p>
      </div>

      <Card>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] items-end gap-3.5">
          <label className="flex flex-col gap-1"><Label>Campaign</Label>
            <Select value={campaignId} onChange={(e) => { onSelect(e.target.value); setBudget(CAMPAIGNS.find((c) => c.id === e.target.value)!.budget); setPlan(null); }}>
              {CAMPAIGNS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select></label>
          <label className="flex flex-col gap-1"><Label>Objective</Label>
            <Select value={objective} onChange={(e) => change(setObjective)(e.target.value as Objective)}>
              <option value="conversiones">Conversions (engagement and fit)</option>
              <option value="alcance">Brand reach</option>
            </Select></label>
          <label className="flex flex-col gap-1"><Label>Campaign budget</Label>
            <output className="font-mono text-base font-semibold tabular-nums">{eur(budget)}</output>
            <Slider min={3000} max={20000} step={500} value={budget} onChange={(e) => change(setBudget)(+e.target.value)} /></label>
          <div><Button onClick={generate}>Generate plan</Button></div>
        </div>
        <p className="mt-3 text-[13px] text-muted-foreground">
          Already committed: <b className="tabular-nums text-foreground">{eur(spent)}</b> · Objective weights: reach {w.alcance * 100}%, engagement {w.interaccion * 100}%, fit {w.encaje * 100}%, price {w.precio * 100}%.
        </p>
      </Card>

      {plan ? (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Proposed plan for “{camp.name}”</CardTitle>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[13px] tabular-nums text-muted-foreground">
                Plan cost {eur(plan.picks.reduce((s, p) => s + p.creator.fee, 0))} · remaining {eur(plan.left)}
              </span>
              <Button disabled={plan.picks.length === 0} onClick={() => { dispatch({ type: "apply", campaignId, creators: plan.picks.map((p) => p.creator) }); setPlan(null); onApplied(); }}>
                Apply to campaign
              </Button>
            </div>
          </div>
          {plan.picks.length === 0 && <p className="mt-3 text-muted-foreground">No creators fit in the remaining budget. Raise the budget or remove someone from the campaign.</p>}
          {plan.picks.map(({ creator: c, score }) => (
            <div key={c.id} className="grid items-center gap-3.5 border-b py-3 last:border-b-0 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto]">
              <div>
                <b className="font-semibold">{c.name}</b> <span className="text-[13px] text-muted-foreground">{c.handle}</span>
                <div className="text-[13px]"><PlatformCell id={c.platform} /> · {c.niche} · {compact(c.followers)} · {eur(c.fee)}</div>
              </div>
              <div className="flex flex-col gap-1.5">
                {(Object.keys(score.parts) as (keyof typeof PART_LABELS)[]).map((k) => (
                  <div key={k} className="grid grid-cols-[92px_1fr_34px] items-center gap-2 text-xs text-muted-foreground">
                    <span>{PART_LABELS[k]}</span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-border"><i className="block h-full bg-primary" style={{ width: `${Math.round(score.parts[k] * 100)}%` }} /></span>
                    <span className="tabular-nums">{Math.round(score.parts[k] * 100)}</span>
                  </div>
                ))}
                {score.penalty > 0 && <div className="text-xs text-warning">Brand safety penalty: −{Math.round(score.penalty * 100)} pts</div>}
              </div>
              <div className="text-right"><div className="font-mono text-xl font-semibold">{Math.round(score.total * 100)}</div><div className="text-[13px] text-muted-foreground">score</div></div>
            </div>
          ))}
        </Card>
      ) : (
        <p className="rounded-lg border border-dashed p-3 text-[13px] text-muted-foreground">
          Choose an objective and budget and click “Generate plan”. After applying it you will see the split in the Campaigns tab.
        </p>
      )}
    </div>
  );
}

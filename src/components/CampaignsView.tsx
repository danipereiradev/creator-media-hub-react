import { CAMPAIGNS, CREATORS, PLATFORMS } from "@/data";
import { assignmentCost, assignmentReach, campaignTotals } from "@/lib/budget";
import { compact, eur, num } from "@/lib/format";
import type { Action } from "@/state";
import type { AssignmentsByCampaign, AssignmentStatus, PlatformId } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableHead, TableRow, Td, Th } from "@/components/ui/table";
import { Kpi, PlatformCell } from "./shared";

const STATUS: Record<AssignmentStatus, { label: string; variant: "neutral" | "warning" | "success" }> = {
  prop: { label: "Proposed", variant: "neutral" },
  ok: { label: "Confirmed", variant: "warning" },
  pub: { label: "Published", variant: "success" },
};

interface Props {
  campaignId: string;
  onSelect: (id: string) => void;
  assignments: AssignmentsByCampaign;
  dispatch: (a: Action) => void;
  goTo: (tab: "creadores" | "planificador") => void;
}

export function CampaignsView({ campaignId, onSelect, assignments, dispatch, goTo }: Props) {
  const camp = CAMPAIGNS.find((c) => c.id === campaignId)!;
  const list = assignments[campaignId] ?? [];
  const t = campaignTotals(camp.budget, list, CREATORS);
  const pctSpent = Math.round((t.spent / t.budget) * 100);

  return (
    <div className="grid gap-5 md:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="flex flex-col gap-2">
        <h2 className="text-base font-bold">Campaigns</h2>
        {CAMPAIGNS.map((c) => {
          const ct = campaignTotals(c.budget, assignments[c.id] ?? [], CREATORS);
          const active = c.id === campaignId;
          return (
            <button
              key={c.id}
              onClick={() => onSelect(c.id)}
              aria-pressed={active}
              className={`rounded-lg border border-l-4 p-3 text-left ${active ? "border-l-primary bg-primary-soft" : "border-l-transparent bg-card"}`}
            >
              <b className="block font-semibold">{c.name}</b>
              <span className="text-[13px] text-muted-foreground">{c.goal} · {c.weeks}</span>
              <span className="block text-[13px] tabular-nums text-muted-foreground">{eur(ct.spent)} of {eur(c.budget)}</span>
            </button>
          );
        })}
        <p className="rounded-lg border border-dashed p-2.5 text-[13px] text-muted-foreground">
          Everything is fictional. Reach is a prototype estimate: 20% of the audience per post.
        </p>
      </aside>

      <section className="flex min-w-0 flex-col gap-4">
        <div>
          <h2 className="text-2xl font-bold">{camp.name}</h2>
          <p className="mt-1 text-muted-foreground">{camp.goal} · {camp.weeks} · niche {camp.niche}</p>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
          <Kpi label="Budget" value={eur(t.budget)} note={`${t.count} creators`} />
          <Kpi label="Committed" value={eur(t.spent)} note={`${pctSpent}% of total`} />
          <Kpi label="Available" value={eur(t.left)} note={t.left < 0 ? "Over budget" : "Room for more creators"} tone={t.left < 0 ? "danger" : undefined} />
          <Kpi label="Estimated reach" value={compact(t.reach)} note={t.cpm ? `CPM ${eur(t.cpm)}` : "CPM —"} />
        </div>

        <Card>
          <CardTitle className="mb-2">Budget split by platform</CardTitle>
          <div className="flex h-3 overflow-hidden rounded-full bg-border" role="img" aria-label="Budget split by platform">
            {(Object.keys(t.byPlatform) as PlatformId[]).map((p) => (
              <i key={p} title={PLATFORMS[p].name} style={{ width: `${((t.byPlatform[p] ?? 0) / t.budget) * 100}%`, background: PLATFORMS[p].color }} />
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
            {(Object.keys(t.byPlatform) as PlatformId[]).map((p) => (
              <span key={p} className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: PLATFORMS[p].color }} />
                {PLATFORMS[p].name} {eur(t.byPlatform[p] ?? 0)}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-border" />Free {eur(Math.max(0, t.left))}
            </span>
          </div>
        </Card>

        <Card>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Campaign creators</CardTitle>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => goTo("creadores")}>Add from catalog</Button>
              <Button onClick={() => goTo("planificador")}>Propose plan with the assistant</Button>
            </div>
          </div>
          <Table>
            <TableHead>
              <TableRow>
                <Th>Creator</Th><Th>Platform</Th><Th className="text-right">Posts</Th><Th className="text-right">Cost</Th>
                <Th className="text-right">Est. reach</Th><Th>Status</Th><Th />
              </TableRow>
            </TableHead>
            <TableBody>
              {list.length === 0 && (
                <TableRow><Td colSpan={7} className="text-muted-foreground">No creators yet. Add some from the catalog or ask the assistant for a plan.</Td></TableRow>
              )}
              {list.map((a) => {
                const c = CREATORS.find((x) => x.id === a.creatorId)!;
                const st = STATUS[a.status];
                return (
                  <TableRow key={a.creatorId}>
                    <Td><b className="font-semibold">{c.name}</b><br /><span className="text-[13px] text-muted-foreground">{c.handle}</span></Td>
                    <Td><PlatformCell id={c.platform} /></Td>
                    <Td className="text-right">{a.posts}</Td>
                    <Td className="text-right">{eur(assignmentCost(a, c))}</Td>
                    <Td className="text-right">{num(assignmentReach(a, c))}</Td>
                    <Td><Badge variant={st.variant}>{st.label}</Badge></Td>
                    <Td className="text-right">
                      <Button size="sm" variant="outline" onClick={() => dispatch({ type: "advance", campaignId, creatorId: a.creatorId })}>
                        {a.status === "pub" ? "Reopen" : "Advance status"}
                      </Button>{" "}
                      <Button size="sm" variant="outline" aria-label={`Remove ${c.name}`} onClick={() => dispatch({ type: "remove", campaignId, creatorId: a.creatorId })}>
                        Remove
                      </Button>
                    </Td>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      </section>
    </div>
  );
}

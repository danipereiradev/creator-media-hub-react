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
  prop: { label: "Propuesto", variant: "neutral" },
  ok: { label: "Confirmado", variant: "warning" },
  pub: { label: "Publicado", variant: "success" },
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
        <h2 className="text-base font-bold">Campañas</h2>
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
              <span className="block text-[13px] tabular-nums text-muted-foreground">{eur(ct.spent)} de {eur(c.budget)}</span>
            </button>
          );
        })}
        <p className="rounded-lg border border-dashed p-2.5 text-[13px] text-muted-foreground">
          Todo es ficticio. El alcance es una estimación del prototipo: un 20 % de la audiencia por publicación.
        </p>
      </aside>

      <section className="flex min-w-0 flex-col gap-4">
        <div>
          <h2 className="text-2xl font-bold">{camp.name}</h2>
          <p className="mt-1 text-muted-foreground">{camp.goal} · {camp.weeks} · nicho {camp.niche}</p>
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
          <Kpi label="Presupuesto" value={eur(t.budget)} note={`${t.count} creadores`} />
          <Kpi label="Comprometido" value={eur(t.spent)} note={`${pctSpent} % del total`} />
          <Kpi label="Disponible" value={eur(t.left)} note={t.left < 0 ? "Te pasas del presupuesto" : "Margen para más creadores"} tone={t.left < 0 ? "danger" : undefined} />
          <Kpi label="Alcance estimado" value={compact(t.reach)} note={t.cpm ? `CPM ${eur(t.cpm)}` : "CPM —"} />
        </div>

        <Card>
          <CardTitle className="mb-2">Reparto del presupuesto por plataforma</CardTitle>
          <div className="flex h-3 overflow-hidden rounded-full bg-border" role="img" aria-label="Reparto del presupuesto por plataforma">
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
              <span className="h-2.5 w-2.5 rounded-[3px] bg-border" />Libre {eur(Math.max(0, t.left))}
            </span>
          </div>
        </Card>

        <Card>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <CardTitle>Creadores de la campaña</CardTitle>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => goTo("creadores")}>Añadir desde el catálogo</Button>
              <Button onClick={() => goTo("planificador")}>Proponer plan con el asistente</Button>
            </div>
          </div>
          <Table>
            <TableHead>
              <TableRow>
                <Th>Creador</Th><Th>Plataforma</Th><Th className="text-right">Pubs.</Th><Th className="text-right">Coste</Th>
                <Th className="text-right">Alcance est.</Th><Th>Estado</Th><Th />
              </TableRow>
            </TableHead>
            <TableBody>
              {list.length === 0 && (
                <TableRow><Td colSpan={7} className="text-muted-foreground">Aún no hay creadores. Añade desde el catálogo o pide un plan al asistente.</Td></TableRow>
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
                        {a.status === "pub" ? "Reabrir" : "Avanzar estado"}
                      </Button>{" "}
                      <Button size="sm" variant="outline" aria-label={`Quitar a ${c.name}`} onClick={() => dispatch({ type: "remove", campaignId, creatorId: a.creatorId })}>
                        Quitar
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

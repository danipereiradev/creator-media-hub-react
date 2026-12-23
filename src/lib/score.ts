import type { Assignment, Creator, Niche, Objective, Plan, ScoreResult } from "@/types";

/** Pesos por objetivo. Cada fila suma 1. */
export const WEIGHTS: Record<Objective, { alcance: number; interaccion: number; encaje: number; precio: number }> = {
  alcance: { alcance: 0.4, interaccion: 0.2, encaje: 0.25, precio: 0.15 },
  conversiones: { alcance: 0.1, interaccion: 0.35, encaje: 0.3, precio: 0.25 },
};

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/** Resta por seguridad de marca. */
export const SAFETY_PENALTY = { alta: 0, media: 0.05, baja: 0.25 } as const;

/** Un creador no puede llevarse más de esta parte del presupuesto libre al armar un plan. */
export const MAX_SHARE_OF_FREE_BUDGET = 0.45;
export const MAX_PICKS = 4;

/**
 * Puntuación explicable de un creador para un objetivo y un nicho. Función pura: no toca estado.
 * `maxFollowers` es el mayor número de seguidores del catálogo y escala el alcance en logaritmo.
 */
export function scoreCreator(creator: Creator, objective: Objective, campaignNiche: Niche, maxFollowers: number): ScoreResult {
  const alcance = clamp01(Math.log10(creator.followers) / Math.log10(maxFollowers));
  const interaccion = clamp01(creator.engagement / 7.5);
  const encaje = clamp01((creator.niche === campaignNiche ? 0.75 : 0.25) + (creator.spainShare / 100) * 0.25);
  // interacciones totales por euro de tarifa, normalizadas
  const precio = clamp01((creator.engagement * creator.followers) / 100 / creator.fee / 9);

  const w = WEIGHTS[objective];
  const weighted = alcance * w.alcance + interaccion * w.interaccion + encaje * w.encaje + precio * w.precio;
  const penalty = SAFETY_PENALTY[creator.brandSafety];
  return { total: Math.max(0, weighted - penalty), parts: { alcance, interaccion, encaje, precio }, penalty };
}

export interface PlanInput {
  creators: Creator[];
  alreadyAssigned: Assignment[];
  objective: Objective;
  campaignNiche: Niche;
  budget: number;
  spent: number;
}

/** Propone creadores por puntuación, sin pasar del presupuesto y repartiendo el gasto. */
export function buildPlan({ creators, alreadyAssigned, objective, campaignNiche, budget, spent }: PlanInput): Plan {
  const maxFollowers = Math.max(...creators.map((c) => c.followers));
  const taken = new Set(alreadyAssigned.map((a) => a.creatorId));
  const ranked = creators
    .filter((c) => !taken.has(c.id))
    .map((creator) => ({ creator, score: scoreCreator(creator, objective, campaignNiche, maxFollowers) }))
    .sort((a, b) => b.score.total - a.score.total);

  let left = budget - spent;
  const cap = left * MAX_SHARE_OF_FREE_BUDGET;
  const picks: Plan["picks"] = [];
  for (const r of ranked) {
    if (picks.length >= MAX_PICKS) break;
    if (r.creator.fee <= left && r.creator.fee <= cap) {
      picks.push(r);
      left -= r.creator.fee;
    }
  }
  // Si el tope dejó el plan vacío, elige el mejor que quepa.
  if (picks.length === 0) {
    const fallback = ranked.find((r) => r.creator.fee <= left);
    if (fallback) {
      picks.push(fallback);
      left -= fallback.creator.fee;
    }
  }
  return { picks, left };
}

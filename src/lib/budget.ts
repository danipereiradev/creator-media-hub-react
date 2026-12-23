import type { Assignment, Creator, PlatformId } from "@/types";

/** Supuesto del prototipo: cada publicación llega al 20 % de la audiencia. */
export const REACH_RATE = 0.2;

export const assignmentCost = (a: Assignment, c: Creator) => c.fee * a.posts;
export const assignmentReach = (a: Assignment, c: Creator) => c.followers * REACH_RATE * a.posts;

export interface CampaignTotals {
  budget: number;
  spent: number;
  left: number;
  reach: number;
  cpm: number; // € por mil de alcance estimado
  byPlatform: Partial<Record<PlatformId, number>>;
  count: number;
}

export function campaignTotals(budget: number, assignments: Assignment[], creators: Creator[]): CampaignTotals {
  const byId = new Map(creators.map((c) => [c.id, c]));
  let spent = 0;
  let reach = 0;
  const byPlatform: CampaignTotals["byPlatform"] = {};
  for (const a of assignments) {
    const c = byId.get(a.creatorId);
    if (!c) continue;
    const cost = assignmentCost(a, c);
    spent += cost;
    reach += assignmentReach(a, c);
    byPlatform[c.platform] = (byPlatform[c.platform] ?? 0) + cost;
  }
  return { budget, spent, left: budget - spent, reach, cpm: reach ? (spent / reach) * 1000 : 0, byPlatform, count: assignments.length };
}

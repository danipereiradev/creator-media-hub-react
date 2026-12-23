import { INITIAL_ASSIGNMENTS } from "./data";
import type { AssignmentStatus, AssignmentsByCampaign, Creator } from "./types";

export type Action =
  | { type: "add"; campaignId: string; creatorId: string }
  | { type: "remove"; campaignId: string; creatorId: string }
  | { type: "advance"; campaignId: string; creatorId: string }
  | { type: "apply"; campaignId: string; creators: Creator[] };

const NEXT: Record<AssignmentStatus, AssignmentStatus> = { prop: "ok", ok: "pub", pub: "prop" };

export const initialAssignments = (): AssignmentsByCampaign => structuredClone(INITIAL_ASSIGNMENTS);

export function assignmentsReducer(state: AssignmentsByCampaign, action: Action): AssignmentsByCampaign {
  const list = state[action.campaignId] ?? [];
  switch (action.type) {
    case "add":
      if (list.some((a) => a.creatorId === action.creatorId)) return state;
      return { ...state, [action.campaignId]: [...list, { creatorId: action.creatorId, status: "prop", posts: 1 }] };
    case "remove":
      return { ...state, [action.campaignId]: list.filter((a) => a.creatorId !== action.creatorId) };
    case "advance":
      return { ...state, [action.campaignId]: list.map((a) => (a.creatorId === action.creatorId ? { ...a, status: NEXT[a.status] } : a)) };
    case "apply": {
      const have = new Set(list.map((a) => a.creatorId));
      const added = action.creators.filter((c) => !have.has(c.id)).map((c) => ({ creatorId: c.id, status: "prop" as const, posts: 1 }));
      return { ...state, [action.campaignId]: [...list, ...added] };
    }
  }
}

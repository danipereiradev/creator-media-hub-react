export type PlatformId = "yt" | "tt" | "ig" | "x";
export type Niche = "AI & development" | "Productivity" | "Fintech" | "Gaming" | "Entrepreneurship";
export type BrandSafety = "high" | "medium" | "low";
export type Objective = "alcance" | "conversiones";
export type AssignmentStatus = "prop" | "ok" | "pub";

export interface Creator {
  id: string;
  name: string;
  handle: string;
  platform: PlatformId;
  niche: Niche;
  followers: number;
  engagement: number; // engagement rate, %
  fee: number; // € per post
  spainShare: number; // % of audience in Spain
  brandSafety: BrandSafety;
}

export interface Campaign {
  id: string;
  name: string;
  goal: string;
  niche: Niche;
  budget: number;
  weeks: string;
}

export interface Assignment {
  creatorId: string;
  status: AssignmentStatus;
  posts: number;
}

export type AssignmentsByCampaign = Record<string, Assignment[]>;

export interface ScoreBreakdown {
  alcance: number;
  interaccion: number;
  encaje: number;
  precio: number;
}

export interface ScoreResult {
  total: number; // 0..1
  parts: ScoreBreakdown;
  penalty: number;
}

export interface PlanPick {
  creator: Creator;
  score: ScoreResult;
}

export interface Plan {
  picks: PlanPick[];
  left: number;
}

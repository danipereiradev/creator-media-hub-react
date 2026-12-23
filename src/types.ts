export type PlatformId = "yt" | "tt" | "ig" | "x";
export type Niche = "IA y desarrollo" | "Productividad" | "Fintech" | "Gaming" | "Emprendimiento";
export type BrandSafety = "alta" | "media" | "baja";
export type Objective = "alcance" | "conversiones";
export type AssignmentStatus = "prop" | "ok" | "pub";

export interface Creator {
  id: string;
  name: string;
  handle: string;
  platform: PlatformId;
  niche: Niche;
  followers: number;
  engagement: number; // % de interacción
  fee: number; // € por publicación
  spainShare: number; // % de audiencia en España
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

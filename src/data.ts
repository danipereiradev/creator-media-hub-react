import type { AssignmentsByCampaign, Campaign, Creator, PlatformId } from "./types";

// Todos los datos son ficticios.
export const PLATFORMS: Record<PlatformId, { name: string; color: string }> = {
  yt: { name: "YouTube", color: "#c93a3a" },
  tt: { name: "TikTok", color: "#168f84" },
  ig: { name: "Instagram", color: "#7e4fc9" },
  x: { name: "X", color: "#41679f" },
};

export const CREATORS: Creator[] = [
  { id: "k01", name: "Nora Vidal", handle: "@noracodea", platform: "yt", niche: "IA y desarrollo", followers: 182000, engagement: 4.8, fee: 3400, spainShare: 78, brandSafety: "alta" },
  { id: "k02", name: "Pablo Ferrer", handle: "@pabloprompt", platform: "tt", niche: "IA y desarrollo", followers: 421000, engagement: 6.1, fee: 4200, spainShare: 64, brandSafety: "alta" },
  { id: "k03", name: "Lía Montoya", handle: "@liaenflujo", platform: "ig", niche: "Productividad", followers: 96000, engagement: 5.4, fee: 1500, spainShare: 81, brandSafety: "alta" },
  { id: "k04", name: "Dani Roca", handle: "@daniroca.dev", platform: "x", niche: "IA y desarrollo", followers: 58000, engagement: 3.2, fee: 900, spainShare: 70, brandSafety: "alta" },
  { id: "k05", name: "Irene Salas", handle: "@irenefinanzas", platform: "yt", niche: "Fintech", followers: 260000, engagement: 3.9, fee: 3900, spainShare: 86, brandSafety: "media" },
  { id: "k06", name: "Marc Soler", handle: "@marcstartup", platform: "tt", niche: "Emprendimiento", followers: 310000, engagement: 5.2, fee: 3100, spainShare: 72, brandSafety: "alta" },
  { id: "k07", name: "Vera Quintana", handle: "@veradiseña", platform: "ig", niche: "Productividad", followers: 140000, engagement: 4.4, fee: 2200, spainShare: 75, brandSafety: "alta" },
  { id: "k08", name: "Óscar Lara", handle: "@oscarplay", platform: "tt", niche: "Gaming", followers: 890000, engagement: 7.3, fee: 5200, spainShare: 58, brandSafety: "media" },
  { id: "k09", name: "Clara Benítez", handle: "@clarabuild", platform: "yt", niche: "IA y desarrollo", followers: 74000, engagement: 7.0, fee: 1300, spainShare: 83, brandSafety: "alta" },
  { id: "k10", name: "Hugo Peña", handle: "@hugocripto", platform: "x", niche: "Fintech", followers: 205000, engagement: 2.1, fee: 1800, spainShare: 69, brandSafety: "baja" },
  { id: "k11", name: "Sara Ibáñez", handle: "@saraemprende", platform: "ig", niche: "Emprendimiento", followers: 118000, engagement: 4.1, fee: 1700, spainShare: 88, brandSafety: "alta" },
  { id: "k12", name: "Tomás Rey", handle: "@tomasnotion", platform: "yt", niche: "Productividad", followers: 330000, engagement: 3.6, fee: 3600, spainShare: 67, brandSafety: "alta" },
  { id: "k13", name: "Alba Cruz", handle: "@albaautomatiza", platform: "tt", niche: "IA y desarrollo", followers: 150000, engagement: 6.4, fee: 2100, spainShare: 80, brandSafety: "alta" },
  { id: "k14", name: "Biel Martí", handle: "@bielgameslab", platform: "yt", niche: "Gaming", followers: 520000, engagement: 4.0, fee: 4600, spainShare: 61, brandSafety: "media" },
];

export const CAMPAIGNS: Campaign[] = [
  { id: "c1", name: "Lanzamiento de herramienta de IA", goal: "Registros en la beta", niche: "IA y desarrollo", budget: 12000, weeks: "12 ene – 8 feb" },
  { id: "c2", name: "App de finanzas personales", goal: "Descargas", niche: "Fintech", budget: 9000, weeks: "19 ene – 22 feb" },
  { id: "c3", name: "Plantilla de productividad", goal: "Alcance y marca", niche: "Productividad", budget: 6000, weeks: "2 feb – 1 mar" },
];

export const INITIAL_ASSIGNMENTS: AssignmentsByCampaign = {
  c1: [
    { creatorId: "k01", status: "pub", posts: 1 },
    { creatorId: "k09", status: "ok", posts: 1 },
    { creatorId: "k04", status: "prop", posts: 2 },
  ],
  c2: [{ creatorId: "k05", status: "ok", posts: 1 }],
  c3: [
    { creatorId: "k03", status: "pub", posts: 1 },
    { creatorId: "k07", status: "prop", posts: 1 },
  ],
};

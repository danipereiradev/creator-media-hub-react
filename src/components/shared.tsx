import { PLATFORMS } from "@/data";
import type { BrandSafety, PlatformId } from "@/types";
import { Badge } from "@/components/ui/badge";

export const PlatformCell = ({ id }: { id: PlatformId }) => (
  <span className="inline-flex items-center gap-2">
    <span className="h-2.5 w-2.5 rounded-full" style={{ background: PLATFORMS[id].color }} aria-hidden />
    {PLATFORMS[id].name}
  </span>
);

export const SafetyBadge = ({ level }: { level: BrandSafety }) => (
  <Badge variant={level === "high" ? "success" : level === "medium" ? "warning" : "danger"}>{level}</Badge>
);

export const Kpi = ({ label, value, note, tone }: { label: string; value: string; note: string; tone?: "danger" }) => (
  <div className="rounded-lg border bg-card px-3.5 py-3">
    <small className="block text-xs uppercase tracking-wide text-muted-foreground">{label}</small>
    <strong className={`font-display text-2xl tabular-nums ${tone === "danger" ? "text-danger" : ""}`}>{value}</strong>
    <em className="block text-xs not-italic text-muted-foreground">{note}</em>
  </div>
);

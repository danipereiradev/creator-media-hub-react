import { useMemo, useState } from "react";
import { CAMPAIGNS, CREATORS, PLATFORMS } from "@/data";
import { compact, eur, pct } from "@/lib/format";
import type { Action } from "@/state";
import type { AssignmentsByCampaign, Creator, Niche, PlatformId } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select, Slider } from "@/components/ui/field";
import { Table, TableBody, TableHead, TableRow, Td, Th } from "@/components/ui/table";
import { PlatformCell, SafetyBadge } from "./shared";

const NICHES: Niche[] = ["AI & development", "Productivity", "Fintech", "Gaming", "Entrepreneurship"];
type SortKey = "name" | "followers" | "engagement" | "spainShare" | "fee";

interface Props {
  campaignId: string;
  onSelect: (id: string) => void;
  assignments: AssignmentsByCampaign;
  dispatch: (a: Action) => void;
}

export function CreatorsView({ campaignId, onSelect, assignments, dispatch }: Props) {
  const [q, setQ] = useState("");
  const [platform, setPlatform] = useState<PlatformId | "all">("all");
  const [niche, setNiche] = useState<Niche | "all">("all");
  const [minEng, setMinEng] = useState(0);
  const [maxFee, setMaxFee] = useState(6000);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "engagement", dir: -1 });

  const camp = CAMPAIGNS.find((c) => c.id === campaignId)!;
  const inCampaign = new Set((assignments[campaignId] ?? []).map((a) => a.creatorId));

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = CREATORS.filter(
      (c) =>
        (platform === "all" || c.platform === platform) &&
        (niche === "all" || c.niche === niche) &&
        c.engagement >= minEng &&
        c.fee <= maxFee &&
        (!term || `${c.name}${c.handle}`.toLowerCase().includes(term)),
    );
    const val = (c: Creator) => c[sort.key];
    return [...list].sort((a, b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * sort.dir);
  }, [q, platform, niche, minEng, maxFee, sort]);

  const sortBtn = (key: SortKey, label: string) => (
    <button className="uppercase tracking-wide" onClick={() => setSort((s) => (s.key === key ? { key, dir: (-s.dir) as 1 | -1 } : { key, dir: key === "name" ? 1 : -1 }))} aria-label={`Sort by ${label}`}>
      {label}{sort.key === key ? (sort.dir > 0 ? " ▲" : " ▼") : ""}
    </button>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Creator catalog</h2>
          <p className="mt-1 text-muted-foreground">Assigning to: <b>{camp.name}</b></p>
        </div>
        <label className="flex flex-col gap-1">
          <Label>Target campaign</Label>
          <Select id="dest" value={campaignId} onChange={(e) => onSelect(e.target.value)}>
            {CAMPAIGNS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </label>
      </div>

      <Card>
        <div className="mb-3 flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1"><Label>Search</Label><Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or handle" /></label>
          <label className="flex flex-col gap-1"><Label>Platform</Label>
            <Select value={platform} onChange={(e) => setPlatform(e.target.value as PlatformId | "all")}>
              <option value="all">All</option>
              {(Object.keys(PLATFORMS) as PlatformId[]).map((p) => <option key={p} value={p}>{PLATFORMS[p].name}</option>)}
            </Select></label>
          <label className="flex flex-col gap-1"><Label>Niche</Label>
            <Select value={niche} onChange={(e) => setNiche(e.target.value as Niche | "all")}>
              <option value="all">All</option>
              {NICHES.map((n) => <option key={n}>{n}</option>)}
            </Select></label>
          <label className="flex flex-col gap-1"><Label>Min. engagement: <span className="tabular-nums normal-case text-foreground">{pct(minEng)}</span></Label>
            <Slider min={0} max={7} step={0.5} value={minEng} onChange={(e) => setMinEng(+e.target.value)} /></label>
          <label className="flex flex-col gap-1"><Label>Max. fee: <span className="tabular-nums normal-case text-foreground">{eur(maxFee)}</span></Label>
            <Slider min={500} max={6000} step={100} value={maxFee} onChange={(e) => setMaxFee(+e.target.value)} /></label>
        </div>

        <Table>
          <TableHead>
            <TableRow>
              <Th>{sortBtn("name", "Creator")}</Th><Th>Platform</Th><Th>Niche</Th>
              <Th className="text-right">{sortBtn("followers", "Followers")}</Th>
              <Th className="text-right">{sortBtn("engagement", "Engagement")}</Th>
              <Th className="text-right">{sortBtn("spainShare", "Spain audience")}</Th>
              <Th>Brand safety</Th>
              <Th className="text-right">{sortBtn("fee", "Fee")}</Th><Th />
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 && <TableRow><Td colSpan={9} className="text-muted-foreground">No creators match the filters. Lower the min. engagement or raise the max. fee.</Td></TableRow>}
            {rows.map((c) => (
              <TableRow key={c.id}>
                <Td><b className="font-semibold">{c.name}</b><br /><span className="text-[13px] text-muted-foreground">{c.handle}</span></Td>
                <Td><PlatformCell id={c.platform} /></Td>
                <Td>{c.niche}</Td>
                <Td className="text-right">{compact(c.followers)}</Td>
                <Td className="text-right">{pct(c.engagement)}</Td>
                <Td className="text-right">{c.spainShare}%</Td>
                <Td><SafetyBadge level={c.brandSafety} /></Td>
                <Td className="text-right">{eur(c.fee)}</Td>
                <Td className="text-right">
                  {inCampaign.has(c.id) ? <Badge variant="success">In campaign</Badge> : (
                    <Button size="sm" variant="outline" onClick={() => dispatch({ type: "add", campaignId, creatorId: c.id })}>Assign</Button>
                  )}
                </Td>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="mt-2.5 text-[13px] text-muted-foreground">{rows.length} of {CREATORS.length} creators. Fee per post.</p>
      </Card>
    </div>
  );
}

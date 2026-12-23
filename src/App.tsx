import { useReducer, useState } from "react";
import { assignmentsReducer, initialAssignments } from "./state";
import { CampaignsView } from "./components/CampaignsView";
import { CreatorsView } from "./components/CreatorsView";
import { PlannerView } from "./components/PlannerView";
import { Badge } from "./components/ui/badge";

const TABS = [
  ["campanas", "Campañas"],
  ["creadores", "Creadores"],
  ["planificador", "Asistente de plan"],
] as const;
type Tab = (typeof TABS)[number][0];

export default function App() {
  const [tab, setTab] = useState<Tab>("campanas");
  const [campaignId, setCampaignId] = useState("c1");
  const [assignments, dispatch] = useReducer(assignmentsReducer, undefined, initialAssignments);

  return (
    <>
      <header className="sticky top-0 z-10 border-b bg-card">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-5 gap-y-2 px-4 pt-3">
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-xl font-bold">Creator media hub</h1>
            <Badge variant="warning" className="font-mono text-[11px]">prototipo · datos ficticios</Badge>
          </div>
          <nav className="ml-auto flex flex-wrap" role="tablist" aria-label="Secciones">
            {TABS.map(([key, label]) => (
              <button
                key={key}
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`border-b-[3px] px-3.5 py-2.5 font-medium ${tab === key ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-[1180px] px-4 pb-14 pt-5">
        {tab === "campanas" && <CampaignsView campaignId={campaignId} onSelect={setCampaignId} assignments={assignments} dispatch={dispatch} goTo={setTab} />}
        {tab === "creadores" && <CreatorsView campaignId={campaignId} onSelect={setCampaignId} assignments={assignments} dispatch={dispatch} />}
        {tab === "planificador" && <PlannerView campaignId={campaignId} onSelect={setCampaignId} assignments={assignments} dispatch={dispatch} onApplied={() => setTab("campanas")} />}
      </main>
    </>
  );
}

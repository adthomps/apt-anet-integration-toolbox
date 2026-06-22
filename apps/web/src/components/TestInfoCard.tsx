import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Info, AlertTriangle, Copy, ChevronDown, ChevronUp, CreditCard, User, Banknote, CheckCircle, Code } from 'lucide-react';


interface TestCard {
  brand: string;
  number: string;
  exp?: string; // If not provided or 'auto', will use a valid future date
  cvv: string;
  note?: string;
  scenario?: string;
  icon?: React.ReactNode;
}

import { AUTHORIZE_NET_SANDBOX_SIMPLE } from "../testData/authorizeNetSandboxSimple";
import { ScenarioTabs } from "./ScenarioTabs";
import { ScenarioDetail } from "./ScenarioDetail";

import type { ScenarioCategory, Scenario } from "../testData/authorizeNetSandboxSimple";

type AllScenarioCategory = ScenarioCategory | "all";

export const TestInfoCard: React.FC = () => {
  const { banner, instruments, scenarios } = AUTHORIZE_NET_SANDBOX_SIMPLE;
  const [selectedCategory, setSelectedCategory] = React.useState<AllScenarioCategory>("all");
  const [search, setSearch] = React.useState("");
  const filtered = React.useMemo(() => {
    return (scenarios as unknown as Scenario[]).filter((s: Scenario) =>
      (selectedCategory === "all" || s.category === selectedCategory) &&
      (search.trim() === "" ||
        s.title.toLowerCase().includes(search.toLowerCase()) ||
        s.description.toLowerCase().includes(search.toLowerCase()) ||
        s.requirements.some(r => r.value.toLowerCase().includes(search.toLowerCase()) || r.label.toLowerCase().includes(search.toLowerCase()))
      )
    );
  }, [scenarios, selectedCategory, search]);
  const [selectedId, setSelectedId] = React.useState(filtered[0]?.id || "");
  React.useEffect(() => {
    if (!filtered.find(s => s.id === selectedId)) {
      setSelectedId(filtered[0]?.id || "");
    }
  }, [filtered, selectedId]);
  const selected = filtered.find(s => s.id === selectedId) || filtered[0];
  return (
    <div className="flex flex-col gap-4">
      {/* Banner */}
      <div className="rounded-lg border-l-4 border-warning bg-warning/10 p-3">
        <div className="font-semibold text-warning">{banner.title}</div>
        <div className="text-sm text-warning">{banner.message}</div>
      </div>
      <div className="flex flex-col md:flex-row gap-6">
        {/* Left: Scenario list */}
        <div className="md:w-1/3 w-full">
          <ScenarioTabs
            scenarios={scenarios as ReadonlyArray<Scenario>}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory as (cat: AllScenarioCategory) => void}
            search={search}
            onSearch={setSearch}
          />
          <div className="mt-4 divide-y divide-border rounded border border-border bg-card shadow-card">
            {filtered.map(s => (
              <button
                key={s.id}
                className={`w-full text-left px-3 py-2 text-sm font-medium transition ${selected?.id === s.id ? "bg-primary/15 text-primary" : "text-foreground hover:bg-primary/10"}`}
                onClick={() => setSelectedId(s.id)}
              >
                {s.title}
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="p-3 text-sm text-muted-foreground">No scenarios found.</div>
            )}
          </div>
        </div>
        {/* Right: Scenario detail */}
        <div className="md:w-2/3 w-full">
          {selected ? (
            <ScenarioDetail
              scenario={selected as Scenario}
              cards={instruments.cards}
              ach={instruments.ach}
            />
          ) : (
            <div className="p-4 text-muted-foreground">Select a scenario to view details.</div>
          )}
        </div>
      </div>
    </div>
  );
};


export default TestInfoCard;

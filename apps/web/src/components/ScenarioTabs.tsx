import React from "react";
import type { ScenarioCategory, Scenario } from "../testData/authorizeNetSandboxSimple";

const CATEGORY_LABELS: Record<ScenarioCategory, string> = {
  success: "Success",
  decline: "Decline",
  avs: "AVS",
  cvv: "CVV",
  partial_auth: "Partial",
  prepaid: "Prepaid",
  ach: "ACH",
};

interface ScenarioTabsProps {
  scenarios: readonly Scenario[];
  selectedCategory: ScenarioCategory | "all";
  onSelectCategory: (cat: ScenarioCategory | "all") => void;
  search: string;
  onSearch: (s: string) => void;
}

export const ScenarioTabs: React.FC<ScenarioTabsProps> = ({ scenarios, selectedCategory, onSelectCategory, search, onSearch }) => {
  const categories = Array.from(new Set(scenarios.map(s => s.category)));
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button
          className={`px-3 py-1 rounded-full text-xs font-semibold border ${selectedCategory === "all" ? "bg-primary text-white" : "bg-white text-foreground"}`}
          onClick={() => onSelectCategory("all")}
        >
          All
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${selectedCategory === cat ? "bg-primary text-white" : "bg-white text-foreground"}`}
            onClick={() => onSelectCategory(cat)}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>
      <input
        type="text"
        className="w-full rounded border px-2 py-1 text-sm"
        placeholder="Search scenarios..."
        value={search}
        onChange={e => onSearch(e.target.value)}
      />
    </div>
  );
};

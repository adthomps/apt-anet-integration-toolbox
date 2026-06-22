import React, { useState } from "react";
import type { Scenario, TestCard, TestAch } from "../testData/authorizeNetSandboxSimple";
import { CopyButton } from "./CopyButton";

function mask(value: string) {
  if (value.length <= 8) return value;
  return `${value.slice(0, 4)} •••• •••• ${value.slice(-4)}`;
}

type ScenarioDetailProps = {
  scenario: Scenario;
  cards: readonly TestCard[];
  ach: readonly TestAch[];
};

export const ScenarioDetail: React.FC<ScenarioDetailProps> = ({ scenario, cards, ach }) => {
  const [showSensitive, setShowSensitive] = useState(false);

  const card = scenario.rail === "card"
    ? cards.find(c => c.id === scenario.recommendedInstrumentId) ?? cards.find(c => c.recommended)
    : undefined;
  const achInst = scenario.rail === "ach"
    ? ach.find(a => a.id === scenario.recommendedInstrumentId) ?? ach.find(a => a.recommended)
    : undefined;

  const copyAllText = [
    scenario.rail === "card" && card
      ? `Card: ${card.brand} ${card.pan}\nExp: ${card.expHint}\nCVV: ${card.cvvHint}`
      : "",
    scenario.rail === "ach" && achInst
      ? `ACH: Routing ${achInst.routingNumber}\nAccount ${achInst.accountNumber}\nType: ${achInst.accountType}`
      : "",
    "",
    "Use these values:",
    ...scenario.requirements.map(r => `- ${r.label}: ${r.value}`),
    "",
    `Expected: ${scenario.expected.label}${scenario.expected.details ? " — " + scenario.expected.details : ""}`,
  ].filter(Boolean).join("\n");

  // Customer profile block (if present)
  const customer = scenario.customerProfile;
  const customerCopyAll = customer
    ? [
        `Email: ${customer.email}`,
        `Customer Profile ID: ${customer.customerProfileId}`,
        `Payment Profile ID: ${customer.paymentProfileId}`,
        customer.shippingProfileId ? `Shipping Profile ID: ${customer.shippingProfileId}` : null,
      ].filter(Boolean).join("\n")
    : "";

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-card">
            {/* Customer Profile (if present) */}
            {customer && (
              <div className="mt-4 rounded-lg bg-muted p-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                  Returning Customer Profile
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">Email:</span>
                    <span className="font-mono text-sm">{customer.email}</span>
                    <CopyButton value={customer.email} label="Copy" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">Customer Profile ID:</span>
                    <span className="font-mono text-sm">{customer.customerProfileId}</span>
                    <CopyButton value={customer.customerProfileId} label="Copy" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">Payment Profile ID:</span>
                    <span className="font-mono text-sm">{customer.paymentProfileId}</span>
                    <CopyButton value={customer.paymentProfileId} label="Copy" />
                  </div>
                  {customer.shippingProfileId && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">Shipping Profile ID:</span>
                      <span className="font-mono text-sm">{customer.shippingProfileId}</span>
                      <CopyButton value={customer.shippingProfileId} label="Copy" />
                    </div>
                  )}
                  <div className="mt-2">
                    <CopyButton value={customerCopyAll} label="Copy all" />
                  </div>
                </div>
              </div>
            )}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-foreground">{scenario.title}</div>
          {scenario.description ? (
            <div className="mt-1 text-sm text-muted-foreground">{scenario.description}</div>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-foreground">
            {scenario.rail.toUpperCase()}
          </span>
          <CopyButton value={copyAllText} label="Copy all" />
        </div>
      </div>

      {/* Recommended instrument */}
      <div className="mt-4 rounded-lg bg-muted p-3">
        <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Recommended {scenario.rail === "card" ? "Card" : "ACH"} Instrument
        </div>
        {scenario.rail === "card" && card ? (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm text-foreground">
              <span className="font-semibold">{card.brand}</span>{" "}
              <span className="font-mono">
                {showSensitive ? card.pan : mask(card.pan)}
              </span>
              <div className="mt-1 text-xs text-muted-foreground">
                Exp: {card.expHint} • CVV: {card.cvvHint}
              </div>
            </div>
            <div className="flex gap-2">
              <CopyButton value={card.pan} label="Copy PAN" />
              <button
                className="text-xs underline text-muted-foreground hover:text-foreground"
                onClick={() => setShowSensitive(s => !s)}
                type="button"
              >
                {showSensitive ? "Hide" : "Reveal"}
              </button>
            </div>
          </div>
        ) : null}
        {scenario.rail === "ach" && achInst ? (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm text-foreground">
              <span className="font-mono">Routing {achInst.routingNumber}</span>{" "}
              <span className="font-mono">
                {showSensitive ? achInst.accountNumber : mask(achInst.accountNumber)}
              </span>
              <div className="mt-1 text-xs text-muted-foreground">
                Type: {achInst.accountType}
              </div>
            </div>
            <div className="flex gap-2">
              <CopyButton value={achInst.routingNumber} label="Copy routing" />
              <CopyButton value={achInst.accountNumber} label="Copy account" />
              <button
                className="text-xs underline text-muted-foreground hover:text-foreground"
                onClick={() => setShowSensitive(s => !s)}
                type="button"
              >
                {showSensitive ? "Hide" : "Reveal"}
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Requirements */}
      <div className="mt-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Use these values
        </div>
        <div className="mt-2 divide-y rounded-lg border">
          {scenario.requirements.map(req => (
            <div key={req.field} className="flex items-start justify-between gap-3 p-3">
              <div>
                <div className="text-sm font-medium text-foreground">
                  {req.label}{req.optional ? <span className="ml-2 text-xs text-muted-foreground">(optional)</span> : null}
                </div>
                <div className="mt-1 font-mono text-sm text-foreground">{req.value}</div>
                {req.helper ? <div className="mt-1 text-xs text-muted-foreground">{req.helper}</div> : null}
              </div>
              <CopyButton value={req.value} label="Copy" />
            </div>
          ))}
        </div>
      </div>

      {/* Expected */}
      <div className="mt-4 rounded-lg border border-primary/20 bg-primary/10 p-3">
        <div className="text-xs font-semibold uppercase tracking-wide text-primary">Expected result</div>
        <div className="mt-1 text-sm font-semibold text-primary">{scenario.expected.label}</div>
        {scenario.expected.details ? <div className="mt-1 text-sm text-primary/80">{scenario.expected.details}</div> : null}
      </div>
    </div>
  );
};

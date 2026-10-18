---
title: Visualization modernization engineering handoff
version: v1
last_updated: 2026-10-18
owner: apt-anet-integration-toolbox
status: draft
---
# Engineering handoff

Approved source artifacts: press-release.md, faq-external.md, faq-internal.md and requirements.md each have independent critic PASS in critic-review.md. Only their traced scope is authorized. No product-facing implementation before independent handoff/readiness PASS. Untraced scope requires package revision.

## Increment 1 — Shared repair and inventory
- Delivers R1, R2, R6. Input: passed requirements and current parser/renderers. Output: full ordered block model and updated internal consumers; unique render IDs, theme semantics, stale-result protection, source-preserving errors; audit/backlog/standards.
- Validation: run `pnpm --filter @apt-anet-integration/web test` for parser multi-block, order, single-block and rendering regressions, then `pnpm typecheck`. Inspect source/copy/SVG in existing diagram cards with a Merchant Integration Developer lens. Confirm lazy Mermaid and no added dependency through build and manifest diff.
- Stop if any block disappears, source/export breaks, strict security weakens or stale output wins.

## Increment 2 — Accept Hosted pilot
- Delivers R3–R5, R7. Input: passed FAQ boundaries, actual AcceptHostedForm/PaymentResult/paymentStatus handler and provider references. Output: typed content + reusable React/SVG renderer; iframe and redirect outcomes, cancellation, supported failure; recorded-status pending limitation and independent illustrative notification. Correct inaccurate selected Hosted static diagrams.
- Validation: Vitest transitions, controlled-clock four-second playback, restart/reset, endpoint bounds and cleanup. Run local read-only Playwright persona smoke with payment/API requests blocked; select each Hosted scenario, keyboard through controls and technical details at desktop/375px in both actual themes with reduced motion. Check loading/render failure, source, copy, export and axe accessibility.
- Stop if any step implies fresh gateway reconciliation or implemented fulfillment, browser navigation guarantees approval, data is sent, or scenario evidence is absent. No simulated approval may appear as provider-returned success.

## Increment 3 — Accept.js pilot and completion evidence
- Delivers R3–R7 (reuses R1–R2). Input: Hosted-tested component and AcceptJSForm/provider reference. Output: tokenization success/failure and transaction approval/decline definitions from one source, explicit simulated status, authoring docs and implementation report.
- Validation: same local persona browser smoke and transition assertions as Hosted; ensure tokenization failure does not progress to server submission. Full commands: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm --filter @apt-anet-integration/worker build`, `pnpm validate:ai`, `pnpm validate:apt`, `pnpm check:design`, and relevant `pnpm exec playwright test` cases. Record real failures, unrun checks and existing warnings separately. Compare registry/README and mapping diff.
- Stop for regression, external payment/API execution, incorrect card boundary, inaccessible controls/overflow or changed routes/mappings/backend. All tests listed are planned until actually executed and recorded by implementer.

## Live-demo and release boundary
These pilots are documentation simulations, not live payment demos. Existing sandbox transaction demos are unchanged. `scripts/smoke-suite-local.ps1` can invoke token/profile APIs: NOT RUN without configured local Worker; sandbox live-demo smoke and deployment/rollback execution are explicitly deferred to repository maintainer. Local read-only browser persona smoke is required for this change. No deploy, publishing or migration. Preserve owner edits in docs/project-context.md and docs/plans/.

---
title: Visualization modernization internal FAQ
version: v1
last_updated: 2026-10-18
owner: apt-anet-integration-toolbox
status: draft
---
# Internal FAQ

## I1 — Engineering: what will the shared repair preserve?
Fix the inspected parser overwrite by retaining every fenced Mermaid block with heading, surrounding prose, and order. Update all internal consumers together while preserving legacy single-block access where needed. Rendering keeps lazy Mermaid, strict security, Markdown/source, copy and SVG export, but gains semantic theme colors, unique IDs, stale asynchronous result protection and readable loading/error states. A malformed diagram must not hide unrelated content. No runtime dependency is added.

## I2 — Engineering: what is the exact payment-status boundary?
The actual `apps/worker/src/routes/paymentStatus.js` reads recorded D1/KV status; it does not reconcile live gateway state. E2 describes a recorded-status lookup, not fresh gateway confirmation. Hosted completion must show “pending” until a recorded outcome exists, and may remain pending. Existing selected Hosted comparison diagrams that imply POST transId/getTransactionDetails must be narrowly corrected to actual recorded-status behavior. Browser navigation, transaction response, and asynchronous notification are distinct signals; no implemented fulfillment is claimed. Accept.js callback errors stop before opaqueData submission; inspect `apps/web/src/components/AcceptJSForm.tsx`. Official references for authoring are https://developer.authorize.net/api/reference/features/accept-hosted.html, https://developer.authorize.net/api/reference/features/acceptjs.html and https://developer.authorize.net/api/reference/features/webhooks.html. Provider statements beyond these inspected facts are to verify before display, not assumed true because existing diagrams say them.

## I3 — Leadership: why this scope and what would prove value?
Owner direction approves a full audit plus shared fixes and two pilot walkthroughs, not a redesign of every method. Retain all 15 registered methods, routes, payment behavior, and VAS mapping metadata. Inventory source, docs, assets, simulators and text-heavy workflows with file, route, audience, purpose, renderer, interactions, accessibility findings, recommendation, effort, risk and P0–P3 priority; separate verified defects from opportunities. Docs under `docs/visualizations/` retain deferred backlog and actual validation evidence. [OPEN O1 — owner: repository maintainer] Comprehension research and usage instrumentation explicitly deferred to a post-implementation review; no measured benefit claim.

## I4 — Compliance: could a simulation mislead or expose card data?
Every scenario carries visible “Simulated” status and implemented-toolbox versus illustrative-guidance labels. No inputs for card data or secrets, network calls, external payment execution, or telemetry payloads. Existing live demos are untouched sandbox/reference materials. Credentials remain server-side or documented public client keys as before; never commit `.dev.vars`. No PCI eligibility or production certification claim is added. This is a documentation simulation, not a transaction demo, so persona smoke testing is local with payment/API requests blocked; live sandbox transaction smoke runs are explicitly deferred as unchanged-demo validation, owner: repository maintainer.

## I5 — Operations: what are cost, support and release risks?
Existing static frontend hosting and Cloudflare deployment remain; no Worker/D1 migration, paid dependency, secrets, new backend load or deploy is authorized. Async render races, theme contrast, duplicate IDs and mobile overflow are tested. Implementation report names reproducible errors with no sensitive data. Release/deploy and rollback execution are deferred to the repository maintainer; eventual rollback is reverting the frontend/docs change through normal preview validation. Update ARCHITECTURE and DESIGN authoring guidance. No logging service or new observability infrastructure is added.

## I6 — Which migrations, legacy guidance and scope are forbidden?
Counterparts, migration catalog statuses and names stay unchanged in both toolboxes; no mirror change or alignment run is triggered unless scope changes. SIM, DPM and NVP remain legacy reference/migration only, not recommendations for new builds. No Unified Checkout or Visa webhook runtime integration, provider API changes, backend behavior changes or fulfillment implementation. Preserve the owner's unrelated edits in docs/project-context.md and docs/plans/. Build starts only after all independent stage verdicts PASS. Provider evidence gaps halt the affected scenario; unsupported branches are omitted rather than fabricated.

## Open items and blockers
O1 carries from PR5/E6 as a nonblocking owned deferral. No unresolved blocker to building a labelled, network-free simulation; validation and evidence checks remain release gates, not claims of completion.


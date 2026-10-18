---
title: Visualization modernization external FAQ
version: v1
last_updated: 2026-10-18
owner: apt-anet-integration-toolbox
status: draft
---
# External FAQ

## E1 — Will this submit a charge or make my checkout production-ready?
No. These are clearly labelled, deterministic educational simulations. They make no network request, collect no card data, and require no credentials. An approval step is explicitly a simulated example, never a claim that Authorize.net returned approval. Existing sandbox demos stay separate and unchanged. This release supplies neither fulfillment nor production certification.

## E2 — Can I trust browser return navigation as payment confirmation?
The walkthrough separates browser feedback, recorded server status, and asynchronous notifications. Hosted iframe completion and redirect navigation are different mechanisms. In the inspected toolbox, a Hosted transaction response leads to pending UI followed by `/api/payment-status` recorded-status lookup (D1/KV, no live gateway reconciliation; the result may remain pending); cancelling closes the frame or follows the configured cancel URL. Notifications are independent of browser completion and illustrate integration responsibilities rather than implemented fulfillment. Sources: `apps/web/src/components/AcceptHostedForm.tsx` and `apps/web/src/pages/PaymentResult.tsx`. Provider references: https://developer.authorize.net/api/reference/features/accept-hosted.html and https://developer.authorize.net/api/reference/features/webhooks.html. Unsupported branches must be omitted or marked to verify before authoring.

## E3 — What happens if tokenization fails, the transaction declines, or I cancel?
Accept.js presents tokenization failure separately from transaction decline: an unsuccessful tokenization callback stops before submission of opaqueData. Hosted scenarios cover iframe and redirect completion, cancellation, and evidence-supported failure. Changing scenario resets to its first step and pauses. Playback stops at the last step; restart returns to the first step paused. Nothing silently retries a payment. The Accept.js reference is https://developer.authorize.net/api/reference/features/acceptjs.html; toolbox evidence is `AcceptJSForm` and `/process-payment`.

## E4 — Does this change my PCI obligations or sandbox credential setup?
No obligation or eligibility determination changes. Existing method PCI badges remain guidance; eligibility depends on the full integration and must be confirmed through the merchant's compliance process. Hosted and custom-form Accept.js have different data boundaries; the simulation shows them without inputting card numbers. Existing sandbox setup guides and demos retain their credentials instructions, public client keys, and server secrets boundaries. A real sandbox transaction still needs an Authorize.net sandbox account and method-specific configuration. No first-transaction duration is promised; this feature supplies a preparation step, not transaction execution.

## E5 — Why use this rather than the existing diagram, and what will I lose?
You can stop at each directed message, choose outcomes, and expand implementation details; static Markdown and Mermaid remain useful for reading or reuse. All Mermaid blocks, headings, explanations, source, copy, and SVG export stay available. Overview and technical modes use the same typed content. At narrow widths the step view becomes vertical; all controls support keyboard use and reduced motion. It initially waits for manual input; optional playback advances every four seconds. If rendering fails, readable source and a clear error remain.

## E6 — Does this change method choice, migration advice, hosting cost, or support?
All 15 methods, routes, counterparts, and migration catalog statuses remain unchanged; use the existing VAS map for migration research. No Visa or Unified Checkout runtime integration is added. No paid service or runtime dependency is introduced. Support uses repository issue reporting with method, scenario, step, theme, viewport, and reproduction details, excluding secrets and payment data. No usability or speed improvement is claimed as measured.

## Open evidence
[OPEN O1 — owner: repository maintainer] Comprehension research and usage instrumentation remain explicitly deferred until after implementation; see PR5. They do not block this reversible documentation simulation.



---
title: Visual experience modernization
version: v1
last_updated: 2026-10-18
owner: apt-anet-integration-toolbox
status: draft
---
# Follow every payment boundary before trying the sandbox

**Merchant Integration Developers can trace Accept Hosted and Accept.js checkout outcomes without sending a payment.**

Planning announcement, 2026-10-18; this describes the intended release, not a shipped result. Starting at either method page, a merchant developer can follow a labelled simulation, distinguish browser feedback from server verification, then use the existing sandbox guide and demo to attempt a working sandbox transaction. The simulation itself never returns a provider success.

## PR1 — The problem and evidence

The repository's `apps/web/src/lib/diagramParser.ts` assigns each closed Mermaid fence to one `mermaidCode` variable, so later blocks replace earlier ones. Existing method diagrams describe browser confirmation, tokenization, transaction results, and webhook handling together; readers must reconstruct these boundaries from static text. The owner explicitly requested an audit and two interactive walkthroughs on 2026-10-18. This is owner direction and inspectable product evidence; the hypothesis that walkthroughs improve developer comprehension has no research or measured timing evidence. The Merchant Integration Developer persona in `docs/apt/personas/README.md` is direction, not validated research.

## PR2 — The promised outcome

The developer can preserve every diagram block in document order and choose an Accept Hosted iframe/redirect outcome or Accept.js tokenization/transaction outcome, inspect who sends each message, and read evidence-backed details. Playback is optional, initially paused, and clearly simulated. Existing Markdown, Mermaid source, copy, and SVG export remain available. Mobile and keyboard readers get the same explanation.

## PR3 — Why this matters

[Proposed spokesperson quote — owner direction, not an attributed interview]: “A checkout explanation needs to show which actor knows the result and which signal is only customer navigation.”

## PR4 — Getting started and limits

Open the existing method page, select a simulated scenario, and advance one step at a time. No credentials, card data, API calls, or real transaction are needed. Existing live sandbox demos remain separate. No new method, counterpart mapping, runtime integration, API, deployment, or fulfillment behavior is introduced.

[Placeholder — replace with real customer quote]: “I can now point to the browser return and the separate server notification before I try the sandbox integration.” — Merchant Integration Developer persona, unvalidated.

## PR5 — Success and open evidence

Acceptance is complete ordered diagrams and correct, accessible scenario navigation. [OPEN O1 — owner: repository maintainer] Defer comprehension research and usage instrumentation to a future owner-led review after implementation; collect whether developers can identify browser versus server confirmation, with no promised improvement percentage. This is nonblocking for a reversible documentation simulation.

Sources: owner-approved implementation plan (2026-10-18); parser path above; `apps/web/src/content/accepthosted/diagrams/01-integration-flow.md`; `apps/web/src/content/acceptjs/diagrams/01-integration-flow.md`; persona register above. Provider statements in existing diagrams require verification before reuse; they are not automatically endorsed here.

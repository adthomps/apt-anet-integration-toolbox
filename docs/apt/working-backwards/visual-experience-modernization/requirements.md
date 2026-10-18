---
title: Visualization modernization requirements
version: v1
last_updated: 2026-10-18
owner: apt-anet-integration-toolbox
status: draft
---
# Requirements

## R1 — Ordered diagram content (PR1, PR2; I1)
Given Markdown with multiple Mermaid fences, when parsed and displayed, then every block, heading and surrounding explanation appears in original order. Single-block callers remain compatible; raw Markdown, Mermaid view, copy and SVG export remain accessible. An invalid or empty block shows a readable failure/source without hiding other sections. Internal consumers change together.

## R2 — Reliable rendering (PR2; E5; I1, I5)
Given two cards, concurrent renders or a theme change, when asynchronous rendering resolves out of order, then only the newest result appears and SVG IDs remain unique. Mermaid loads lazily under strict security. Loading and errors are readable and source stays usable. Colors derive from actual app themes, including semantic status colors; reduced motion removes animated transitions. No new runtime dependency.

## R3 — Typed scenario content (PR2, PR4; E1–E4; I2, I4)
Given either pilot, when a scenario is selected, then participants, directed steps, overview, technical detail and evidence links come from one typed definition with explicit Simulated status and implemented-toolbox versus illustrative-guidance labels. Hosted covers iframe/redirect completion, cancellation and evidence-supported failure; Accept.js covers tokenization, approval/decline and tokenization error. Given unknown provider behavior, then omit the branch until supported or label the claim to verify rather than imply success. Recorded Hosted outcome may remain pending: `/api/payment-status` reads D1/KV, not fresh gateway state. Separate asynchronous notification from browser completion; never depict toolbox fulfillment. Correct selected Hosted diagrams that inaccurately depict status reconciliation. No input or network path submits a payment.

## R4 — Navigation (PR2; E3, E5)
Given a new walkthrough, then step one is paused. Next/previous/step selection pause; previous at first and next at last cannot go out of bounds. Play advances every four seconds and stops at last; restart returns to first paused. Scenario changes reset first paused and cancel old timers. Overview and technical modes retain the same scenario/step. Component unmount cancels playback. Timing tests use controlled clocks.

## R5 — Accessible explanation (PR2; E5; I5)
Given mobile width, either actual theme, keyboard input or reduced motion, when exploring all scenarios, then a vertical narrow-screen layout, visible focus, labelled native controls, readable step/status text and expandable details expose equivalent information. Active step is programmatically identifiable; status never depends on color alone. Verify no horizontal page overflow at 375px and usable desktop presentation; diagram area may intentionally scroll. Rendering failure retains text and source.

## R6 — Audit and authoring records (PR1, PR5; I3, I5)
Given the repository inventory, then docs/visualizations records source/docs/assets/simulators/text-heavy workflows with file, route, audience, purpose, renderer, interactions, accessibility findings, recommendation, effort, risk and P0–P3 priority. Separate verified defect evidence from opportunity hypotheses and retain deferred backlog. ARCHITECTURE and DESIGN describe typed content and rendering conventions. Report actual commands/results and unresolved risks; a failed or unrun check must never be reported as passed.

## R7 — Compatibility and release boundaries (PR4; E6; I4–I6)
Given the completed diff, then all 15 registered methods, README registry, routes, APIs, backend behavior, counterpart links and catalog statuses remain unchanged across both toolboxes. No counterpart sync is necessary because mappings do not change; stop and reopen package if any mapping changes. No Visa/Unified Checkout runtime, deploy or publishing. Preserve unrelated owner edits. Given browser tests, then block external payment/API execution and use only local read-only smoke. The live smoke script is NOT RUN without a configured local Worker and is deferred to the repository maintainer rather than invoking token/profile APIs.

## Nonfunctional gates (R2–R7; I1, I3–I5)
- Performance: keep Mermaid lazy; walkthrough uses existing React/SVG primitives, no dependency addition. Check production build for unintended eager Mermaid loading.
- Security/privacy: no card/secret inputs, external payment calls or sensitive telemetry; strict Mermaid security and no unsafe rich HTML path.
- Reliability/recovery: stale-render protection, timer cleanup, end bounds and readable fallback source are acceptance gates.
- Accessibility: keyboard, both themes, reduced motion, 375px/desktop and axe/browser accessibility checks; investigate violations in changed surfaces.
- Observability: implementation report records reproducible failures and command results; no new logging service. O1 owns deferred instrumentation.
- Scale/cost: fixed finite local scenario data; no additional backend requests, hosting service or runtime dependency.

## Open items
[OPEN O1 — owner: repository maintainer] Comprehension research and usage instrumentation remain deferred to a post-implementation review (PR5/E6/I3). No measured comprehension or time-to-transaction improvement promised. Deployment, rollback execution, production verification and live sandbox smoke are out of this implementation; owner: repository maintainer. No current build blocker; failing acceptance checks block completion and unsupported evidence blocks that scenario.

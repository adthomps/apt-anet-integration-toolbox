# Implementation and validation

Status: implemented and validated locally. All six Working Backwards stages received independent PASS before product-facing code began. This report separates source inspection, baseline checks, and validation of the change.

## Baseline, 2026-10-18

Before product changes: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm check:design`, and `pnpm validate:ai` passed (invoked through `corepack pnpm`). Web tests reported 13 passing cases; design checked 48 contrast pairs and 98 canonical tokens. Existing tests emit React server-rendering warnings; the parallel web/Worker test run also reported a WebSocket test port warning without failing.

The first web-test attempt could not resolve the package registry while Corepack fetched pnpm. It was rerun with network approval and passed. No dependency manifest or lockfile change was needed.

## Boundaries

No deployment, production API execution, payment processing changes, mappings, secrets, or data migrations are part of this work. Existing changes to `docs/project-context.md` and `docs/plans/` belong to the user and are preserved.

The live local Worker smoke suite creates tokens and customer profiles and needs a configured Worker and sandbox credentials. It is not a substitute for offline visualization tests; any omission must remain explicit in the final validation record.

## Source evidence

The shared parser previously retained only the final Mermaid fence of a document. Active diagram content contains two affected documents: Accept Customer integration/charging and Accept Hosted iframe/redirect comparison. Mermaid configuration also had a fixed palette while CSS independently applied theme overrides, causing two competing sources for displayed/exported colors.

The Hosted form handles iframe cancellation and transaction messages, then opens a pending result page. `/api/payment-status` reads D1/KV records; it does not perform a fresh gateway lookup. The separate `/api/transaction-details` route must not be confused with that status route. Accept.js stops on tokenization errors and submits opaqueData separately to `/api/process-payment`.

Provider behavior was checked against [Accept Hosted](https://developer.authorize.net/api/reference/features/accept-hosted.html) and [Accept.js](https://developer.authorize.net/api/reference/features/acceptjs.html) documentation on 2026-10-18. New walkthroughs must distinguish provider guidance from inspected toolbox behavior.

## Implemented behavior

- Ordered Markdown/Mermaid sections restore both lost diagrams and retain explanations, headings, tables, per-block text/source and SVG, copy, and full-document Markdown download. The existing Markdown renderer is reused; its table scroll containers now support keyboard focus.
- The lazy Mermaid service serializes initialization and rendering under strict security, resolves actual theme tokens into the exported SVG, assigns unique IDs, survives a failed render, and ignores stale component results. Loading/error states retain explanations and source; invalid SVG export is disabled.
- Accept Hosted has seven simulated scenarios: iframe/redirect completion, both cancellation modes, session-request failure, expired token, and still-pending recorded status. Accept.js reuses the same player for approval, decline, tokenization failure, and an unknown transaction outcome.
- Both detail levels use the same typed participants, directed steps and evidence. Controls start paused, advance every four seconds when requested, stop at the end, and reset/pause on scenario/restart. Manual navigation pauses and unmount clears timers. Notifications remain outside the playback sequence.
- Semantic headings, readable sequence alternatives, text status labels, visible focus, stacked mobile presentation, reduced-motion transitions, and keyboard-accessible details support equivalent exploration.
- Selected Hosted and Accept.js static content now separates actual recorded-status/event logging behavior from merchant fulfillment policy. Browser testing also exposed a pre-existing SIM relay diagram syntax error caused by inline HTML/semicolon markup; replacing that message with plain descriptive text preserves its meaning and restores rendering.

## Components and files

Shared UI: `FlowWalkthrough.tsx`, `MermaidFigure.tsx`, `DiagramCard.tsx`, `MarkdownRenderer.tsx`, `DiagramsPage.tsx`, and `index.css`. Shared parsing/rendering/state: `diagramParser.ts`, `diagramRendering.ts`, and `flowPlayer.ts`, with corresponding Vitest files. Content: `data/flows/acceptHosted.ts`, `data/flows/acceptJs.ts`, two Hosted diagrams, the Accept.js diagram, and SIM relay diagram. Browser coverage: `tests/browser/visualizations.spec.ts`.

Documentation: this directory, the Working Backwards package/index, `ARCHITECTURE.md`, and `DESIGN.md`. Existing owner changes to project-context/plans were preserved. No manifest or lockfile changed, and no runtime dependency was introduced.

## Validation record, 2026-10-18

Commands use `corepack pnpm` to invoke the repository's package manager.

| Check | Actual result |
|---|---|
| Targeted parser, renderer and player Vitest | PASS: 12 cases, including both affected real Markdown files, normal fences, malformed content, queue recovery, unique IDs, and navigation bounds |
| `pnpm lint` | PASS, including final `validate:apt` run |
| `pnpm typecheck` | PASS, including web and Worker |
| `pnpm test` | PASS; web now has 25 cases; Worker suite also passed |
| `pnpm build` | PASS; Mermaid remains a separate lazy chunk |
| `pnpm --filter @apt-anet-integration/worker build` | PASS, dry run only |
| `pnpm check:design` | PASS: 48 contrast pairs, 98 canonical tokens, 172 source files |
| `pnpm validate:ai` | PASS: level 4, no gaps |
| `pnpm validate:apt` | PASS: includes the commands above and project-profile validation |
| `pnpm typecheck:ui` | PASS |
| Initial Hosted browser pilot | PASS: four desktop-dark checks before adding Accept.js |
| `pnpm exec playwright test tests/browser/visualizations.spec.ts` | PASS: 32 checks across four projects, including all 15 routes / 28 rendered Mermaid blocks per project, both players, exports, malformed fallback, theme changes, keyboard, reduced motion, overflow, and axe on the two complete pilot pages |
| Final mobile layout follow-up | PASS: six mobile light/dark pilot and reduced-motion checks after giving the scenario selector its own full-width row |
| Final pilot console-health follow-up | PASS: eight desktop/mobile light/dark pilot checks with browser console-error and page-error listeners; no errors |
| Existing `pnpm test:ui` | Post-change PASS: 24 checks, including two explicitly expected mobile Quickstart pointer failures, matching baseline |
| `git diff --check` | PASS |
| Live Worker sandbox smoke | NOT RUN: no configured local Worker; token/profile execution deferred, existing demos unchanged |

Browser plugin not available; the repository's Playwright workflow is used. Local fixture permits same-origin GET assets only, blocks `/api/*`, non-GET requests, and external services, and blocks service workers. Viewports are desktop 1280×900, mobile 390×844, plus explicit 375×812 reduced-motion checks, in actual `.light` and dark-first themes. The flow under test is `/diagrams/{method}` → select scenario/step/details or playback → see the matching simulated message and outcome. No payment is executed.

The initial runs caught heading-order, an empty comparison header, keyboard access to scrolling tables, and SIM syntax issues; these were repaired before the final matrix. Test harness corrections included using the existing registry name `AcceptJS`, freezing the controlled clock before exact timing assertions, avoiding a shadowed `document` identifier, and checking `transition-property: none` for reduced motion rather than an unused duration.

Browser QA: page identity and meaningful content PASS (route headings and rendered diagrams); framework/runtime health PASS (no page errors on either pilot); interaction proof PASS (all scenarios and controls); accessibility PASS (no axe violations in either pilot's `main`); screenshot evidence PASS (desktop/mobile light/dark artifacts). Screenshots were visually inspected for labels, boundaries, spacing and clipping. Playwright reports remain ignored under `reports/2026-10-18T16-15-53-919Z-62812/` (visualizations) and `reports/2026-10-18T16-17-54-358Z-62852/` (existing smoke); screenshots are in each test's artifact folder. Browser console/network restrictions are local-only; no live payment service was used.

Final visual inspection found the narrow scenario selector clipped its selected label when sharing a row with detail controls. It now occupies a full mobile row; follow-up artifacts are under `reports/2026-10-18T16-19-57-135Z-41936/`. An independent read-only source review found no actionable defects in the parser, rendering service, player, definitions, selected docs, or tests. No source changes were made by that reviewer.

## Performance and remaining limitations

The final initial JS bundle is 1,523.69 kB / 419.79 kB gzip versus baseline 1,498.98 / 412.25 kB: about 24.71 kB raw / 7.54 kB gzip added. Mermaid remains lazy (about 610 kB raw); there is no new visualization library. Existing large-chunk, outdated Browserslist, mixed static/dynamic API import, React server-rendering and test WebSocket-port warnings remain. They did not fail validation. The production web build was rerun successfully after the final mobile layout adjustment.

This is Chromium coverage, not a manual screen-reader or Safari/Firefox certification. No measured comprehension improvement, production readiness, settlement, provider entitlement, or live transaction correctness is claimed. Static legacy payment/security guidance flagged in the audit remains deferred rather than being silently redesigned. Existing mobile Quickstart pointer interception is tracked as expected failure outside this change.

Future work remains in [backlog.md](backlog.md): Medusa inline Mermaid, Accept Customer scenarios, notification/legacy semantic reviews, migration comparisons, export/fullscreen improvements where justified, and further walkthroughs. Working Backwards O1 remains owned by the repository maintainer: review comprehension research and instrumentation at the first maintainer review after implementation. Deployment, rollback execution and live sandbox smoke remain maintainer-owned deferrals.

The backlog's validation follow-ups now also track initial-bundle analysis and a loading budget, browser-engine and manual screen-reader coverage, the known mobile pointer defect, and individual build/test warning cleanup. These are open follow-ups; existing validation results above are unchanged.


Follow-up: the [backlog hardening report](hardening.md) records the subsequent mobile fix, measured loading reduction, warning cleanup, crossengine checks and remaining human review. The measurements and warning list above describe the original release baseline.

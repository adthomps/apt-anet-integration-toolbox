# Visualization backlog hardening

Status: local implementation and automated validation complete. Approved by the independent [Working Backwards gate](../apt/working-backwards/visualization-backlog-hardening/README.md). This is the follow-up batch for the validation priorities, not a new payment method or visualization expansion.

## Baseline evidence, 2026-10-18

- `pnpm exec playwright test tests/browser/guide-pointer.spec.ts --project=mobile-light` reproduces the Collapse click timeout. The test is marked as an expected failure. Its trace shows the guide heading, category badge and sticky header intercepting pointer attempts during scrolling. The fix must work with an ordinary click; forced clicks are not an acceptance substitute.
- `ANALYZE=true pnpm --filter @apt-anet-integration/web build` passes and writes the existing ignored bundle report at `apps/web/reports/bundle-report.html`. Entry size is 1,523.69 kB / 419.79 kB gzip. The analyzer attributes 697,538 rendered module bytes to Markdown and 225,071 rendered module bytes to the four Accept demo forms inside the initial chunk. Those module counts are not compressed network transfer measurements.
- `HomePage` imports the data barrel, which imports/parses method and reference content. `App` eagerly imports all routes, including demo forms. A useful fix must measure the transitive initial import graph, not just rename a large chunk.
- Baseline `pnpm test` passes with 25 web cases plus the Worker suite, while reproducing the server-rendered router/layout-effect warnings and WebSocket-port warning. No warning has yet been fixed by this discovery pass.
- Playwright Firefox 155.0 and WebKit 26.6 were installed and successfully launched on Windows. This enables browser-engine compatibility testing, but it is not an actual Safari/iOS or assistive-technology session.
- An ignored preflight configuration ran both pilot interaction/accessibility cases in Firefox and WebKit: four checks passed. The source/export case failed in both engines before interacting with the page because its Chromium clipboard permission grants are unsupported. That is a test-harness portability issue, not evidence that the application failed to copy. Preserve native Chromium coverage and record any contract-only clipboard check on other engines explicitly.
- [Human review protocol](../testing/visualization-human-review.md) is prepared. Manual NVDA/VoiceOver review and developer comprehension research remain unperformed; evidence must come from actual reviewers/participants.

## Batch boundaries

Preserve the 15 method memberships/names, routes, payment API behavior, mappings, existing owner edits, and sandbox/reference labels. Keep Mermaid lazy. No deployment, production testing, transaction execution, or telemetry introduction. Browser tests retain their payment/API/external-request block.

The batch covers the P1 pointer fix, evidence-backed loading changes and a measured budget, Firefox/WebKit automation, targeted browser-data maintenance, mixed-import cleanup and test-warning fixes. Manual review and comprehension-study preparation are deliverables; their actual human execution cannot be claimed from automation.

Implementation results, exact commands, budget values, browser matrices and open limitations follow.

## Implemented changes

The independent Working Backwards critic passed all six planning stages before product implementation. The mobile Quickstart header now wraps within its card, and the collapse control has a scroll offset for the sticky header. The regression uses ordinary pointer clicks and no expected-failure annotation.

Routes other than Methods now load on demand. Registry metadata remains available without eagerly importing Markdown, reference content or demo forms; derived content moved to `data/content.ts` with its consumers updated together. A readable loading state and route error boundary provide reload or return-to-Methods recovery. Payment logic, method membership and route paths are preserved. PaymentResult uses the existing static API import within its already deferred route.

The built manifest's complete static JavaScript import closure measures **414,311 bytes raw / 127,977 bytes gzip**, versus **1,523,690 / 419,790** before this batch (about 73% raw / 70% gzip reduction). This is a byte measurement, not a measured latency or Core Web Vitals improvement. Mermaid remains deferred. The budget is 500,000 raw / 160,000 gzip bytes, with explicit tests for transitive imports, cycles, missing entries and limits. Both CI and repository validation run the budget checks. Generated build output remains ignored.

Only caniuse-lite browser data changed in the lockfile, to 1.0.30001816; a frozen install passes. The stale Browserslist and mixed API import warnings no longer appear in the production build. Server-rendered tests use StaticRouter instead of a client router. Vitest mode disables Vite's unnecessary WebSocket server, removing the port warning without stopping unrelated processes or suppressing console output. Development HMR remains enabled.

Crossengine tests use native Chromium clipboard permissions and explicitly labelled app copy-contract interception in Firefox/WebKit, where those permission names are unsupported. Downloaded SVG is parsed as standalone XML and checked for resolved theme colors. Narrow Firefox/WebKit projects emulate viewport width, not physical mobile devices. Playback checks await each rendered step before advancing the fake clock again, avoiding a WebKit test scheduling race.

## Validation evidence

- `corepack pnpm validate:apt`: PASS, including lint, typecheck, design checks, 25 web unit tests, 64 Worker tests, 3 bundle-tool tests, web build, bundle budget, Worker build/dry run, profile and AI validation.
- `corepack pnpm typecheck:ui`: PASS.
- `corepack pnpm install --frozen-lockfile`: PASS.
- Sibling `corepack pnpm check:alignment`: PASS; registry metadata was moved without changing the 15 registered methods or counterparts.
- Targeted Chromium pointer regression: 4/4 PASS, including both narrow themes; the previous expected failures were removed.
- Targeted WebKit playback retest: 1/1 PASS after synchronizing the test clock with each committed step. The earlier compatibility sample was 17/18, with that timing harness failure retained in the ignored browser report.

Full compatibility, Chromium regression and production-preview results are recorded below. Browser fixtures block external requests, API execution and non-GET requests; these tests do not execute a payment.

## Remaining human evidence

The [review protocol](../testing/visualization-human-review.md) is ready, but O1 comprehension research, O2 NVDA/Chrome and VoiceOver/Safari review, and O3 actual Safari/iOS checks remain unperformed and maintainer-owned. Windows Playwright WebKit is not a Safari certification. No comprehension improvement, production readiness, settlement, provider entitlement or live transaction correctness is claimed. Deferred feature proposals and legacy payment/security guidance remain in the backlog. No deployment or publishing occurred.

### Completed browser evidence

- `corepack pnpm test:ui:compat`: **72/72 PASS** in Firefox 155.0 and WebKit 26.6, each desktop/narrow × light/dark. Report: `reports/2026-10-18T17-58-37-207Z-62028/`. All 15 diagram routes are exercised in each project.
- `corepack pnpm test:ui:production`: **3/3 PASS** against the production preview, covering deferred homepage requests, diagram/Mermaid loading, failed-chunk recovery and API/AI/reference/matrix/map content routes. The API Examples UI is reached by client navigation because the safety fixture intentionally blocks `/api/*` network requests. An initial added test assumed the existing Reference page had a `main` wrapper; selecting its actual accessible heading fixed that test-only failure.
- Independent final source review found no actionable regression in lazy routes/content derivation, recovery, bundle enforcement, guide layout or browser configuration.

The browser runner still emits Node's `NO_COLOR`/`FORCE_COLOR` environment notice. This is unrelated to the four investigated warnings; no application error or test failure is suppressed. The GitHub workflow was updated but has not been executed remotely as part of this local task.

### Working Backwards acceptance trace

| Requirement | Implemented evidence |
|---|---|
| R1 | Wrapping GuideCard header, scroll offset, ordinary pointer regression and keyboard expand/collapse in both themes. |
| R2 | Lazy routes, separated registry/content, production network and failed-chunk checks, static import-closure budget and unit coverage. |
| R3 | Firefox/WebKit 72-case matrix; Chromium regression; all retained diagram routes, exports, themes, keyboard and reduced motion. |
| R4 | Human review/research protocol prepared; O1/O2/O3 remain explicitly unperformed. |
| R5 | caniuse-lite-only lockfile update, frozen install, clean production build and browser checks. |
| R6 | Consistent API import inside deferred PaymentResult route; mixed-import warning absent. |
| R7 | StaticRouter SSR test boundary and test-only Vite WebSocket configuration; web/Worker tests pass without those warnings. |
| R8 | Independent source review, full repository checks and sibling alignment; no backend/mapping/method changes, no deployment or live transactions. |

- Chromium regression: `corepack pnpm exec playwright test tests/browser/visualizations.spec.ts tests/browser/guide-pointer.spec.ts tests/browser/acceptance.spec.ts tests/browser/journeys.spec.ts tests/browser/navigation-comparison.spec.ts`: **56/56 PASS**, desktop/mobile in both themes, including the added keyboard-collapse assertion. Report: `reports/2026-10-18T18-04-26-696Z-66064/`.
- Final `corepack pnpm typecheck:ui` and `corepack pnpm validate:ai`: PASS after the final browser assertions/docs updates.

- Final focused pointer plus keyboard-collapse retest: `corepack pnpm exec playwright test --config playwright.compat.config.ts tests/browser/guide-pointer.spec.ts`: **8/8 PASS** across Firefox/WebKit desktop/narrow and both themes. No unresolved automated test failure remains in this batch. The initial Windows combined-grep invocation failed at shell argument parsing; using explicit spec paths ran all 56 intended Chromium cases successfully.

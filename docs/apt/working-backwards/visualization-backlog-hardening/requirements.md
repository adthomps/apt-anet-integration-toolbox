# Requirements: visualization backlog hardening

Source package: press-release.md PR1–PR4, faq-external.md E1–E7 and faq-internal.md I1–I7, all independently PASS in critic-review.md. Goal: real mobile guide collapse and reproducible compatibility/loading evidence without payment or method changes. Journey: Home → method → Quickstart expand/read/collapse → existing simulated walkthrough/source/export.

## Functional acceptance

| ID / source | Observable acceptance and edge behavior |
|---|---|
| R1 — PR1/PR2, E1, I1 | Given a narrow viewport and either app theme, when the developer expands Quickstart, scrolls to Go-Live Checklist and clicks Collapse normally, then content closes without interception; keyboard collapse also passes. Keep regression coverage and remove only resolved expected-failure annotations. Overflow/sticky-header interaction is tested rather than bypassed with force or arbitrary sleeps. |
| R2 — PR2/PR4, E2/E6, I1/I2 | Given production output, when measuring the entry's recursive static import graph, then report raw/gzip baseline and result, contributors and a machine-enforced budget set from the measured final result. Separate content parsing from registry and lazy-load non-home routes only where measured useful; initial Home requests exclude method Markdown, DemoPage/form payloads and Mermaid. Given direct/deferred route navigation, then method tabs/source/export/simulations still work; pending state is accessible and a failed import offers retry or reload without blank screen. Do not raise warning limits to conceal size or claim network bytes from module rendered lengths. |
| R3 — PR2, E3/E6, I5 | Given Chromium, Firefox155 and WebKit26.6, when running both walkthroughs and representative static diagrams, then cover manual navigation, play/pause/restart/reset, both themes, downloads, reduced motion, keyboard and narrow overflow; publish outcomes per engine and preserve failed cases. External payment/API execution is blocked. Actual Safari/iOS remains O3, never inferred from WebKit. |
| R4 — PR2/PR4, E3/E7, I5 | Given no human review performed, when recording accessibility/research work, then provide reproducible NVDA/Chrome and VoiceOver/Safari task checklists with version/equipment/result/retest fields and explicit unrun status. Provide study protocol with representative developer recruitment/consent, three boundary tasks, evaluation rubric, anonymized observations and limitations. No fabricated participants, results or claimed improvement; unavailable human/equipment remains O1/O2 rather than silent closure. |
| R5 — PR2, E2, I2 | Given outdated Browserslist data, when refreshing with pnpm and existing lock conventions, then frozen installation/build/browser smoke succeed and stale-data warning is checked. Intended browsers, unrelated dependencies and overrides stay unchanged; network/install failure is recorded and stops this maintenance slice rather than forcing broad upgrades. |
| R6 — PR2, E2, I2 | Given mixed static/dynamic API imports, when adopting a consistent strategy aligned with measured route loading, then warning disappears while API normalization/payment behavior and route tests remain unchanged. A warning-only change is not reported as performance improvement without size evidence. |
| R7 — PR2, I2/I7 | Given static VasMap component tests and parallel web/Worker Vitest, when using the appropriate static router render boundary and disabling unnecessary test HMR or isolating test ports, then existing assertions and concurrency pass without router/layout-effect or WebSocket-port warnings. Never globally silence consoles, remove meaningful assertions or stop unrelated processes. Failed assertion remains a failure. |
| R8 — PR3, E4/E5/E6, I4/I6 | Given the hardening changes, when reviewing diff/validation, then all 15 methods, names, counterpart links/catalog statuses and both-toolbox mappings remain unchanged; no sibling sync required. Preserve route/API envelopes, payments, sandbox labels, docs source/exports and owner edits. Any mapping/provider/security expansion stops for package revision and matching sibling/alignment work where needed. Update backlog/report with actual results and deferred owners, not blanket completion. |

## Nonfunctional gates

- Performance: R2 measures eager graph/network boundary and enforces the final measured budget; no latency guarantee or new runtime dependency.
- Security/privacy: R3/R8 block external payment/API execution; no credentials/card data, new telemetry or production readiness claim. Secrets remain Worker-only.
- Reliability/recovery: R1/R2/R7 preserve normal interaction, deep links and retry/reload; targeted failures stop affected slice.
- Accessibility: R1/R3/R4 keyboard, both actual themes, mobile overflow, reduced motion and honest AT limitations; lazy loading has readable status.
- Observability: local build/browser/console evidence and backlog dispositions only. No telemetry without separately reviewed privacy design.
- Scale/cost: no new runtime service/Cloudflare resource; existing libraries, local test/download cost only.

## Owned open items, validation and boundaries

O1 [OPEN - owner: repository maintainer] Run the comprehension study after protocol review/recruitment. O2 [OPEN - owner: repository maintainer] Manually run NVDA/Chrome and VoiceOver/Safari where equipment/operator available. O3 [OPEN - owner: repository maintainer] Actual Safari/iOS compatibility. All reviewed at first post-implementation maintainer review; human evidence is not required to fabricate a local completion claim. Playwright engine availability is resolved: Firefox155/WebKit26.6 launched successfully on 2026-10-18.

Repository maintainer separately owns live sandbox smoke and any future deploy/rollback execution; unchanged live demos are not exercised as payments here. No new walkthroughs, methods, mappings, provider claims, backend changes or legacy semantic redesign. No unresolved build blocker; implementation still waits for handoff/readiness independent PASS.

Validate targeted tests first, then `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, Worker build, `pnpm validate:ai`, `pnpm check:design`, `pnpm validate:apt` and relevant local smoke/browser checks. Record exact variants/results. No release or human approval is implied by green local tests.

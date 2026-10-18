# Engineering handoff: visualization backlog hardening

Approved sources: independently PASS press-release.md, faq-external.md, faq-internal.md, requirements.md (R1–R8), recorded in critic-review.md. Implementation waits for this handoff and readiness independent PASS. No untraced scope. Use existing React/UI/test tools; no runtime dependency.

## Slice 1: ordinary mobile guide interaction — R1/R8

- Input: existing GuideCard and reproduced guide-pointer spec.
- Output: smallest verified layout/scroll interaction fix; retain meaningful pointer/keyboard regressions across both mobile themes, remove resolved expected failures only.
- Validate: `pnpm exec playwright test tests/browser/guide-pointer.spec.ts` and existing guide smoke/keyboard tests under local config; inspect mobile overflow and click hit testing as Merchant Integration Developer expand/read/collapse. No force click.
- Stop: pointer still intercepts, desktop/keyboard regression, or need to change payment/demo semantics. Root diagnosis is a hypothesis until passing evidence.

## Slice 2: measured loading and consistent imports — R2/R6/R8

- Input: current production size evidence and bundle-analysis tool; eager App routes/content barrel/API consumers.
- Output: lazy non-home pages and separate parsed content from method registry where measurement supports it; consistent API strategy; accessible pending/error recovery; baseline/result eager-graph raw/gzip report and measured budget check. Retain registry declaration and membership.
- Validate: production build and bundle analysis, budget script, production-preview Home network assertion excluding method Markdown/DemoPage/form payloads/Mermaid, direct links and ordinary method tabs/source/export/walkthrough smoke. Exercise lazy import failure recovery. Typecheck and relevant API/parser/state tests.
- Stop: graph budget fails, unexpected eager content, blank failure screen, API/route/source/export regression or registry/mapping diff. Do not hide warnings by threshold changes.

## Slice 3: compatibility and honest human protocols — R3/R4/R8

- Input: existing visualization browser suite and installed Chromium/Firefox155/WebKit26.6.
- Output: explicit crossengine projects/tests; manual AT checklist with environment/status/retest fields; comprehension protocol and no invented outcomes.
- Validate: `pnpm exec playwright test tests/browser/visualizations.spec.ts` with actual project filters/config for all engines, including both walkthroughs, representative static diagrams, themes, controls/downloads/keyboard/reduced motion/overflow. External API/payment requests blocked. As persona, navigate Home→method→guide/walkthrough. Record each result and browser version. Review human protocols against R4; actual manual runs only if human operator/equipment available.
- Stop: unsupported browser failures silently omitted, simulated outcome treated as provider success, credentials transmitted, missing source/export or fabricated AT/research evidence. Record O1–O3 for human/device limitations.

## Slice 4: targeted maintenance and test boundaries — R5/R7/R8

- Input: pnpm lock/config, Browserslist warning, VasMap static component tests and parallel Vitest/HMR warning evidence.
- Output: targeted compatibility data update, appropriate static router test boundary, HMR/port isolation without concurrency loss or console suppression.
- Validate: `pnpm install --frozen-lockfile`, build and browser smoke for data update; targeted VasMap tests, then parallel `pnpm test` with captured output confirming warning absence and intact assertions. Confirm overrides/intended browsers and unrelated packages unchanged.
- Stop: lock mismatch/install failure, broad dependency churn, weakened assertions, unrelated process termination, unresolved introduced failures.

## Slice 5: completion evidence — R1–R8

- Input: actual slice evidence and existing visualization docs.
- Output: backlog dispositions and implementation report with exact commands, versions, before/after sizes, remaining warnings/failures and owned human/device/live-sandbox deferrals; no blanket certification.
- Validate: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm --filter @apt-anet-integration/worker build`, `pnpm validate:ai`, `pnpm check:design`, `pnpm validate:apt`, relevant Playwright/local smoke and `git diff --check`. Preserve pre-existing owner edits. Use `corepack pnpm` variants where environment requires and record actual command.
- Stop: new required-check failure, missing evidence, unsupported claim or out-of-scope mapping/backend/payment/deploy changes. No payment execution needed: changed surfaces are docs/loading/validation, unchanged live sandbox smoke belongs to maintainer separately.

# AGENTS.md

## Purpose

This repository is an APT-applied Authorize.net integration toolbox. Agents must preserve the methods in the registry (`methodData` in `apps/web/src/data/index.ts`, listed in `README.md`), keep sandbox behavior explicit, and maintain PCI-safe boundaries while improving docs, demos, Worker APIs, and validation.

## Required Context

Read these files before architectural or broad changes:

- `README.md`
- `docs/project-context.md`
- `docs/apt/adoption.md`
- `ARCHITECTURE.md`
- `DESIGN.md`

For focused changes, also read the nearest app/package files and any content under `apps/web/src/content/<methodId>/`.

## Working Rules

- Preserve existing behavior unless the task explicitly requests a behavior change.
- Keep all Worker JSON endpoints under `/api/*` and use stable `success/data` or `success/error` envelopes.
- Keep hosted receipt, relay, and silent-post endpoints compatible with browser form return flows.
- Do not reintroduce Unified Checkout or Visa webhook functionality in this consolidation pass.
- Do not commit secrets, `.dev.vars`, generated build output, local Wrangler state, or real cardholder data.
- Treat Authorize.net examples as sandbox/reference material unless production readiness is explicitly requested.
- Update docs when commands, route contracts, deployment settings, or method scope changes.
- Record validation commands and unresolved risks in the final response or audit report.

## Working Backwards

New developer-facing work (a new method or demo, guidance that changes what a developer builds, or a change to counterpart mappings) needs a Working Backwards package before code, using the shared `integration-toolbox` profile and this repository's profile. See [docs/apt/working-backwards/README.md](docs/apt/working-backwards/README.md) and [docs/apt/personas/README.md](docs/apt/personas/README.md). Build waits for an independent critic PASS. Changes to a method's VAS counterparts are matched in `apt-vas-integration-toolbox`.

## Validation

Use the narrowest useful validation first, then run the repo validation set before completing broad changes:

- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm build`
- `pnpm --filter @apt-anet-integration/worker build`
- `pnpm validate:ai`
- After changing `vasCounterparts`, a method name, or the method registry, run `pnpm check:alignment` in `../apt-vas-integration-toolbox`; it checks both toolboxes and the migration catalog.

## Agent Routing

- API and Worker changes: use `.github/agents/api-worker-architect.agent.md`.
- Frontend route, content, or demo changes: use `.github/agents/frontend-toolbox-implementer.agent.md`.
- APT adoption and repo governance: use `.github/agents/apt-auditor-readonly.agent.md`.
- Security, payments, secrets, and webhook concerns: use `.github/agents/security-payment-reviewer.agent.md`.
- Test and validation coverage: use `.github/agents/test-validation-engineer.agent.md`.
- Documentation and knowledge-base changes: use `.github/agents/docs-maintainer.agent.md`.

## Definition of Done

- The method registry (`methodData` in `apps/web/src/data/index.ts`) and the method list in `README.md` match. Methods are only added or removed when the task asks for it.
- Unified Checkout and Visa webhook references remain absent except for intentional removal notes.
- Validation commands have run or any inability to run them is documented.
- APT docs and project context remain consistent with the implemented behavior.

## Static VAS migration references

Owner-requested static counterpart cards and /vas-map references to Unified Checkout and VAS Webhooks are permitted. This does not reintroduce their payment demos, Worker routes or runtime integration. Keep counterpart pairs, 14-name VAS mirror, support/catalog metadata, label-only products and productMappings synchronized with the VAS toolbox.

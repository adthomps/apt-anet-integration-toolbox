---
title: APT Adoption Record
version: v1
last_updated: 2026-06-13
owner: Applied Practical Thinking
status: active
---

# APT Adoption Record

## Adoption Mode

Apply.

`apt-anet-integration-toolbox` uses `../apt-principles-agents` as the canonical source for principles, checklists, templates, and AI-readiness validation. Local files document only the decisions, evidence, and constraints needed for this Authorize.net integration toolbox.

## Purpose

Provide a unified sandbox/reference toolbox for retained Authorize.net integration methods across a React web app and Cloudflare Worker API.

## Principles Applied

- Think before building: architectural intent and consolidation decisions are captured before broad rewrites.
- Design complete behavior: each retained method is expected to support overview, demo, guides, API, AI, and diagrams routes.
- Structure before speed: web, Worker, content, scripts, and shared packages remain separated by responsibility.
- One canonical source per topic: APT doctrine stays in `../apt-principles-agents`; local adoption evidence stays in `docs/apt/`.
- API-first where functionality matters: Worker endpoints are documented and validated as `/api/*` contracts.
- Security built in: sandbox-only examples, no committed secrets, and no plaintext card data handling.
- AI must follow the system: Codex/project agents use `AGENTS.md`, GitHub Copilot uses `.github/`, and Claude uses `.claude/`; each active surface points agents to project context and validation rules.
- Validate before release: lint, typecheck, tests, build, Worker dry-run, and AI-readiness checks form the baseline.

## Local Structure

- `docs/apt/README.md`
- `docs/apt/adoption.md`
- `docs/apt/project-profile.md`
- `docs/apt/decisions/`
- `docs/apt/reports/`
- `docs/apt/references/`

## Local Decisions

- Unified Checkout and Visa webhook flows remain intentionally removed until completed.
- The combined repo keeps the Accept Suite layout as the structural base.
- Hosted-toolbox references and simulator assets are retained for method coverage and audit traceability.
- APT assets are applied selectively instead of vendoring the full doctrine set.

## Validation

Baseline commands:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm --filter @apt-anet-integration/worker build
pnpm validate:ai
```

Use `pnpm validate:apt` for the full local validation wrapper.

## Public Showcase

This repo can be used as a future showcase of APT-applied integration-toolbox work, but the current adoption mode is Apply. Public claims should stay limited to evidence present in this repo.

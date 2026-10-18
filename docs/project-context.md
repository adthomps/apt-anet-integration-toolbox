# Project Context

## Purpose

This repository is an APT-style reference toolbox for secure Authorize.net payment integrations.

Primary audiences are:
- developers building or reviewing Accept Hosted, AcceptJS, AcceptUI, Accept Customer, SIM, DPM, Simple Checkout, and Invoicing flows;
- maintainers validating Cloudflare Pages + Workers deployment behavior;
- reviewers auditing API, UX, testing, and operations readiness before promoting changes.

## Architecture

Runtime model:
- frontend: Vite + React + TypeScript in `apps/web`;
- backend: Cloudflare Worker + Hono in `apps/worker`;
- storage: Cloudflare D1 and KV for retained payment/session metadata.

Major folders:
- `apps/web`: route-driven UI, content pages, demos, simulator launchers, and API client helpers;
- `apps/worker`: API routes under `/api/*`, migration SQL, and Worker tests;
- `scripts`: local dev, smoke testing, and deployment helpers;
- `apt-core`: APT standards and readiness checklists;
- `docs`: repository-specific governance and preserved source references.

Data flow:
1. Browser UI submits payment and profile actions through `apps/web/src/lib/api.ts`.
2. Worker receives calls on `/api/*`, validates/normalizes requests, and calls Authorize.net where applicable.
3. Worker persists status and response metadata in D1 with KV fallback for select retained flows.
4. UI polls/reads status and renders success/error states.

Deployment model:
- Pages deploys `apps/web/dist`;
- Worker deploys from `apps/worker/wrangler.toml`;
- production/sandbox environment values are managed through Wrangler vars and secrets.

## Commands

- Install: `pnpm install`
- Build: `pnpm build`
- Test: `pnpm test`
- Lint: `pnpm lint`
- Typecheck: `pnpm typecheck`
- Web dev: `pnpm dev:web`
- Worker dev: `pnpm dev:worker`
- Full local dev: `pnpm dev:all`
- Worker deploy: `pnpm deploy:worker`
- Worker package deploy: `pnpm --filter @apt-anet-integration/worker run deploy`
- Pages deploy from worker package script: `pnpm --filter @apt-anet-integration/worker run pages:deploy`
- Smoke suite (production): `powershell -File scripts/smoke-suite-prod.ps1`
- Smoke suite (local worker): `powershell -File scripts/smoke-suite-local.ps1`

## Integrations

External systems and infrastructure:
- Authorize.net APIs for retained Accept Suite flows and transaction processing.
- Authorize.net hosted/legacy flows for SIM, DPM, Simple Checkout, and Invoicing demos/reference.
- Cloudflare Workers runtime for API hosting.
- Cloudflare Pages for frontend hosting.
- Cloudflare D1 for relational metadata.
- Cloudflare KV for key-value fallback state.

Secrets and auth material:
- `AUTHORIZE_NET_API_LOGIN_ID` (per-environment via `ANET__API_LOGIN_ID_CAS` / `ANET__API_LOGIN_ID_PROD`; also used to identify which credential set a Silent Post delivery's `x_login` field matches, since Silent Post has no signature header)
- `AUTHORIZE_NET_TRANSACTION_KEY`
- `AUTHORIZE_NET_CLIENT_KEY`
- `ANET_SIGNATURE_KEY_CAS` / `ANET_SIGNATURE_KEY_PROD` (Authorize.net Webhooks event notification signature keys — both are set on the single deployed production Worker, since one shared URL serves both sandbox and production webhook traffic; the receiver checks incoming signatures against both, not just one)
- `WEBHOOK_SIGNATURE_KEY` (legacy single-key fallback, used only if neither of the above is set)

Operational endpoints:
- health: `GET /health`
- API root mount: `/api/*`
- Authorize.net Webhooks (event notification service, independent of any single integration method): `POST /api/webhooks/authorize-net` (receiver, one shared URL for both environments, verifies against both CAS and PROD signature keys), `GET /api/webhooks/health`, `GET /api/webhooks/events` (each event tagged with matched credential set; dashboard at `/reference/webhooks/activity` supports expandable rows for full payload detail, and filtering by environment/event type — no reachability self-test)
- Silent Post activity summary (SIM/DPM): `POST /api/silent-post` (also logs a summary row per delivery), `GET /api/silent-post/events` (date, transaction ID, response code, matched credential set — no full payload; dashboard at `/reference/silent-post/activity`)

## Local Standards

Project-specific conventions:
- all frontend-to-worker calls should go through `apps/web/src/lib/api.ts`;
- Worker APIs must return stable envelopes with `success/data` or `success/error` where they are JSON endpoints;
- SIM/DPM receipt and relay HTML return flows are handled by standalone callback Workers, not the integration Worker;
- Worker routes are mounted under `/api/*`;
- do not commit secrets, `.dev.vars`, generated build output, or local Wrangler state;
- use naming prefixes `apt-anet-integration-*` for Cloudflare resources and `APT_ANET_INTEGRATION_*` for bindings;
- preserve behavior before refactors, and document assumptions/evidence in reviews;
- update docs when commands, deployment steps, or route contracts change.

## Known Risks

- Accept.js and Accept UI use the shared `/process-payment` route; full browser sandbox acceptance remains to be recorded; the unused `accept-webhook` route was removed rather than documented, since nothing in this repo registers it as an external callback target;
- smoke/deploy scripts can drift from runtime paths if `apps/worker` or `/api` mount assumptions change;
- debug-heavy payment route logging can expose unnecessary operational detail unless tightened;
- Worker tests are currently weighted toward negative-path checks and need broader happy-path coverage;
- migration SQL includes duplicated table blocks and should be normalized in a follow-up;
- this repo handles payment workflows, so changes must maintain PCI-safe boundaries and avoid plaintext card handling.

## VAS mapping synchronization (2026-10-11)

The static /vas-map page and method cards match the 13 offered VAS methods. Additional products are planning rows only. Support/evidence/readiness are separate. See vas-method-map.md and the independently passed vas-mapping-sync package. No ANET method, demo or Worker route changes.

## VAS acceptance references (2026-10-11)

The VAS mirror now contains 14 methods including Flex API v2, whose SMB support is Unknown and has no ANET counterpart or catalog link. Unified Checkout listing evidence is Verified (not API parity or entitlement); Microform owner Yes remains pending. The ANET registry retains 15 methods and all reverse mapping roles. Broader VAS original references and the three-option comparison live in the VAS toolbox. Working Backwards gate: ../apt-vas-integration-toolbox/docs/apt/working-backwards/acceptance-integration-options/critic-review.md (independent PASS). No payment demos or runtime routes are added.

## Local Cloudflare

Status: Partial. Blueprint: [docs/plans/local-cloudflare.md](plans/local-cloudflare.md).

Local command: from `apps/worker`, `pnpm dev` runs `wrangler dev --local --port 8787`. The web app is `pnpm dev` on port 8081.

Fix: the web client defaults to `https://apt-anet-integration-toolbox-worker.apt-account.workers.dev` unless `VITE_API_BASE` is set. The default D1 and KV ids are remote and have no preview ids. Set `VITE_API_BASE=http://127.0.0.1:8787` and use a local env that does not require the remote database. Keep sandbox credentials in `.dev.vars`.

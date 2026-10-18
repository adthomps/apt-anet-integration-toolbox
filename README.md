# APT ANet Integration Toolbox

APT-style monorepo for Authorize.net integration documentation, demos, and sandbox Worker routes.

This repo applies APT principles in **Apply** mode. The canonical source is the sibling `../apt-principles-agents` repo, matching https://github.com/adthomps/apt-principles-agents. Local adoption records live in `docs/apt/`.

The method registry (`methodData` in `apps/web/src/data/index.ts`) is the source of truth for which methods the toolbox covers. It currently holds 15 methods:

- Hosted: Accept.js, Accept UI, Accept Hosted, Accept Customer, Server Integration Method (SIM), Direct Post Method (DPM), Simple Checkout, Invoicing, Silent Post
- Direct API: XML / JSON API, SOAP API, REST / Webhooks, AIM / NVP API
- ISV & platforms: OAuth 2.0, Medusa Commerce

When adding or removing a method, update the registry and this list together.

Unified Checkout and Visa webhook work were intentionally removed from this consolidation pass because those flows were incomplete. They can be reintroduced later as a clean method module.

## Structure

- `apps/web`: Vite, React, Tailwind, shadcn-compatible documentation and demo app
- `apps/worker`: Cloudflare Worker API using Hono
- `packages/ui`: shared UI package placeholder for reusable APT primitives
- `packages/config`: shared repo, Pages, Worker, and environment constants
- `packages/utils`: pure shared helpers
- `docs/hosted-toolbox-reference`: preserved hosted-method source reference material

## Commands

```bash
pnpm install
pnpm dev:web
pnpm dev:worker
pnpm dev:all
pnpm lint
pnpm typecheck
pnpm build
pnpm test
pnpm validate:ai
pnpm validate:apt
pnpm check:bundle
pnpm test:bundle
```

`pnpm validate:ai` runs the APT AI-readiness validator against this repo. `pnpm validate:apt` runs lint, typecheck, tests, build, Worker dry-run build, and AI-readiness validation.

`pnpm check:bundle` requires a completed web build and checks the manifest's complete static JavaScript import graph against `scripts/web-bundle-budget.json`; dynamic route and Mermaid chunks are excluded. Budget helper tests and the budget check are included in `validate:apt` and the check workflow. See [loading and validation hardening](docs/visualizations/hardening.md).

## Dependency Notes

- `package.json` pins `@swc/core` to `1.15.33` through `pnpm.overrides`. Version 1.16.x adds a cache-directory permission check that fails in sandboxed Windows environments, which breaks `vite build`.
- Changing `pnpm.overrides` (or other pnpm settings) makes pnpm want to delete and reinstall every `node_modules` folder. `pnpm install --lockfile-only` can still empty the root `node_modules`. To change these settings safely:
  1. Stop running dev servers (`pnpm dev:*`).
  2. Run `pnpm install` and let it reinstall.
  3. Run `pnpm install --frozen-lockfile` to confirm the lockfile and `package.json` agree. Cloudflare Pages CI uses a frozen install, so a mismatch fails the deploy.

## Runtime Names

- Repo: `apt-anet-integration-toolbox`
- Pages project: `apt-anet-integration-toolbox`
- Worker: `apt-anet-integration-toolbox-worker` (currently the only deployed Worker — serves both sandbox and production traffic; `apps/worker/wrangler.toml` also defines an `[env.sandbox]` block for a future separate deployment, not yet deployed)
- Frontend API env: `VITE_API_BASE`
- Optional VAS toolbox link env: `VITE_VAS_TOOLBOX_URL` (each method Overview shows its Visa Acceptance Solutions SMB counterparts; names link to the VAS toolbox when this is set, and show as plain text otherwise)
- Worker API base path: `/api/*`
- KV binding: `APT_ANET_INTEGRATION_KV`
- D1 binding: `APT_ANET_INTEGRATION_D1`
- KV namespace: `apt-anet-integration` / `3b09b4e7c1c74b5a81fb5408d59db55e`
- D1 database: `apt-anet-integration` / `917864e7-1635-4dfe-9631-be4a20bd698f`

Cloudflare KV and D1 bindings are configured in `apps/worker/wrangler.toml`. Confirm these IDs before deploying to a different Cloudflare account.

## APT Alignment

- Adoption mode: Apply
- AI-readiness target: Level 4 / Optimizing
- Local adoption record: `docs/apt/adoption.md`
- Project profile: `docs/apt/project-profile.md`
- Architecture: `ARCHITECTURE.md`
- Design model: `DESIGN.md`
- Contribution rules: `CONTRIBUTING.md`
- Agent rules: `AGENTS.md`
- Latest audit report: `docs/apt/reports/2026-06-13-apt-alignment-audit.md`

This repo keeps APT doctrine and reusable agent workflows in `../apt-principles-agents` and stores only project-specific adoption evidence locally.

## Cloudflare Build And Deploy

The canonical Cloudflare runbook is `docs/deployment/cloudflare.md`. Keep this README as the short setup summary and update the runbook when Pages settings, Worker settings, resource IDs, secrets, migrations, or smoke-test steps change.

### Pages

- Cloudflare Pages project: `apt-anet-integration-toolbox`
- Cloudflare project root directory: repository root
- Root directory (advanced) path: `/`
- Framework preset: `None` (manual command mode)
- Build command: `pnpm --filter @apt-anet-integration/web build`
- Build output directory: `apps/web/dist`
- Web app path: `apps/web`
- Production branch: `main`
- Required Pages environment variable: `VITE_API_BASE=https://apt-anet-integration-toolbox-worker.<workers-subdomain>.workers.dev`
- Alternate mode: if root directory is `apps/web`, use build command `pnpm build` and output directory `dist`
- Do not pair root `apps/web` with output `apps/web/dist`

Manual deploy from the repo root:

```bash
pnpm --filter @apt-anet-integration/web build
pnpm --filter @apt-anet-integration/worker run pages:deploy
```

### Worker

- Cloudflare Worker: `apt-anet-integration-toolbox-worker`
- Worker path: `apps/worker`
- Wrangler config path: `apps/worker/wrangler.toml`
- Worker entrypoint: `apps/worker/src/index.ts`
- Local dev command: `pnpm --filter @apt-anet-integration/worker dev`
- Worker build command: `pnpm --filter @apt-anet-integration/worker build`
- Worker deploy command: `pnpm --filter @apt-anet-integration/worker run deploy`
- Worker Builds path field: `apps/worker`
- Worker Builds build command: `pnpm build`
- Worker Builds deploy command: `pnpm run deploy`
- Worker Builds non-production deploy command: `npx wrangler versions upload`

Only the production Worker is currently deployed with a public URL; it serves
both sandbox and production traffic (`apps/worker/wrangler.toml` also defines an
`[env.sandbox]` block for a future separate deployment, but it isn't deployed
today — `deploy:sandbox` script and `--env sandbox` secrets exist for that
future split). For Authorize.net Webhooks specifically, this means one shared
URL gets registered in **both** Authorize.net's sandbox and production
dashboards — the receiver checks incoming signatures against every configured
key (`ANET__SIGNATURE_KEY_CAS` and `ANET__SIGNATURE_KEY_PROD`) rather than just
one, so both keys need to be set on the production Worker (see Secrets below).
See `docs/worker-endpoints.md#authorizenet-webhooks-event-notification-service`.

## Secrets

Set Authorize.net secrets with Wrangler. See `apps/worker/README-SECRETS.md` and `docs/deployment/cloudflare.md` for local `.dev.vars`, sandbox, and production setup.

```bash
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_API_LOGIN_ID_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_PUBLIC_CLIENT_KEY_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_TRANSACTION_KEY_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_SIGNATURE_KEY_CAS --env sandbox

pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_API_LOGIN_ID_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_PUBLIC_CLIENT_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_TRANSACTION_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_SIGNATURE_KEY_PROD --env production

# Webhooks share one deployed URL across both environments (see Worker section
# above), so the production Worker also needs the CAS webhook signature key —
# not just PROD — to verify deliveries from Authorize.net's sandbox dashboard:
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__SIGNATURE_KEY_CAS --env production
```

When deploying from GitHub/Wrangler, avoid relying on manual dashboard plaintext variables for credentials.
Use Worker secrets as the source of truth for credential keys and keep only non-sensitive defaults in `wrangler.toml` `vars`.

Do not commit real secrets, `.dev.vars`, generated build output, or local Wrangler state.

## API Notes

The frontend should call the Worker through `apps/web/src/lib/api.ts`, which normalizes app calls to `/api/*`.

Detailed endpoint inventory and purpose mapping live in `docs/worker-endpoints.md`.

Retained JSON/demo endpoints include:

- `POST /api/acceptjs`
- `POST /api/acceptui`
- `POST /api/accept-hosted-token`
- `POST /api/create-customer-profile`
- `POST /api/get-customer-profile`
- `POST /api/get-hosted-profile-token`
- `POST /api/charge-customer-profile`
- `GET /api/customer-profiles`
- `POST /api/process-payment`
- `GET /api/payment-status`
- `POST /api/save-gateway-response`
- `GET /api/get-auth-config`
- `POST /api/legacy-form-signature`
- `POST /api/silent-post`
- `GET /api/silent-post/events`

`/api/legacy-form-signature` signs SIM/DPM legacy form fields server-side with the configured transaction key and returns only public form fields (`x_login`, `x_fp_sequence`, `x_fp_timestamp`, `x_fp_hash`).

SIM/DPM receipt and relay rendering is handled by standalone callback Workers:

- Receipt GET: `https://anetreceiptpageget.apt-account.workers.dev/`
- Receipt POST: `https://anetreceiptpagepost.apt-account.workers.dev/`
- Relay: `https://anetrelayresponse.apt-account.workers.dev/`

Structured JSON endpoints should return:

```json
{ "success": true, "data": {} }
```

```json
{ "success": false, "error": { "code": "INVALID_INPUT", "message": "Safe message" } }
```

## VAS migration planning

Use the VAS Map navigation entry (/vas-map) or each method’s Moving to VAS card. See [mapping guidance](docs/vas-method-map.md). Support, evidence and catalog readiness are separate; additional products are mapping-only.

## Local Playwright audit pilot

Run pnpm test:ui for three reference journeys and pnpm audit:ui for bounded accessibility/layout exploration. See docs/testing/playwright-pilot.md. Local reports remain ignored; no payment/API execution or deployment is included.

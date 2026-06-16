# APT ANet Integration Toolbox

APT-style monorepo for Authorize.Net integration documentation, demos, and sandbox Worker routes.

This repo applies APT principles in **Apply** mode. The canonical source is the sibling `../apt-principles` repo, matching https://github.com/adthomps/apt-principles. Local adoption records live in `docs/apt/`.

This repo combines the retained Accept Suite flows with hosted/legacy method references:

- Accept.js
- Accept UI
- Accept Hosted
- Accept Customer
- Server Integration Method (SIM)
- Direct Post Method (DPM)
- Simple Checkout
- Invoicing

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
```

`pnpm validate:ai` runs the APT AI-readiness validator against this repo. `pnpm validate:apt` runs lint, typecheck, tests, build, Worker dry-run build, and AI-readiness validation.

## Runtime Names

- Repo: `apt-anet-integration-toolbox`
- Pages project: `apt-anet-integration-toolbox`
- Worker: `apt-anet-integration-toolbox-worker`
- Frontend API env: `VITE_API_BASE`
- Worker API base path: `/api/*`
- KV binding: `APT_ANET_INTEGRATION_KV`
- D1 binding: `APT_ANET_INTEGRATION_D1`

The first consolidation preserves the copied Cloudflare KV and D1 IDs in `apps/worker/wrangler.toml`; creating new resources is a deployment step before production cutover.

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

This repo keeps APT doctrine in `../apt-principles` and stores only project-specific adoption evidence locally.

## Cloudflare Build And Deploy

### Pages

- Cloudflare Pages project: `apt-anet-integration-toolbox`
- Cloudflare project root directory: repository root
- Build command: `pnpm --filter @apt-anet-integration/web build`
- Build output directory: `apps/web/dist`
- Web app path: `apps/web`
- Production branch: `main`
- Required Pages environment variable: `VITE_API_BASE=https://apt-anet-integration-toolbox-worker.<workers-subdomain>.workers.dev`

Manual deploy from the repo root:

```bash
pnpm --filter @apt-anet-integration/web build
pnpm --filter @apt-anet-integration/worker exec wrangler pages deploy apps/web/dist --project-name apt-anet-integration-toolbox --branch main
```

### Worker

- Cloudflare Worker: `apt-anet-integration-toolbox-worker`
- Worker path: `apps/worker`
- Wrangler config path: `apps/worker/wrangler.toml`
- Worker entrypoint: `apps/worker/src/index.ts`
- Local dev command: `pnpm --filter @apt-anet-integration/worker dev`
- Worker build command: `pnpm --filter @apt-anet-integration/worker build`
- Worker deploy command: `pnpm --filter @apt-anet-integration/worker run deploy`

## Secrets

Set Authorize.Net secrets with Wrangler from `apps/worker`.

```bash
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_API_LOGIN_ID --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_TRANSACTION_KEY --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_CLIENT_KEY --env production
```

Do not commit real secrets, `.dev.vars`, generated build output, or local Wrangler state.

## API Notes

The frontend should call the Worker through `apps/web/src/lib/api.ts`, which normalizes app calls to `/api/*`.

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
- `POST /api/accept-webhook`
- `GET /api/get-auth-config`
- `GET /api/receipt-get`
- `POST /api/receipt-post`
- `POST /api/relay`
- `POST /api/silent-post`

Structured JSON endpoints should return:

```json
{ "success": true, "data": {} }
```

```json
{ "success": false, "error": { "code": "INVALID_INPUT", "message": "Safe message" } }
```

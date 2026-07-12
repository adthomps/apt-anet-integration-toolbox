# Cloudflare Deployment Runbook

This runbook is the canonical deployment reference for the APT Authorize.net integration toolbox on Cloudflare Pages and Workers.

The project is a two-surface deployment:

- Cloudflare Pages serves the Vite web app from `apps/web/dist`.
- Cloudflare Workers serves the Hono API from `apps/worker/src/index.ts` under `/api/*`.

Keep this repo in sandbox/reference mode unless production readiness has been explicitly reviewed.

## Prerequisites

- Node.js 20 or newer.
- pnpm 9 or newer.
- A Cloudflare account with access to Pages, Workers, KV, and D1.
- Wrangler available through the workspace dependency: `pnpm --filter @apt-anet-integration/worker exec wrangler --version`.
- Authorize.net sandbox credentials for local or deployed sandbox testing.

Install and validate from the repository root:

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm validate:ai
```

Use `pnpm validate:apt` for the full repo validation wrapper.

## Runtime Names

- Pages project: `apt-anet-integration-toolbox`
- Worker: `apt-anet-integration-toolbox-worker` (only Worker currently deployed; serves both sandbox and production traffic on one URL — `[env.sandbox]` in `wrangler.toml` defines a separately-named Worker for a future split deployment but is not deployed today)
- Worker config: `apps/worker/wrangler.toml`
- Worker entrypoint: `apps/worker/src/index.ts`
- Worker API base path: `/api/*`
- KV binding: `APT_ANET_INTEGRATION_KV`
- D1 binding: `APT_ANET_INTEGRATION_D1`
- KV namespace: `apt-anet-integration` / `3b09b4e7c1c74b5a81fb5408d59db55e`
- D1 database: `apt-anet-integration` / `917864e7-1635-4dfe-9631-be4a20bd698f`
- Pages API variable: `VITE_API_BASE`

## Pages Settings

Use these Cloudflare Pages dashboard fields for the primary setup mode shown in your screenshots.

### Dashboard Fields (Primary)

| Cloudflare field | Value |
| --- | --- |
| Project name | `apt-anet-integration-toolbox` |
| Production branch | `main` |
| Framework preset | `None` (manual command mode) |
| Build command | `pnpm --filter @apt-anet-integration/web build` |
| Build output directory | `apps/web/dist` |
| Root directory (advanced) path | `/` (repository root) |
| Environment variable name | `VITE_API_BASE` |
| Environment variable value | `https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/` |

Cloudflare can also auto-detect Vite/React, but this repo uses explicit build commands so the `None` preset is expected in dashboard setup.

Configure Cloudflare Pages with one of these two path modes.

Repository-root mode:

- Root directory: repository root
- Build command: `pnpm --filter @apt-anet-integration/web build`
- Build output directory: `apps/web/dist`
- Production branch: `main`

App-root mode:

- Root directory: `apps/web`
- Build command: `pnpm build`
- Build output directory: `dist`
- Production branch: `main`

Do not pair root directory `apps/web` with output directory `apps/web/dist`; that double-counts the app folder.

Valid and invalid pairs:

- Valid: root `/` + output `apps/web/dist`
- Valid: root `apps/web` + output `dist`
- Invalid: root `apps/web` + output `apps/web/dist`

Set the Pages environment variable for production and preview builds:

```text
VITE_API_BASE=https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/
```

Replace `<workers-subdomain>` with the actual deployed Workers subdomain or use the custom Worker domain if one is configured. If `VITE_API_BASE` is missing, the web app falls back to a placeholder `apt-account.workers.dev` URL, which is not a valid production target.

## Worker Settings

The Worker deploys from `apps/worker/wrangler.toml`.

### Dashboard Fields (Cloudflare Worker Builds)

Use these values to match the Worker Builds UI fields shown in your screenshots.

| Cloudflare field | Value |
| --- | --- |
| Repository | `adthomps/apt-anet-integration-toolbox` |
| Project name | `apt-anet-integration-toolbox-worker` |
| Build command | `pnpm build` |
| Deploy command | `pnpm run deploy` |
| Builds for non-production branches | Enabled |
| Non-production branch deploy command | `npx wrangler versions upload` |
| Path | `apps/worker` |
| API token | Select your configured Worker build token |

`pnpm build` and `pnpm run deploy` work in Worker Builds when path is `apps/worker` because wrangler executes in the same directory as `wrangler.toml`.

If you must keep path `/`, pass an explicit config to avoid workspace detection failures:

- Deploy command fallback: `npx wrangler deploy --config apps/worker/wrangler.toml --env production`
- Non-production fallback: `npx wrangler versions upload --config apps/worker/wrangler.toml`

For script-level parity, the worker package commands remain:

- Build script: `wrangler deploy --dry-run --env=""`
- Deploy script: `wrangler deploy --env production`

Current production behavior:

- Environment: `production`
- Deploy command: `pnpm --filter @apt-anet-integration/worker run deploy`
- Wrangler script: `wrangler deploy --env production`
- `workers_dev = true`, so the Worker publishes to `workers.dev`
- No custom route is configured yet

Current sandbox behavior:

- Environment: `sandbox`
- Deploy command: `pnpm --filter @apt-anet-integration/worker run deploy:sandbox`
- Wrangler script: `wrangler deploy --env sandbox`
- Defined in `wrangler.toml` under a distinct Worker name (`apt-anet-integration-toolbox-worker-sandbox`), which would get its own `workers.dev` URL — but this environment is **not currently deployed**. Only the production Worker is live today.

**Webhooks currently use one shared URL for both environments** (the production
Worker's `/api/webhooks/authorize-net`), not two separate deployments. Register
that single URL in both Authorize.net's sandbox and production dashboards. The
receiver (`apps/worker/src/routes/webhookEvents.js`) checks incoming signatures
against every configured signature key — both `ANET__SIGNATURE_KEY_CAS` and
`ANET__SIGNATURE_KEY_PROD` set as Worker variables/secrets on the production
Worker — accepting whichever one actually signed the delivery, rather than being
pinned to a single environment's key. See `docs/worker-endpoints.md` for the
full webhook endpoint reference. (If `[env.sandbox]` is deployed separately in
the future, switch to registering its own distinct URL in the sandbox dashboard
instead of sharing the production URL.)

Worker CORS must match the Pages origin. The Worker supports `CORS_ORIGINS` or `ALLOWED_ORIGIN`; `CORS_ORIGINS` is preferred when multiple Pages preview, production, or custom-domain origins are allowed.

Example production vars in `apps/worker/wrangler.toml`:

```toml
[env.production.vars]
CORS_ORIGINS = "https://anet.appliedpracticalthinking.com,https://apt-anet-integration-toolbox.pages.dev"
ANET__DEFAULT_CUSTOMER_PROFILE_ID_CAS = "524732491"
ANET__DEFAULT_CUSTOMER_PROFILE_ID_PROD = "replace-with-production-customer-profile-id"
```

Use comma-separated `CORS_ORIGINS` when multiple origins are needed:

```toml
CORS_ORIGINS = "https://anet.appliedpracticalthinking.com,https://apt-anet-integration-toolbox.pages.dev,https://preview.apt-anet-integration-toolbox.pages.dev"
```

If the browser reports `No 'Access-Control-Allow-Origin' header is present`, confirm the request origin exactly matches one of the comma-separated values. For the current custom domain, include `https://anet.appliedpracticalthinking.com`.

## KV And D1 Provisioning

The checked-in `wrangler.toml` points to the current Cloudflare KV namespace and D1 database listed above. Before deploying to a different Cloudflare account, create or confirm account-owned resources for the target account and update the IDs in `apps/worker/wrangler.toml`.

From the repository root:

```bash
pnpm --filter @apt-anet-integration/worker exec wrangler kv namespace create APT_ANET_INTEGRATION_KV
pnpm --filter @apt-anet-integration/worker exec wrangler kv namespace create APT_ANET_INTEGRATION_KV --env production
pnpm --filter @apt-anet-integration/worker exec wrangler d1 create apt-anet-integration
```

Copy the returned KV namespace IDs and D1 database ID into:

- `[[kv_namespaces]]`
- `[[env.production.kv_namespaces]]`
- `[[d1_databases]]`
- `[[env.production.d1_databases]]`

Apply D1 migrations before smoke testing a deployed Worker:

```bash
pnpm --filter @apt-anet-integration/worker exec wrangler d1 migrations apply apt-anet-integration --env production --remote
```

For local D1 testing, omit `--remote` and use the local Wrangler state. Do not commit `.wrangler`.

## Secrets

Authorize.net API login IDs, transaction keys, and client keys must be set as Worker secrets or Worker vars. Do not set these in Pages environment variables.

Pages should only receive non-secret values such as `VITE_API_BASE`.

The Worker now supports separate credential sets for production and sandbox-style environments:

- Production set suffix: `_PROD`
- Sandbox/CAS set suffix: `_CAS`

Important deploy behavior:

- Deploys run from GitHub/Wrangler reconcile Worker configuration from repository-managed settings.
- Dashboard plaintext variables that are edited manually and not represented in the deploy flow can appear to be removed after redeploy.
- For credential stability, prefer `wrangler secret put` for ANET credential keys and treat Worker secrets as source of truth.
- Keep only non-sensitive defaults in `wrangler.toml` `vars` (for example, `ANET__DEFAULT_CUSTOMER_PROFILE_ID_*` and `CORS_ORIGINS`).
 - Keep only non-sensitive defaults in `wrangler.toml` `vars` (for example, `ANET_DEFAULT_CUSTOMER_PROFILE_ID_*` and `CORS_ORIGINS`).

The frontend environment selector maps directly to these Worker-side names:

- Sandbox/CAS: `ANET_API_LOGIN_ID_CAS`, `ANET_TRANSACTION_KEY_CAS`, `ANET_PUBLIC_CLIENT_KEY_CAS`
- Production: `ANET_API_LOGIN_ID_PROD`, `ANET_TRANSACTION_KEY_PROD`, `ANET_PUBLIC_CLIENT_KEY_PROD`

Default customer profile IDs use the same suffix pattern:

- Sandbox/CAS: `ANET_DEFAULT_CUSTOMER_PROFILE_ID_CAS`
- Production: `ANET_DEFAULT_CUSTOMER_PROFILE_ID_PROD`

`GET /api/get-auth-config` returns `MISSING_CREDENTIALS` when the selected browser credential pair is absent. It no longer returns placeholder `demo` values, so a deployed app that shows missing credentials needs Worker secrets updated before Pages smoke testing.

Supported names (preferred):

- `ANET_API_LOGIN_ID_CAS`
- `ANET_API_LOGIN_ID_PROD`
- `ANET_PUBLIC_CLIENT_KEY_CAS`
- `ANET_PUBLIC_CLIENT_KEY_PROD`
- `ANET_DEFAULT_CUSTOMER_PROFILE_ID_CAS`
- `ANET_DEFAULT_CUSTOMER_PROFILE_ID_PROD`
- `ANET_SIGNATURE_KEY_CAS`
- `ANET_SIGNATURE_KEY_PROD`
- `ANET_TRANSACTION_KEY_CAS`
- `ANET_TRANSACTION_KEY_PROD`

Legacy `AUTHORIZE_NET_*` names are retained only as temporary compatibility fallback in code paths. Configure the explicit `ANET_*` names above in the Worker runtime Variables and secrets section.

Production:

```bash
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_API_LOGIN_ID_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_TRANSACTION_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_PUBLIC_CLIENT_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_DEFAULT_CUSTOMER_PROFILE_ID_PROD --env production
```

Sandbox:

```bash
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_API_LOGIN_ID_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_TRANSACTION_KEY_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_PUBLIC_CLIENT_KEY_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_DEFAULT_CUSTOMER_PROFILE_ID_CAS --env sandbox
```

Single shared Worker URL setup (recommended for current web app behavior):

- If `VITE_API_BASE` points to one deployed Worker URL, that Worker must have both CAS and PROD credential sets.
- Configure both sets on the same environment you deploy (typically `--env production`).

```bash
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_API_LOGIN_ID_CAS --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_PUBLIC_CLIENT_KEY_CAS --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_TRANSACTION_KEY_CAS --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_SIGNATURE_KEY_CAS --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_DEFAULT_CUSTOMER_PROFILE_ID_CAS --env production

pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_API_LOGIN_ID_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_PUBLIC_CLIENT_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_TRANSACTION_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_SIGNATURE_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_DEFAULT_CUSTOMER_PROFILE_ID_PROD --env production
```

For local Worker development, create `apps/worker/.dev.vars` from the placeholder template:

```powershell
Push-Location apps/worker
.\load-env.ps1 -Env sandbox
Pop-Location
```

Edit `apps/worker/.dev.vars` with real sandbox values on your machine only. Do not commit `.dev.vars`.

## Deploy Order

1. Confirm `apps/worker/wrangler.toml` points to the correct Cloudflare account, KV namespace, D1 database, and Pages origin.
2. Set Worker secrets for the target environment.
3. Apply D1 migrations for the target environment.
4. Build and deploy the Worker:

```bash
pnpm --filter @apt-anet-integration/worker build
pnpm --filter @apt-anet-integration/worker run deploy
```

5. Set `VITE_API_BASE` in Cloudflare Pages to the deployed Worker URL.
6. Build and deploy Pages:

```bash
pnpm --filter @apt-anet-integration/web build
pnpm --filter @apt-anet-integration/worker run pages:deploy
```

The `pages:deploy` script runs from `apps/worker` and deploys `../web/dist`. If you run `wrangler pages deploy` manually from the repository root, use `apps/web/dist`.

## Smoke Tests

Local Worker smoke suite:

```powershell
pnpm --filter @apt-anet-integration/worker dev
powershell -File scripts/smoke-suite-local.ps1 -WorkerBase http://127.0.0.1:8787
```

Production Worker smoke suite:

```powershell
powershell -File scripts/smoke-suite-prod.ps1 -WorkerBase https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/
```

Use your deployed Worker domain in `-WorkerBase` when running production smoke checks.

## Rollback And Operations

- Worker rollback: use Cloudflare Workers deployment history or redeploy the last known-good commit.
- Pages rollback: use Cloudflare Pages deployment history or redeploy the last known-good build.
- Logs: inspect Worker logs in the Cloudflare dashboard or with Wrangler tail for the deployed Worker.
- Secrets: rotate Authorize.net values if they are exposed or copied into a non-secret channel.
- Production hardening: complete a security/payment review before switching from sandbox/reference behavior to production payment handling.

## References

- Cloudflare Pages build configuration: https://developers.cloudflare.com/pages/configuration/build-configuration/
- Cloudflare Wrangler configuration: https://developers.cloudflare.com/workers/wrangler/configuration/
- Cloudflare Workers secrets: https://developers.cloudflare.com/workers/configuration/secrets/
- Cloudflare D1 migrations: https://developers.cloudflare.com/d1/reference/migrations/

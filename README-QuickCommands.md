# Quick Commands

```powershell
pnpm install
pnpm dev:all
pnpm lint
pnpm typecheck
pnpm build
pnpm test
powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-simple-checkout.ps1
```

```powershell
pnpm --filter @apt-anet-integration/worker dev
pnpm --filter @apt-anet-integration/worker run deploy
pnpm --filter @apt-anet-integration/worker run pages:deploy
```

## Cloudflare Settings

Canonical deployment runbook: `docs/deployment/cloudflare.md`.

- Pages project: `apt-anet-integration-toolbox`
- Pages production branch: `main`
- Pages framework preset: `None` (manual command mode)
- Pages root directory: repository root
- Pages root directory path field: `/`
- Pages build command: `pnpm --filter @apt-anet-integration/web build`
- Pages output directory: `apps/web/dist`
- Pages alternate root mode: if root directory is `apps/web`, use build command `pnpm build` and output directory `dist`
- Pages path warning: do not pair root directory `apps/web` with output directory `apps/web/dist`
- Worker project: `apt-anet-integration-toolbox-worker`
- Worker config path: `apps/worker/wrangler.toml`
- Worker entrypoint: `apps/worker/src/index.ts`
- Worker build command: `pnpm --filter @apt-anet-integration/worker build`
- Worker build script: `wrangler deploy --dry-run`
- Worker deploy command: `pnpm --filter @apt-anet-integration/worker run deploy`
- Worker deploy script: `wrangler deploy --env production`
- Worker Builds project name: `apt-anet-integration-toolbox-worker`
- Worker Builds path field: `apps/worker`
- Worker Builds build command field: `pnpm build`
- Worker Builds deploy command field: `pnpm run deploy`
- Worker Builds non-production deploy command field: `npx wrangler versions upload`
- Pages env var: `VITE_API_BASE=https://apt-anet-integration-toolbox-worker.<workers-subdomain>.workers.dev`
- Worker CORS var: `ALLOWED_ORIGIN=https://apt-anet-integration-toolbox.pages.dev`
- Preferred multi-origin CORS var: `CORS_ORIGINS=https://apt-anet-integration-toolbox.pages.dev,https://preview.apt-anet-integration-toolbox.pages.dev`
- D1 migrations: `pnpm --filter @apt-anet-integration/worker exec wrangler d1 migrations apply apt-anet-integration --env production --remote`

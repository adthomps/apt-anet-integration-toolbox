# Quick Commands

```powershell
pnpm install
pnpm dev:all
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

```powershell
pnpm --filter @apt-anet-integration/worker dev
pnpm --filter @apt-anet-integration/worker run deploy
pnpm --filter @apt-anet-integration/worker run pages:deploy
```

## Cloudflare Settings

- Pages project: `apt-anet-integration-toolbox`
- Pages root directory: repository root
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
- Pages env var: `VITE_API_BASE=https://apt-anet-integration-toolbox-worker.<workers-subdomain>.workers.dev`

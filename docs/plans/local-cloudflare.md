# Local Cloudflare

## Status

Partial.

`apps/worker` already starts a local Worker on port 8787. The web client still calls the remote workers.dev URL unless `VITE_API_BASE` is set. Top-level D1 and KV bindings, and the same bindings under `env.sandbox` and `env.production`, use remote ids and have no `preview_database_id` or `preview_id`.

## Current commands and files

- Worker dev, from `apps/worker`: `pnpm dev` runs `wrangler dev --local --port 8787` (`apps/worker/package.json`). That command does not pass `--env`, so Wrangler uses the top-level bindings.
- Worker deploy commands stay environment-specific: `deploy` and `deploy:prod` run `wrangler deploy --env production`; `deploy:sandbox` runs `wrangler deploy --env sandbox`.
- Web dev, from `apps/web`: `pnpm dev` runs `vite --port 8081`.
- `apps/web/src/lib/api.ts` sets `DEFAULT_API_BASE` to `https://apt-anet-integration-toolbox-worker.apt-account.workers.dev`. `API_BASE` uses `VITE_API_BASE` only when that value is a valid `http:` or `https:` URL. Empty, placeholder, and malformed values fall back to the remote default.
- `apps/worker/wrangler.toml` top-level `APT_ANET_INTEGRATION_D1` and `APT_ANET_INTEGRATION_KV` have remote `database_id` and `id` only. `[env.sandbox]` and `[env.production]` repeat those remote ids. Neither block sets `preview_database_id` or `preview_id`.
- No `.env.example` exists. `.gitignore` ignores `.env*`, so a new example file would stay untracked unless that ignore rule is changed.
- `apps/worker` has no `.dev.vars.example`. The only `.dev.vars.example` files are `docs/reference/standalone-callback-workers/webhooks/.dev.vars.example` and `docs/reference/standalone-callback-workers/silent-post/.dev.vars.example`. Those templates are for the standalone callback samples. Worker sandbox placeholders live in `apps/worker/envs.example`. Local Worker secrets are generated into gitignored `apps/worker/.dev.vars` (`apps/worker/load-env.ps1 -Env sandbox`).
- The Worker allows `http://localhost:8081` in its default CORS list (`apps/worker/src/index.ts`). `http://127.0.0.1:8081` is not in that list.

## Target behavior

Local web dev calls the local Worker at `http://127.0.0.1:8787`. Local `wrangler dev` uses local D1 and KV persistence and does not require the remote database or KV namespace. Sandbox Authorize.Net credentials stay in `apps/worker/.dev.vars`. Production and sandbox deploy commands stay as they are.

## Blueprint

1. Point local web dev at the local Worker. No `.env.example` exists, and `.env*` is gitignored, so do not add a committed env example in this change. Set this in gitignored `apps/web/.env.local` (or `apps/web/.env.development.local`), which Vite loads for `pnpm dev` in `apps/web`:

   ```
   VITE_API_BASE=http://127.0.0.1:8787
   ```

   Restart the Vite process after creating or editing that file. A shell assignment for the same variable before `pnpm dev` is equivalent for one session.

2. Keep local Worker dev on the default Wrangler environment (no `--env`). That is the mode that reads sandbox credentials from `apps/worker/.dev.vars`. Do not add `[env.local]` or pass `--env local` / `--env sandbox` on the dev script. A named env would look for `.dev.vars.<name>` and would move credentials off `.dev.vars`.

3. On the top-level `[[d1_databases]]` and `[[kv_namespaces]]` blocks only, add local preview bindings so `wrangler dev --local` does not use the remote resources:
   - D1: set `preview_database_id` to a local placeholder id, distinct from the remote `database_id`.
   - KV: set `preview_id` to a local placeholder id, distinct from the remote `id`.
   Leave the existing remote `database_id` and `id` in place so the binding blocks stay valid. Do not add preview ids to `[env.production]` or `[env.sandbox]`.

4. Keep the dev script local and pin its persistence directory. Change only the `dev` script in `apps/worker/package.json` to:

   ```
   wrangler dev --local --port 8787 --persist-to .wrangler/state
   ```

   `.wrangler` is already gitignored. Do not add `--remote`. Do not change `deploy`, `deploy:prod`, or `deploy:sandbox`.

5. Apply D1 migrations to the local database from `apps/worker`, after the preview binding exists:

   ```
   pnpm exec wrangler d1 migrations apply apt-anet-integration --local
   ```

   Do not pass `--remote` or `--env production` for this local check. Migrations live in `apps/worker/migrations`.

6. Leave Authorize.Net sandbox credentials in `apps/worker/.dev.vars`. Create that file from `apps/worker/envs.example` with `load-env.ps1 -Env sandbox` when it is missing, then fill sandbox values on the machine. Do not commit `.dev.vars` and do not copy values into wrangler.toml, Pages env, or `VITE_*` variables.

## Leave unchanged

- `deploy`, `deploy:prod`, and `deploy:sandbox` in `apps/worker/package.json`.
- `[env.production]` and `[env.sandbox]` names, vars, remote D1 ids, and remote KV ids.
- `DEFAULT_API_BASE` in `apps/web/src/lib/api.ts`. Local web overrides it with `VITE_API_BASE`; Pages and production keep the remote default when that variable is unset.
- Pages deploy (`pages:deploy`) and `docs/deployment/cloudflare.md` production `VITE_API_BASE`.
- Standalone callback `.dev.vars.example` files.
- Credential values. They stay only in gitignored `apps/worker/.dev.vars`.

## Local check

1. From `apps/worker`, run `pnpm dev`. Confirm it listens on `http://127.0.0.1:8787`, reports local D1 and KV bindings, and does not require the remote database.
2. Apply local migrations with `pnpm exec wrangler d1 migrations apply apt-anet-integration --local`.
3. `GET http://127.0.0.1:8787/health` returns `{ "success": true, "data": { "status": "ok" } }`.
4. From `apps/web`, with `VITE_API_BASE=http://127.0.0.1:8787` set, run `pnpm dev` and open `http://localhost:8081` (not `http://127.0.0.1:8081`, which is outside the default CORS list).
5. In the browser network log, API calls go to `http://127.0.0.1:8787` and not to `apt-anet-integration-toolbox-worker.apt-account.workers.dev`.
6. Confirm `deploy`, `deploy:prod`, and `deploy:sandbox` are still the production and sandbox deploy commands above.

# Secrets And Local Testing

This file explains how to manage sandbox and production secret values for local testing and Cloudflare. The broader deployment runbook is `docs/deployment/cloudflare.md`.

Authorize.net credential values belong in Worker secrets/vars, not Pages variables. Pages should only receive non-secret values such as `VITE_API_BASE`.

- Use `apps/worker/envs.example` as a placeholder-only template.
- Do not put real credentials into `envs.example`; it is checked into the repo as guidance.
- For local testing, generate `apps/worker/.dev.vars`. This file is ignored by Git.

Create local `.dev.vars` with sandbox placeholders:

```powershell
Push-Location apps/worker
.\load-env.ps1 -Env sandbox
# Edit .dev.vars and replace placeholders with real sandbox credentials.
Pop-Location
```

Set secrets in Cloudflare for the `production` environment:

```powershell
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__API_LOGIN_ID_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__TRANSACTION_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__PUBLIC_CLIENT_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__DEFAULT_CUSTOMER_PROFILE_ID_PROD --env production
```

Set sandbox secrets on Cloudflare when deploying the `sandbox` Worker environment:

```powershell
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_API_LOGIN_ID_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__TRANSACTION_KEY_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__PUBLIC_CLIENT_KEY_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__DEFAULT_CUSTOMER_PROFILE_ID_CAS --env sandbox
```

Lookup behavior in Worker code:

- Production environment uses `*_PROD`.
- Sandbox/CAS environment uses `*_CAS`.
- Preferred secret names are `ANET_*` (sandbox login) and `ANET__*` (production and shared names), with legacy `AUTHORIZE_NET_*` retained as code-level compatibility fallback only.

Security notes:

- Never commit real secrets, `.dev.vars`, local Wrangler state, or real cardholder data.
- Rotate keys if they become exposed.
- `ANET__PUBLIC_CLIENT_KEY_*` is returned to the browser for Accept.js/Accept UI setup, but it should still be managed per environment and rotated if compromised.

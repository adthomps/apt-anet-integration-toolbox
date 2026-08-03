# Secrets And Local Testing

This file explains how to manage sandbox and production secret values for local testing and Cloudflare. The broader deployment runbook is `docs/deployment/cloudflare.md`.

Authorize.net credential values belong in Worker secrets/vars, not Pages variables. Pages should only receive non-secret values such as `VITE_API_BASE`.

## Deprecation Release Behavior

This release rejects legacy Authorize.net secret aliases and returns a loud API error when they are detected:

- Error code: `LEGACY_CREDENTIAL_KEYS_DETECTED`
- Message: legacy secret names must be renamed to canonical `ANET_*_CAS` and `ANET_*_PROD` keys.

Legacy aliases that now trigger rejection include (examples):

- `ANET__*`
- `AUTHORIZE_NET_*`
- `WEBHOOK_SIGNATURE_KEY`

Canonical names accepted by this release:

- `ANET_API_LOGIN_ID_CAS`, `ANET_TRANSACTION_KEY_CAS`, `ANET_PUBLIC_CLIENT_KEY_CAS`, `ANET_SIGNATURE_KEY_CAS`
- `ANET_API_LOGIN_ID_PROD`, `ANET_TRANSACTION_KEY_PROD`, `ANET_PUBLIC_CLIENT_KEY_PROD`, `ANET_SIGNATURE_KEY_PROD`

## Runtime Key Diagnostics (Non-sensitive)

For debugging key-selection mismatches (for example, Accept.js or AcceptUI tokenization returning E00007), call:

- `GET /api/get-auth-config?environmentName=sandbox&gatewayFlavor=general&includeCredentialDiagnostics=true`
- `GET /api/get-auth-config?environmentName=production&gatewayFlavor=general&includeCredentialDiagnostics=true`

When `includeCredentialDiagnostics=true` is present, the response includes:

- requested and resolved environment names
- resolved credential set (`CAS` or `PROD`)
- selected environment variable key names (`selectedKeys`)

No secret values are returned in diagnostics.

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
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_API_LOGIN_ID_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_TRANSACTION_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_PUBLIC_CLIENT_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_DEFAULT_CUSTOMER_PROFILE_ID_PROD --env production
```

If your Pages app points to a single Worker URL (common setup), set both CAS and PROD keys on that same deployed environment:

```powershell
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

Set sandbox secrets on Cloudflare when deploying the `sandbox` Worker environment:

```powershell
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_API_LOGIN_ID_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_TRANSACTION_KEY_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_PUBLIC_CLIENT_KEY_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_DEFAULT_CUSTOMER_PROFILE_ID_CAS --env sandbox
```

Lookup behavior in Worker code:

- Production environment uses `*_PROD`.
- Sandbox/CAS environment uses `*_CAS`.
- Preferred secret names are `ANET_*` for both CAS and PROD sets, with legacy aliases retained as code-level compatibility fallback only.

Security notes:

- Never commit real secrets, `.dev.vars`, local Wrangler state, or real cardholder data.
- Rotate keys if they become exposed.
- `ANET_PUBLIC_CLIENT_KEY_*` is returned to the browser for Accept.js/Accept UI setup, but it should still be managed per environment and rotated if compromised.

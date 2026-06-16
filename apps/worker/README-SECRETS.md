# Secrets and local testing

This file explains how to manage sandbox and production secret values for local testing and Cloudflare.

- Use `envs.example` as a template that contains two placeholder blocks: `SANDBOX` and `PRODUCTION`.
- Do NOT put real credentials into `envs.example` — it is checked into the repo as guidance only.
- For local testing, copy a block into `workers/.dev.vars` (this file is in `.gitignore`).

Quick commands (PowerShell) to create local `.dev.vars` with the sandbox placeholders:

```powershell
Push-Location workers
# Use the helper to write sandbox placeholders into .dev.vars
.\load-env.ps1 -Env sandbox
# Edit .dev.vars and replace placeholders with real sandbox credentials
# (use a secure editor)
Pop-Location
```

To set secrets in Cloudflare for the `production` environment (recommended):

```powershell
Push-Location workers
wrangler secret put AUTHORIZE_NET_API_LOGIN_ID --env production
wrangler secret put AUTHORIZE_NET_TRANSACTION_KEY --env production
wrangler secret put AUTHORIZE_NET_CLIENT_KEY --env production
wrangler secret put AUTHORIZE_NET_WEBHOOK_SIGNATURE_KEY --env production
Pop-Location
```

To set sandbox secrets on Cloudflare (optional, if you want the deployed sandbox worker to have secrets):

```powershell
Push-Location workers
wrangler secret put AUTHORIZE_NET_API_LOGIN_ID --env sandbox
wrangler secret put AUTHORIZE_NET_TRANSACTION_KEY --env sandbox
wrangler secret put AUTHORIZE_NET_CLIENT_KEY --env sandbox
Pop-Location
```

Security notes:
- Never commit real secrets to Git.
- Rotate keys if they become exposed.
- The `CLIENT_KEY` is used in the browser but should be stored per-environment and rotated if compromised.

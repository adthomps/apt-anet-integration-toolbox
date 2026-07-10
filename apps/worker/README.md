# APT ANet Integration Toolbox Worker

Cloudflare Worker API for the combined Authorize.net integration toolbox.

## Local Development

```bash
pnpm --filter @apt-anet-integration/worker dev
```

The Worker serves retained Accept Suite API helpers, SIM/DPM signing, silent-post ingestion, and diagnostics under `/api/*`. SIM/DPM receipt and relay rendering lives in separate standalone callback Workers.

## Routes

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
- `POST /api/legacy-form-signature`
- `POST /api/silent-post`
- `GET /api/oauth-callback`
- `GET /health`

Unified Checkout and Visa webhook routes are intentionally not present in this consolidation pass.

## Environment Selection

`GET /api/get-auth-config` supports optional query parameters:

- `environmentName`: `sandbox` or `production`
- `gatewayFlavor`: `general` or `vap`

This enables four explicit environment selections in the UI while preserving the existing defaults when parameters are omitted.

Environment selections map to Worker secrets by suffix:

- Sandbox + General uses `*_CAS`
- Sandbox + VAP uses `*_CAS_VAP`
- Production + General uses `*_PROD`
- Production + VAP uses `*_PROD_VAP`

If the selected API login ID or public client key is missing, `/api/get-auth-config` returns a `MISSING_CREDENTIALS` error instead of placeholder demo values.
Default customer profile IDs use the same explicit suffixes: `AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID_CAS`, `AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID_CAS_VAP`, `AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID_PROD`, and `AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID_PROD_VAP`.

`POST /api/legacy-form-signature` uses the same environment and flavor fields to generate SIM/DPM form fingerprint fields server-side. Configure `AUTHORIZE_NET_SIGNATURE_KEY_*` secrets for preferred HMAC-SHA512 signing; `AUTHORIZE_NET_TRANSACTION_KEY_*` remains a fallback for legacy sandbox compatibility. The endpoint returns only public form fields and never returns signing secrets.

Standalone SIM/DPM callback Workers:

- Receipt GET: `https://anetreceiptpageget.apt-account.workers.dev/`
- Receipt POST: `https://anetreceiptpagepost.apt-account.workers.dev/`
- Relay: `https://anetreplayresponse.apt-account.workers.dev/`

## Build And Deploy

```bash
pnpm --filter @apt-anet-integration/worker build
pnpm --filter @apt-anet-integration/worker run deploy
```

The build script runs `wrangler deploy --dry-run`. The deploy script publishes the `production` environment from `wrangler.toml`.

## Secrets

```bash
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_API_LOGIN_ID_CAS --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_SIGNATURE_KEY_CAS --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_TRANSACTION_KEY_CAS --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_CLIENT_KEY_CAS --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID_CAS --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_API_LOGIN_ID_CAS_VAP --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_SIGNATURE_KEY_CAS_VAP --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_TRANSACTION_KEY_CAS_VAP --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_CLIENT_KEY_CAS_VAP --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID_CAS_VAP --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_API_LOGIN_ID_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_SIGNATURE_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_TRANSACTION_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_CLIENT_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_API_LOGIN_ID_PROD_VAP --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_SIGNATURE_KEY_PROD_VAP --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_TRANSACTION_KEY_PROD_VAP --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_CLIENT_KEY_PROD_VAP --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_DEFAULT_CUSTOMER_PROFILE_ID_PROD_VAP --env production
```

Pages should only receive non-secret values such as `VITE_API_BASE`. Do not commit real secrets or `.dev.vars`.

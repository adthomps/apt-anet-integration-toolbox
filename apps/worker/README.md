# APT ANet Integration Toolbox Worker

Cloudflare Worker API for the combined Authorize.Net integration toolbox.

## Local Development

```bash
pnpm --filter @apt-anet-integration/worker dev
```

The Worker serves retained Accept Suite API helpers plus hosted-method receipt and relay demo endpoints under `/api/*`.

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
- `GET /api/receipt-get`
- `POST /api/receipt-post`
- `POST /api/relay`
- `POST /api/silent-post`
- `GET /health`

Unified Checkout and Visa webhook routes are intentionally not present in this consolidation pass.

## Environment Selection

`GET /api/get-auth-config` supports optional query parameters:

- `environmentName`: `sandbox` or `production`
- `gatewayFlavor`: `general` or `vap`

This enables four explicit environment selections in the UI while preserving the existing defaults when parameters are omitted.

## Build And Deploy

```bash
pnpm --filter @apt-anet-integration/worker build
pnpm --filter @apt-anet-integration/worker run deploy
```

The build script runs `wrangler deploy --dry-run`. The deploy script publishes the `production` environment from `wrangler.toml`.

## Secrets

```bash
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_API_LOGIN_ID --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_TRANSACTION_KEY --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put AUTHORIZE_NET_CLIENT_KEY --env production
```

Do not commit real secrets or `.dev.vars`.

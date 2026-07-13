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
- `GET /api/get-auth-config`
- `GET /api/oauth-demo-config`
- `POST /api/legacy-form-signature`
- `POST /api/silent-post`
- `GET /api/silent-post/events`
- `GET /api/oauth-callback`
- `POST /api/webhooks/authorize-net`
- `GET /api/webhooks/events`
- `GET /api/webhooks/health`
- `GET /health`

Unified Checkout and Visa webhook routes are intentionally not present in this consolidation pass. (Note: `/api/webhooks/*` above is the Authorize.net Webhooks *event notification service* — a different, unrelated feature — see the "Authorize.net Webhooks" section below.)

## Authorize.net Webhooks (Event Notification Service)

One shared deployed Worker URL serves both Authorize.net sandbox and production
webhook deliveries — register the same URL in both dashboards:

`https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/api/webhooks/authorize-net`

`POST /api/webhooks/authorize-net` verifies `X-Anet-Signature` against every
configured signature key (`ANET__SIGNATURE_KEY_CAS` and `ANET__SIGNATURE_KEY_PROD`,
both set on the `production` environment — see Secrets below), accepting
whichever one actually signed the delivery, rather than being pinned to a single
environment's key. `WEBHOOK_SIGNATURE_KEY` is accepted as a legacy fallback if
neither is set.

- `GET /api/webhooks/events` — recent activity feed, including raw payload, credential set, and error details per event.
- `GET /api/webhooks/health` — summary status (last event, 24h counts) derived from real delivery activity. No reachability self-test — confirm the endpoint works by checking that a real delivery (e.g. Authorize.net's verification ping when you register the URL) shows up in the activity feed.
- Dashboard: `/reference/webhooks/activity` in the web app — filter by environment/event type, click any row in Recent Activity to expand the full formatted payload.

Full reference: `docs/worker-endpoints.md`.

## Silent Post Activity Summary

`POST /api/silent-post` (SIM/DPM) also logs a lightweight summary row per
delivery (date, transaction ID, response code, matched credential set) to
`silent_post_events`. Since Silent Post has no signature header, the
credential set is inferred by matching `x_login` against
`ANET__API_LOGIN_ID_CAS` / `ANET__API_LOGIN_ID_PROD`.

- `GET /api/silent-post/events` — recent activity summary, no full payload.
- Dashboard: `/reference/silent-post/activity`.

## Environment Selection

`GET /api/get-auth-config` supports optional query parameters:

- `environmentName`: `sandbox` or `production`

This supports one sandbox/CAS and one production credential set while preserving existing defaults when parameters are omitted.

Environment selections map to Worker secrets by suffix:

- Sandbox/CAS uses `*_CAS`
- Production uses `*_PROD`

If the selected API login ID or public client key is missing, `/api/get-auth-config` returns a `MISSING_CREDENTIALS` error instead of placeholder demo values.
Default customer profile IDs use the same explicit suffixes: `ANET__DEFAULT_CUSTOMER_PROFILE_ID_CAS` and `ANET__DEFAULT_CUSTOMER_PROFILE_ID_PROD`.

`POST /api/legacy-form-signature` uses the same environment and flavor fields to generate SIM/DPM form fingerprint fields server-side. Configure `ANET__TRANSACTION_KEY_*` secrets for the legacy HMAC-MD5 `x_fp_hash` calculation. The endpoint returns only public form fields and never returns signing secrets.

Standalone SIM/DPM callback Workers:

- Receipt GET: `https://anetreceiptpageget.apt-account.workers.dev/`
- Receipt POST: `https://anetreceiptpagepost.apt-account.workers.dev/`
- Relay: `https://anetrelayresponse.apt-account.workers.dev/`

## Build And Deploy

```bash
pnpm --filter @apt-anet-integration/worker build
pnpm --filter @apt-anet-integration/worker run deploy
```

The build script runs `wrangler deploy --dry-run`. The deploy script publishes the `production` environment from `wrangler.toml`.

## Secrets

```bash
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET_API_LOGIN_ID_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__SIGNATURE_KEY_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__TRANSACTION_KEY_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__PUBLIC_CLIENT_KEY_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__DEFAULT_CUSTOMER_PROFILE_ID_CAS --env sandbox
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__API_LOGIN_ID_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__SIGNATURE_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__TRANSACTION_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__PUBLIC_CLIENT_KEY_PROD --env production
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__DEFAULT_CUSTOMER_PROFILE_ID_PROD --env production

# Webhooks share one deployed URL for both environments (see above), so the
# production Worker needs BOTH signature keys, not just PROD:
pnpm --filter @apt-anet-integration/worker exec wrangler secret put ANET__SIGNATURE_KEY_CAS --env production
```

Pages should only receive non-secret values such as `VITE_API_BASE`. Do not commit real secrets or `.dev.vars`.

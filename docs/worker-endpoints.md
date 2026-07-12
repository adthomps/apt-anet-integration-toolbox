# Worker Endpoints Reference

This document tracks the current Cloudflare Worker API surface for the APT ANet Integration Toolbox.

Base URL pattern:

- Local: `http://127.0.0.1:8787`
- Deployed (production, `--env production`): `https://apt-anet-integration-toolbox-worker.<your-workers-subdomain>.workers.dev/`
- Deployed (sandbox, `--env sandbox`): `https://apt-anet-integration-toolbox-worker-sandbox.<your-workers-subdomain>.workers.dev/`

Production and sandbox are deployed as two distinct Workers (different `name` in
`wrangler.toml`, so different workers.dev URLs), each with its own `AUTHORIZE_NET_ENVIRONMENT`
var and its own resolved credential set (PROD vs CAS). `<your-workers-subdomain>` is
account-specific — find it in the Cloudflare dashboard under Workers & Pages.

All application routes are exposed under `/api/*` unless noted.

## Core Health

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Worker health probe (`success/data` envelope). |
| GET | `/` | Plain-text service banner for quick checks. |

## Browser Configuration

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/get-auth-config` | Returns public client auth config for selected environment/flavor. |
| GET | `/api/oauth-demo-config` | Returns OAuth demo URL parameter config (client IDs, redirect URIs, reseller IDs, scope/state) from Worker variables. |
| POST | `/api/legacy-form-signature` | Generates SIM/DPM form fingerprint fields server-side so static demos do not expose transaction keys. |

## Accept Suite Payment Flows

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/acceptjs` | Accept.js demo token/payment helper route. |
| POST | `/api/acceptui` | Accept UI demo helper route. |
| POST | `/api/accept-hosted-token` | Creates Accept Hosted token. Accepts an optional `hostedConfig` object covering every `hostedPaymentSettings` option (button text, style/accent color, payment/security/address/customer/order options); demoed in full via the "Hosted Payment Page Customization" panel in the Accept Hosted demo. |
| POST | `/api/create-customer-profile` | Creates CIM customer profile. |
| POST | `/api/get-customer-profile` | Retrieves CIM customer profile. |
| POST | `/api/get-hosted-profile-token` | Creates Accept Customer hosted profile token. |
| POST | `/api/charge-customer-profile` | Charges customer profile payment method. |
| GET | `/api/customer-profiles` | Lists locally stored customer profile records. |
| POST | `/api/process-payment` | Payment processing orchestration endpoint. |

## Status, Persistence, and Webhook Ingestion

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/payment-status` | Resolves payment status by referenceId/transId (D1 with KV fallback). |
| POST | `/api/save-gateway-response` | Persists gateway callback payload and derived status metadata. |
| GET | `/api/transaction-details` | Direct transaction details lookup using transaction ID. |
| POST | `/api/accept-webhook` | Accept webhook ingestion and status correlation (SIM/DPM/Accept Hosted style callbacks). |
| POST | `/api/silent-post` | Silent Post ingestion with normalization and D1/KV persistence attempts. |

## Authorize.net Webhooks (Event Notification Service)

Independent of any single integration method — any UI or API action that triggers a subscribed
Authorize.net event type can deliver here. Backed by the `webhook_events` D1 table (KV fallback).

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/webhooks/authorize-net` | Real Authorize.net webhook delivery target. Verifies `X-Anet-Signature` (HMAC-SHA512) against this deployment's resolved signature key (`ANET__SIGNATURE_KEY_CAS` on the sandbox Worker, `ANET__SIGNATURE_KEY_PROD` on the production Worker — each deployment is pinned to one via its own `AUTHORIZE_NET_ENVIRONMENT` var), logs every delivery (valid or not), and always returns HTTP 200 per Authorize.net's retry contract. |
| GET | `/api/webhooks/events` | Recent activity feed (`?limit=` up to 100, `?source=live\|self_test`). |
| GET | `/api/webhooks/health` | Summary status: last event time, 24h event/signature-failure counts, and the most recent self-test result. |
| POST | `/api/webhooks/self-test` | Builds a synthetic signed event and posts it to this Worker's own public `/api/webhooks/authorize-net` URL, proving the endpoint is deployed and reachable over HTTPS end to end. Result is logged with `source = self_test` so it never pollutes live delivery stats. |

**Register two separate webhook endpoints in Authorize.net** — one per environment,
since each deployed Worker only verifies against its own credential set:

- Authorize.net **sandbox** dashboard → sandbox Worker's `/api/webhooks/authorize-net` URL, signed with `ANET__SIGNATURE_KEY_CAS`.
- Authorize.net **production** dashboard → production Worker's `/api/webhooks/authorize-net` URL, signed with `ANET__SIGNATURE_KEY_PROD`.

Set each key with `wrangler secret put ANET__SIGNATURE_KEY_CAS --env sandbox` /
`wrangler secret put ANET__SIGNATURE_KEY_PROD --env production` (value from
Authorize.net dashboard: Account > API Credentials & Keys > Webhook Signature Key —
see `apps/worker/wrangler.toml` for the exact commands). `WEBHOOK_SIGNATURE_KEY`
is still accepted as a backward-compatible fallback. Without a configured key, signature
verification always fails and self-tests report `signatureConfigured: false`, but reachability
can still be checked.

A dashboard view for this data is available in the web app at `/reference/webhooks/health`
(point it at whichever deployment's `/api` base you're checking).

## External Receipt and Return Flow Workers

SIM/DPM receipt and relay HTML rendering is owned by standalone callback Workers, not this integration Worker:

- Receipt GET: `https://anetreceiptpageget.apt-account.workers.dev/`
- Receipt POST: `https://anetreceiptpagepost.apt-account.workers.dev/`
- Relay: `https://anetrelayresponse.apt-account.workers.dev/`

## Legacy SIM/DPM Form Signature

`POST /api/legacy-form-signature` accepts JSON fields:

- `method`: `sim` or `dpm`
- `amount`: positive decimal amount
- `currency`: three-letter currency code, default `USD`
- `invoiceNumber` or `referenceId`: optional sequence seed
- `environmentName`: `sandbox` or `production`
- `gatewayFlavor`: optional; currently treated as `general`

The response is a standard `success/data` envelope with public form fields only. `x_fp_hash` is the legacy Authorize.net HMAC-MD5 fingerprint over `x_login`, sequence, timestamp, amount, and currency using the server-side transaction key.

```json
{
  "success": true,
  "data": {
    "gatewayAction": "https://test.authorize.net/gateway/transact.dll",
    "fields": {
      "x_login": "public-login-id",
      "x_fp_sequence": "reference",
      "x_fp_timestamp": "1760000000",
      "x_fp_hash": "..."
    }
  }
}
```

## OAuth Callback Example

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/oauth-callback` | Displays OAuth callback query parameters (`code`, `state`, `error`) for diagnostics. |

`GET /api/get-auth-config` returns `apiLoginId`, `clientKey`, `defaultCustomerProfileId`, and `environment`.

- `clientKey` is resolved from `ANET__PUBLIC_CLIENT_KEY_*` and then legacy `AUTHORIZE_NET_CLIENT_KEY_*` / `AUTHORIZE_NET_PUBLIC_KEY_*` fallbacks.
- `publicKey` mirrors the resolved `ANET__PUBLIC_CLIENT_KEY_*` value for browser usage.

## Error Envelope Contract

Error responses should follow the standard shape:

```json
{
  "success": false,
  "error": {
    "code": "SOME_CODE",
    "message": "Safe message"
  }
}
```

## Notes

- Routes intentionally retained: Accept.js, Accept UI, Accept Hosted, Accept Customer, SIM, DPM, Simple Checkout, Invoicing support flows.
- Unified Checkout and Visa webhook routes are intentionally excluded in this consolidation pass.
- Sensitive credentials/tokens must remain server-side and never be exposed in frontend debug output.

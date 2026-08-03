# Worker Endpoints Reference

This document tracks the current Cloudflare Worker API surface for the APT ANet Integration Toolbox.

Base URL pattern:

- Local: `http://127.0.0.1:8787`
- Deployed: `https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/`

One Worker (the production deployment above) currently serves both sandbox and
production traffic — there is no separate sandbox URL live today. `wrangler.toml`
defines an `[env.sandbox]` block that *could* be deployed as its own Worker/URL
later, but it isn't deployed, so don't reference it as a real endpoint yet.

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
| POST | `/api/accept-hosted-token` | Creates Accept Hosted token. Accepts an optional `hostedConfig` object covering every `hostedPaymentSettings` option (button text, style/accent color, payment/security/address/customer/order options); demoed in full via the "Hosted Payment Page Customization" panel in the Accept Hosted demo. |
| POST | `/api/create-customer-profile` | Creates CIM customer profile. |
| POST | `/api/get-customer-profile` | Retrieves CIM customer profile. |
| POST | `/api/get-hosted-profile-token` | Creates Accept Customer hosted profile token. |
| POST | `/api/charge-customer-profile` | Charges customer profile payment method. |
| GET | `/api/customer-profiles` | Lists locally stored customer profile records. |
| POST | `/api/process-payment` | Payment processing orchestration endpoint. |

## Credential Diagnostics

Browser-free checks against Authorize.net's own API, used to isolate which
credential pairing is invalid without going through the Accept.js/AcceptUI UI.
`apiLoginId` + Transaction Key and `apiLoginId` + Public Client Key are
validated independently by Authorize.net even though both are tied to the same
`apiLoginId` — a failure in one does not imply a failure in the other. Surfaced
in the web app at `/diagnostics` (not linked from the main nav).

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/test-auth` | Validates `apiLoginId` + Transaction Key via `authenticateTestRequest`. Accepts `?environmentName=sandbox\|production`. |
| POST | `/api/diagnostics/client-key-test` | Validates `apiLoginId` + Public Client Key via `securePaymentContainerRequest`, using Authorize.net's published test card. Tokenization only — no funds move, safe against production. Accepts `?environmentName=sandbox\|production`. |

## Status, Persistence, and Webhook Ingestion

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/payment-status` | Resolves payment status by referenceId/transId (D1 with KV fallback). |
| POST | `/api/save-gateway-response` | Persists gateway callback payload and derived status metadata. |
| GET | `/api/transaction-details` | Direct transaction details lookup using transaction ID. |
| POST | `/api/silent-post` | Silent Post ingestion with normalization and D1/KV persistence attempts. Also logs a lightweight summary row (date, transaction ID, response code, matched credential set) to `silent_post_events` for the activity feed below. |
| GET | `/api/silent-post/events` | Recent Silent Post activity summary (`?limit=` up to 100) — date, transaction ID, response code, and matched credential set (CAS/PROD) per delivery. No full payload detail; dashboard at `/reference/silent-post/activity`. |

## Authorize.net Webhooks (Event Notification Service)

Independent of any single integration method — any UI or API action that triggers a subscribed
Authorize.net event type can deliver here. Backed by the `webhook_events` D1 table (KV fallback).

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/webhooks/authorize-net` | Real Authorize.net webhook delivery target. One shared URL for both environments — verifies `X-Anet-Signature` (HMAC-SHA512) against every configured signature key (`ANET__SIGNATURE_KEY_CAS` and `ANET__SIGNATURE_KEY_PROD`), accepting whichever one actually signed the request. Logs every delivery (valid or not, and which credential set matched, in the new `credential_set` column), and always returns HTTP 200 per Authorize.net's retry contract. |
| GET | `/api/webhooks/events` | Recent activity feed (`?limit=` up to 100). Each event includes the raw `payload`, `credential_set` (CAS/PROD/LEGACY), and `error_message` on failure — the dashboard's Recent Activity table exposes these behind an expandable row. |
| GET | `/api/webhooks/health` | Summary status: last event time, 24h event/signature-failure counts. Status is derived purely from real delivery activity (`healthy`/`degraded`/`unknown`) — there is no reachability self-test endpoint. |

**Register the same URL in both Authorize.net dashboards** — sandbox and
production. Because the receiver checks the incoming signature against every
configured key rather than just one, a single deployed endpoint correctly
verifies deliveries from either environment:

`https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/api/webhooks/authorize-net`

Set both keys on the production Worker (value from Authorize.net dashboard:
Account > API Credentials & Keys > Webhook Signature Key — one key per
environment in Authorize.net):

```bash
wrangler secret put ANET__SIGNATURE_KEY_PROD --env production
wrangler secret put ANET__SIGNATURE_KEY_CAS --env production
```

`WEBHOOK_SIGNATURE_KEY` is still accepted as a backward-compatible fallback if
neither of the above is set. Without any configured key, signature verification
always fails. The activity feed (`GET /api/webhooks/events`) records which
credential set matched a valid delivery, so you can tell sandbox vs. production
traffic apart even though they share one URL — the dashboard shows this as an
"Environment" column (Production / Sandbox/CAS), and clicking a row expands it
to show the full formatted payload and error details.

A dashboard view for this data is available in the web app at `/reference/webhooks/activity`.
There is no reachability self-test — confirm the endpoint works by checking that
real deliveries appear in the activity feed after registering it in Authorize.net's
dashboard (which sends a verification ping on save).

## Silent Post Activity Summary

Silent Post (`POST /api/silent-post`, used by the SIM/DPM demos) doesn't carry a
signature header like webhooks do, so environment is inferred by matching the
delivery's `x_login` field against the configured `ANET__API_LOGIN_ID_CAS` /
`ANET__API_LOGIN_ID_PROD` values. `GET /api/silent-post/events` and the
dashboard at `/reference/silent-post/activity` surface this as a summary-only
feed (date, transaction ID, response code, matched credential set) — unlike
the webhook activity feed, there's no full-payload expandable detail here.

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

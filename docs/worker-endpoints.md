# Worker Endpoints Reference

This document tracks the current Cloudflare Worker API surface for the APT ANet Integration Toolbox.

Base URL pattern:

- Local: `http://127.0.0.1:8787`
- Deployed: `https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/`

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
| POST | `/api/legacy-form-signature` | Generates SIM/DPM form fingerprint fields server-side so static demos do not expose signing keys. |

## Accept Suite Payment Flows

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/acceptjs` | Accept.js demo token/payment helper route. |
| POST | `/api/acceptui` | Accept UI demo helper route. |
| POST | `/api/accept-hosted-token` | Creates Accept Hosted token. |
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
| POST | `/api/accept-webhook` | Accept webhook ingestion and status correlation. |
| POST | `/api/silent-post` | Silent Post ingestion with normalization and D1/KV persistence attempts. |

## Receipt and Return Flow Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/receipt-get` | Direct receipt HTML rendered from query parameters. Fields: `x_trans_id`, `x_cust_id`, `x_invoice_num`, `x_description`, `x_amount`, `x_currency_code`. |
| POST | `/api/receipt-post` | Direct receipt HTML rendered from form POST body. Same fields as receipt-get but extracted from form data. |
| POST | `/api/relay` | Relay response handler with success/error status detection and HTML rendering. Checks `x_response_code` to show success or failure state. |

## Legacy SIM/DPM Form Signature

`POST /api/legacy-form-signature` accepts JSON fields:

- `method`: `sim` or `dpm`
- `amount`: positive decimal amount
- `currency`: three-letter currency code, default `USD`
- `invoiceNumber` or `referenceId`: optional sequence seed
- `environmentName`: `sandbox` or `production`
- `gatewayFlavor`: `general` or `vap`

The response is a standard `success/data` envelope with public form fields only:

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

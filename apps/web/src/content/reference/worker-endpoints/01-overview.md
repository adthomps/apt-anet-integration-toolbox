# Worker Endpoints Overview

Use this reference to understand the current Cloudflare Worker API surface for the toolbox.

## Scope

- Endpoint inventory across payment, receipt, webhook, and diagnostics routes.
- Method and path expectations.
- Practical guidance for using these routes from the web app and external callbacks.

## Base URL Pattern

- Local: `http://127.0.0.1:8787`
- Deployed: `https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/`
- Route namespace: `/api/*` (except `/health` and `/`).

## Endpoint Families

- Auth/public configuration: `/api/get-auth-config`
- Accept method helpers: `/api/accept-hosted-token`, customer profile routes — Accept.js/AcceptUI use `/api/get-auth-config` + `/api/process-payment` directly, no dedicated route
- Credential diagnostics: `/api/test-auth`, `/api/diagnostics/client-key-test` — dashboard at `/diagnostics`
- Status and persistence: `/api/payment-status`, `/api/save-gateway-response`, `/api/transaction-details`
- Callback ingestion: `/api/silent-post`, `/api/silent-post/events` (summary activity feed)
- SIM/DPM return flows: standalone receipt and relay Workers outside this integration Worker
- OAuth diagnostics: `/api/oauth-callback`, `/api/oauth-demo-config`
- Authorize.net Webhooks (event notification service, independent of any single integration method): `/api/webhooks/authorize-net`, `/api/webhooks/events`, `/api/webhooks/health` — one shared URL for both sandbox and production traffic, verified against both signature keys, events tagged with matched credential set

## Why This Matters

A single inventory reduces routing drift between frontend demos, callback URLs, smoke tests, and deployment runbooks.

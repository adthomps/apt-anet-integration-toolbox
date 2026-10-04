# Architecture

## System Shape

`apt-anet-integration-toolbox` is a pnpm monorepo with one React web app, one Cloudflare Worker API, and shared packages for config, UI, and utilities.

- `apps/web`: Vite, React, TypeScript, Tailwind, shadcn-compatible UI, method content, demos, and public simulator assets.
- `apps/worker`: Hono-based Cloudflare Worker exposing retained Authorize.net sandbox/demo routes under `/api/*`.
- `packages/config`: shared runtime names, route constants, and deployment-facing config.
- `packages/ui`: shared UI primitives.
- `packages/utils`: pure shared helpers.
- `docs`: APT adoption records, project context, and preserved hosted-toolbox reference material.

## Method Scope

The method registry (`methodData` in `apps/web/src/data/index.ts`) is the source of truth for which methods the toolbox covers; `README.md` lists them by category. Content for each method follows `docs/content-conventions.md`.

Unified Checkout and Visa webhook flows were removed from this consolidation pass because they were incomplete. Visa Acceptance Solutions methods, including Unified Checkout, are covered by the sibling `apt-vas-integration-toolbox`, and each method's `vasCounterparts` field links to its VAS SMB counterpart. (This is unrelated to the Authorize.net Webhooks event notification service described below, which is retained and independent of any single integration method.)

## Runtime Flow

1. Users browse method overviews, demos, guides, API examples, AI prompts, and diagrams in the web app.
2. Demo components call `apps/web/src/lib/api.ts`.
3. The API helper sends requests to the Worker under `/api/*`.
4. Worker routes validate and normalize inputs, call Authorize.net sandbox APIs where applicable, and return stable JSON envelopes for API-style endpoints.
5. SIM/DPM demos use separate standalone callback Workers for receipt and relay HTML return behavior.
6. D1 and KV bindings support retained payment/session metadata where routes need persistence, including the `webhook_events` table backing Authorize.net Webhooks activity/health and the `silent_post_events` table backing Silent Post activity.
7. Authorize.net Webhooks (event notification service) deliver independently of any UI/API demo flow: `POST /api/webhooks/authorize-net` verifies `X-Anet-Signature` against every configured signature key on the one shared deployed Worker, logs to `webhook_events`, and always returns HTTP 200 per Authorize.net's retry contract. Health/activity are surfaced at `/reference/webhooks/activity`.
8. Silent Post (`POST /api/silent-post`, used by SIM/DPM) is a separate, older server-to-server notification mechanism — form-encoded, no signature header. Each delivery upserts `pending_payments` and appends a lightweight summary row to `silent_post_events`, with environment (CAS/PROD) inferred by matching the delivery's `x_login` against configured API login IDs rather than verified cryptographically. Activity is surfaced at `/reference/silent-post/activity`.

## Worker API Boundary

JSON endpoints should return:

```json
{ "success": true, "data": {} }
```

or:

```json
{ "success": false, "error": { "code": "INVALID_INPUT", "message": "Safe message" } }
```

Standalone browser-return Workers are exempt when HTML/text is the intended integration behavior. The integration Worker itself should keep JSON envelopes except for explicit diagnostics such as OAuth callback display and Silent Post acknowledgements.

## Cloudflare Resources

- Pages project: `apt-anet-integration-toolbox`
- Worker: `apt-anet-integration-toolbox-worker`
- KV binding: `APT_ANET_INTEGRATION_KV`
- D1 binding: `APT_ANET_INTEGRATION_D1`

Production resource creation and secret rotation are deployment activities, not automatic repo operations.

## Security Boundary

The repo is a sandbox/reference toolbox. It must not store raw cardholder data, real Authorize.net credentials, or production webhook secrets. Any production hardening must include a separate security review before deployment.

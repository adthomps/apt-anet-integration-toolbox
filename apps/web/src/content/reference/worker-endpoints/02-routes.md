# Worker Endpoint Routes

Use these routes as the canonical callback and API references.

## Health And Service

- `GET /health`
- `GET /`

## Browser Config

- `GET /api/get-auth-config`
- `POST /api/legacy-form-signature`

## Accept Suite Flows

Accept.js and AcceptUI have no dedicated route of their own — both call
`GET /api/get-auth-config` for browser credentials and `POST /api/process-payment`
to process the resulting token, same as every other client-side tokenization flow.

- `POST /api/accept-hosted-token`
- `POST /api/create-customer-profile`
- `POST /api/get-customer-profile`
- `POST /api/get-hosted-profile-token`
- `POST /api/charge-customer-profile`
- `GET /api/customer-profiles`
- `POST /api/process-payment`

## Credential Diagnostics

Browser-free checks against Authorize.net's own API — validates `apiLoginId` +
Transaction Key and `apiLoginId` + Public Client Key independently, since
Authorize.net checks them separately even though both are tied to the same
`apiLoginId`. Dashboard: `/diagnostics`.

- `POST /api/test-auth` — Transaction Key pairing (`?environmentName=sandbox|production`).
- `POST /api/diagnostics/client-key-test` — Public Client Key pairing, tokenization only, safe against production (`?environmentName=sandbox|production`).

## Status, Webhook, Persistence

- `GET /api/payment-status`
- `POST /api/save-gateway-response`
- `GET /api/transaction-details`
- `POST /api/silent-post`
- `GET /api/silent-post/events` — recent activity summary (date, transaction ID, response code, matched credential set). Dashboard: `/reference/silent-post/activity`.

## OAuth Example

- `GET /api/oauth-callback`
- `GET /api/oauth-demo-config`

## Authorize.net Webhooks (Event Notification Service)

Not tied to any single integration method — any UI or API action that triggers a
subscribed Authorize.net event type can deliver here. One shared Worker URL
serves both sandbox and production traffic.

- `POST /api/webhooks/authorize-net` — real delivery target; verifies `X-Anet-Signature` against every configured signature key (CAS and PROD), recording which one matched.
- `GET /api/webhooks/events` — recent activity feed, including raw payload, matched credential set, and error details per event.
- `GET /api/webhooks/health` — summary status derived from real delivery activity (no reachability self-test).

Dashboard: `/reference/webhooks/activity` — filter by environment/event type, click a row in Recent Activity to expand the full formatted payload.

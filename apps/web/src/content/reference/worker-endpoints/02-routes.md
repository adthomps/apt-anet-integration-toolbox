# Worker Endpoint Routes

Use these routes as the canonical callback and API references.

## Health And Service

- `GET /health`
- `GET /`

## Browser Config

- `GET /api/get-auth-config`
- `POST /api/legacy-form-signature`

## Accept Suite Flows

- `POST /api/acceptjs`
- `POST /api/acceptui`
- `POST /api/accept-hosted-token`
- `POST /api/create-customer-profile`
- `POST /api/get-customer-profile`
- `POST /api/get-hosted-profile-token`
- `POST /api/charge-customer-profile`
- `GET /api/customer-profiles`
- `POST /api/process-payment`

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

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
- `POST /api/accept-webhook`
- `POST /api/silent-post`

## OAuth Example

- `GET /api/oauth-callback`
- `GET /api/oauth-demo-config`

## Authorize.net Webhooks (Event Notification Service)

Not tied to any single integration method — any UI or API action that triggers a
subscribed Authorize.net event type can deliver here. One shared Worker URL
serves both sandbox and production traffic.

- `POST /api/webhooks/authorize-net` — real delivery target; verifies `X-Anet-Signature` against every configured signature key.
- `GET /api/webhooks/events` — recent activity feed.
- `GET /api/webhooks/health` — summary status.
- `POST /api/webhooks/self-test` — synthetic signed reachability check.

Dashboard: `/reference/webhooks/health`.

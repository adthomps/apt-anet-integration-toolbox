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

## Receipt/Return

- `GET /api/receipt-get`
- `POST /api/receipt-post`
- `POST /api/relay`

## OAuth Example

- `GET /api/oauth-callback`

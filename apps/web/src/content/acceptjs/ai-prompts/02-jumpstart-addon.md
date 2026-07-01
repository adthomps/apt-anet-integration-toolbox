# AI Prompt Add-on – Accept.js Project Jumpstart

Practical checklist for scaffolding an Accept.js integration from scratch.

## You Must Build:

### Client Side
- `/checkout` page that loads Accept.js from the correct CDN for the environment
- Custom card/bank form fields
- `responseHandler` that handles `Error` and `Ok` — submits only `dataDescriptor` + `dataValue` to server on success

### Server Side
- `POST /api/charge` — receives `dataDescriptor` + `dataValue`, validates amount/order, calls `createTransactionRequest`, returns result
- `POST /webhooks/anet` — verifies `X-ANET-Signature` (HMAC-SHA512 with Signature Key), processes idempotently, responds 200 within 5s
- Environment config for sandbox vs production (Accept.js URL + API endpoint)

### Webhook Registration
- Register `net.authorize.payment.authcapture.created` at startup or via setup script
- Store `webhookId` for management

## Guardrails (Required)
- Validate amount and order ID server-side — never trust browser-supplied amounts
- Reject requests missing `dataDescriptor` or `dataValue`
- Enforce nonce single-use: hash + store `dataValue` for 20 minutes, reject duplicates
- Verify `X-ANET-Signature` before processing any webhook event
- Deduplicate webhooks by `transId` (idempotency) — Authorize.net may retry

## Hard Rules:
- Never expose `transactionKey` or `signatureKey` in client-side code or public repos
- Do not invent endpoints or API fields — use official Authorize.net requests only
- Log only `resultCode`, `message.code/text`, `transId` — never log `opaqueData.dataValue`
- Always separate sandbox and production config; require explicit opt-in to production

## Environment URLs
- Sandbox Accept.js: `https://jstest.authorize.net/v1/Accept.js`
- Production Accept.js: `https://js.authorize.net/v1/Accept.js`
- Sandbox API: `https://apitest.authorize.net/xml/v1/request.api`
- Production API: `https://api2.authorize.net/xml/v1/request.api`

## See Also
- [Accept.js API documentation](https://developer.authorize.net/api/reference/features/acceptjs.html)
- [Webhooks API documentation](https://developer.authorize.net/api/reference/features/webhooks.html)

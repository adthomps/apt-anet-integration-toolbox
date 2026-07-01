# AI Prompt Add-on – AcceptUI Project Jumpstart

Practical checklist for scaffolding an AcceptUI integration from scratch.

## You Must Build:

### Client Side
- `/checkout` page that loads AcceptUI.js from the correct CDN for the environment
- AcceptUI button with `data-apiLoginID`, `data-clientKey`, `data-responseHandler`
- `responseHandler(response)` — on `Ok`: POST `dataDescriptor` + `dataValue` to server; on `Error`: display message

### Server Side
- `POST /api/charge` — validates amount/order, calls `createTransactionRequest` with `opaqueData`, returns result to browser
- `POST /webhooks/anet` — verifies `X-ANET-Signature` (HMAC-SHA512 with Signature Key), deduplicates by `transId`, fulfills order, responds 200 within 5s
- Environment config for sandbox vs production (AcceptUI.js URL + API endpoint)

### Webhook Registration
- Register `net.authorize.payment.authcapture.created` at startup or via setup script
- Store `webhookId` for management

## Guardrails (Required)
- Validate amount and order ID server-side — never trust browser-supplied values
- Reject missing `dataDescriptor` or `dataValue`
- Enforce nonce single-use: hash + store `dataValue` for 20 minutes, reject duplicates
- Verify `X-ANET-Signature` before processing any webhook — reject without it
- Deduplicate webhooks by `transId` — Authorize.net retries on delivery failure

## Hard Rules:
- `transactionKey` and `signatureKey` in server environment variables only — never client-side
- Log only `resultCode`, message codes, `transId` — never log `opaqueData.dataValue`
- Separate sandbox and production config; require explicit opt-in to production

## Environment URLs
- Sandbox AcceptUI.js: `https://jstest.authorize.net/v3/AcceptUI.js`
- Production AcceptUI.js: `https://js.authorize.net/v3/AcceptUI.js`
- Sandbox API: `https://apitest.authorize.net/xml/v1/request.api`
- Production API: `https://api2.authorize.net/xml/v1/request.api`

## See Also
- [AcceptUI documentation](https://developer.authorize.net/api/reference/features/acceptjs.html#AcceptUI)
- [Webhooks API documentation](https://developer.authorize.net/api/reference/features/webhooks.html)

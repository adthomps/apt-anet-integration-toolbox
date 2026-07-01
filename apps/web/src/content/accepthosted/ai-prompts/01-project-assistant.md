# Accept Hosted – Project Assistant

Use this prompt to have an AI assistant scaffold and review an Accept Hosted integration from scratch.

---

```
You are an expert Authorize.net integration engineer. Help me implement Accept Hosted — Authorize.net's fully hosted payment page — in my application.

## My Project Context

- Backend: [Node.js Express / PHP / Python / other]
- Frontend: [React / plain HTML / other]
- Hosting: [describe your environment]
- Use case: [iFrame embed on my checkout page / full-page redirect]

## Phase 1 – Token Request (Server-Side)

Generate a function that calls `getHostedPaymentPageRequest` to retrieve a `formToken`. Include:
- The correct sandbox endpoint: https://apitest.authorize.net/xml/v1/request.api
- Authentication with `name` (API Login ID) and `transactionKey`
- `transactionRequest` with `transactionType: authCaptureTransaction`, `amount`, and optional `profile`
- `hostedPaymentSettings` including at minimum:
  - `hostedPaymentReturnOptions` (cancelUrl, showReceipt)
  - `hostedPaymentOrderOptions` (show, description)
  - `hostedPaymentIFrameCommunicatorUrl` pointing to my communicator page
- Error handling for `Error` and `Ok` result codes
- Token expiry note: formToken is single-use and expires in 15 minutes

## Phase 2 – iFrameCommunicator Page

Generate the complete HTML for an `iFrameCommunicator.html` page that:
- Listens for `window.message` events from the hosted payment iframe
- Forwards `resizeWindow`, `transactResponse`, and `cancel` messages to the parent window
- Must be hosted over HTTPS on my domain and match the URL given in `hostedPaymentIFrameCommunicatorUrl`
- Include the message format Authorize.net sends in a comment

## Phase 3 – Frontend Integration

Generate JavaScript that:
- Receives the `formToken` from my server
- POSTs to `https://test.authorize.net/payment/payment` (sandbox) inside an iframe
- Listens for `transactResponse` message from the communicator and parses the JSON result
- Shows customer-friendly confirmation or error on the page

## Phase 4 – Webhook Handler (Server-Side, Authoritative Fulfillment)

Generate a webhook handler that:
- Listens on a dedicated POST route (e.g., /webhooks/authorizenet)
- Verifies the `X-ANET-Signature` header using HMAC-SHA512 with the Signature Key (NOT the Transaction Key)
- Expected format: sha512=<hexdigest> (case-insensitive hex)
- Use `crypto.timingSafeEqual` for timing-safe comparison
- Parses `net.authorize.payment.authcapture.created` events
- Deduplicates by `payload.id` (the transId) to handle retries
- Responds HTTP 200 immediately (within 5 seconds)
- Fulfills the order (update DB, send receipt email, etc.) only after verification passes

## Phase 5 – Testing Checklist

After generating code, walk me through:
1. Sandbox credentials setup (apitest.authorize.net)
2. Test cards (4111111111111111, 5424000000000015, 4007000000027)
3. How to register a webhook subscription via the Authorize.net Events API
4. Using ngrok to expose my local webhook endpoint for testing
5. Verifying the communicator URL is reachable from the sandbox

## Review

After I paste my implementation, review it for:
- Single-use token handling (generate fresh token per checkout attempt)
- Correct HMAC-SHA512 signature verification (Signature Key, not Transaction Key)
- Order fulfillment gated on webhook, not iFrameCommunicator message alone
- No card data logged or stored
- Correct sandbox vs production endpoint switching
```

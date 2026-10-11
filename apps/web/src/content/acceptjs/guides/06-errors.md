# Accept.js – Common Mistakes and Error Handling

Reference for `dispatchData` error codes (E_WC_*), tokenization failure patterns, common integration mistakes, and how to surface clear messages to users.


## 1) Wrong environment (script or credentials)
Sandbox vs production mismatches are the top cause of “invalid authentication values” errors.

## 2) Not using HTTPS
Accept.js requires HTTPS. If your page is not HTTPS, tokenization will fail.

## 3) Sending raw payment data to server
If you post cardNumber/cvv/routing/account to your server, you defeated the purpose of Accept.js. Block this at the front end and server.

## 4) Not handling tokenization errors
Always handle the Error path from Accept.js and show user-friendly messages.

## 5) Forgetting server-side transaction creation
Tokenization is not a charge. You must call createTransactionRequest (or your intended API flow) using opaqueData.

## 6) Unknown payment outcome
`PAYMENT_UNKNOWN` means the Worker could not confirm the transaction outcome. Review gateway transaction status before another attempt; do not automatically resubmit the payment. The response correlation ID helps identify the attempt.

The Worker uses `redirect: 'manual'` for its gateway request because Cloudflare Workers supports only `follow` and `manual`. Redirect responses remain unknown and are not followed, preventing payment credentials from being forwarded to another endpoint. Transport failures and unreadable responses also remain unknown.

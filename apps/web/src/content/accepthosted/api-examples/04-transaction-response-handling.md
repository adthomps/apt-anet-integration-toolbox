
# API Example – Accept Hosted: Transaction Response Handling

This example explains how to handle transaction responses from Accept Hosted, including both redirect (full-page) and iframe/lightbox (message-based) flows.

## When to use
- When integrating Accept Hosted and you need to handle payment completion, declines, or cancellations
- When you want to reconcile transactions after the customer returns to your site
- When you need to process transaction responses in iframe/lightbox flows

## Common mistakes
- Expecting transaction details in the redirect (full-page) flow (none are provided)
- Not adding a tracking identifier to the return/cancel URL for reconciliation
- Not listening for or handling transactResponse messages in iframe/lightbox flows
- Fulfilling orders based only on UI flow, not on actual transaction status
- Not handling held-for-review (responseCode = 4) or declined transactions

## See also
- [getHostedPaymentPageRequest API example](./getHostedPaymentPageRequest.json.md)
- [iframe communicator example](./iframe-communicator.md)
- Accept Hosted [integration guide](../guides/overview.md)

## What this does
Describes how to receive and process transaction responses from Accept Hosted, including the differences between redirect and iframe/lightbox flows, and how to handle declines, fraud filters, and webhooks.

## Tips
- Always add a unique tracking identifier to your return/cancel URLs for reconciliation
- Confirm payment status server-side using reporting APIs or webhooks
- In iframe/lightbox flows, listen for transactResponse messages and parse the JSON payload
- Do not fulfill orders based solely on a successful UI flow; always check `responseCode` and/or transaction status
- Use webhooks to be notified of transaction outcomes even if the customer closes the browser

## Endpoint
N/A (This is a pattern for handling responses, not a direct API call)

## Minimal Request
N/A (This is a response-handling pattern, not a direct API call)

## Optional/Advanced Request Additions
- In iframe/lightbox flows, you can handle additional message types such as resize and cancel
- Use webhooks for robust server-side reconciliation

## Response (example)

### Redirect Method (Full-page hosted form)
What you get:
- Customer returns to your site via your continue/cancel URLs.

What you do NOT get:
- No transaction payload is returned to you in the redirect flow.

Best practice:
- Put a tracking identifier in the return URL
- Confirm actual payment state server-side (reporting/webhooks)

---

### Iframe/Lightbox Method (Message-based)
In iframe mode, your listener receives messages via the communicator.

#### Message types
1) Resize
```text
action=resizeWindow&width=698&height=697
```

2) Cancel
```text
action=cancel
```

3) Transaction response
```text
action=transactResponse&response={...JSON...}
```

The `response` contains a JSON object including fields like:
- transId
- responseCode
- accountType / masked accountNumber
- billTo / shipTo (if present)

#### Example transactResponse payload (shape)
```json
{
  "accountType": "MasterCard",
  "accountNumber": "XXXX5454",
  "transId": "2155590169",
  "responseCode": "1",
  "authorization": "D29J20",
  "totalAmount": "62.88",
  "createPaymentProfileResponse": {"success": "true", "message": "null"}
}
```

---

### Handling declines and fraud filters
- Declines and errors appear inside the hosted form; the customer can correct and retry.
- AFDS filters can produce held-for-review transactions (responseCode = 4).

#### Held-for-review gotcha
Held transactions can look successful (especially with a receipt page).
Do not fulfill solely based on a successful UI flow—check `responseCode` and/or transaction status.

---

### Webhooks recommendation
Webhooks can notify you of approved/declined transactions even if the customer closes the browser.

# Accept Hosted – Errors and Edge Cases

Error categories, response codes, webhook failure handling, and troubleshooting steps for Accept Hosted integrations.

## Error Categories

### 1. Validation Errors
Missing or invalid required fields. These display inline on the hosted form — customers can correct and retry. No action needed server-side.

### 2. Declined Transactions (responseCode 2)
Authorization refused. The hosted form shows a decline message; the customer can retry with a different card. Do not fulfill. Your webhook will NOT fire for declined transactions.

### 3. Held for Review (responseCode 4)
Transaction flagged by AFDS or fraud filters. The customer sees an "approved" message, but you must NOT fulfill the order until the transaction is manually reviewed and accepted in the Merchant Interface. Webhooks fire for held transactions — check `responseCode` before acting.

### 4. Token Expiry
`formToken` is single-use and expires after 15 minutes. If a token is expired or already used, the hosted payment page will show an error. Generate a fresh token per checkout session.

### 5. iFrameCommunicator Not Firing
The parent page never receives the `transactResponse` message. Common causes: communicator URL not HTTPS, URL mismatch, or mixed-content block. See troubleshooting below.

### 6. Webhook Delivery Failure
Authorize.net retries webhooks up to 5 times on non-200 responses. If your endpoint is down, retries will eventually exhaust. Use idempotency and a startup reconciliation query against the Reporting API to catch missed events.

## Response Code Quick Reference

| responseCode | Meaning | Fulfill? |
|---|---|---|
| 1 | Approved | ✅ Yes — after webhook verified |
| 2 | Declined | ❌ No |
| 3 | Error | ❌ No |
| 4 | Held for review | ⏸ No — wait for manual review |

**Always gate fulfillment on the webhook**, not the iFrameCommunicator message alone. The webhook is the only server-side signal that is durable and authoritative.

## Webhook Errors

### Signature Mismatch

```
X-ANET-Signature: sha512=abc123...
```

If your HMAC-SHA512 computation doesn't match:
- Confirm you're using the **Signature Key** (Account → Security Settings → General Security Settings), not the Transaction Key
- Confirm you're hashing the **raw request body bytes**, not a re-serialized JSON string
- Confirm you're comparing hex strings case-insensitively or normalizing both to lowercase

```javascript
const crypto = require('crypto');

function verifyWebhookSignature(rawBody, signatureHeader, signatureKey) {
  const expected = crypto
    .createHmac('sha512', signatureKey)
    .update(rawBody)
    .digest('hex');
  const received = signatureHeader.replace(/^sha512=/i, '');
  const a = Buffer.from(expected.toLowerCase(), 'hex');
  const b = Buffer.from(received.toLowerCase(), 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
```

### Webhook Timeout

Authorize.net expects HTTP 200 within 5 seconds. If your handler does database work or sends emails synchronously, it may time out:

```javascript
app.post('/webhooks/authorizenet', (req, res) => {
  // Verify and respond immediately
  if (!verifyWebhookSignature(req.rawBody, req.headers['x-anet-signature'], SIGNATURE_KEY)) {
    return res.sendStatus(401);
  }
  res.sendStatus(200); // Respond before any async work

  // Fulfill asynchronously
  setImmediate(() => fulfillOrder(req.body));
});
```

## Troubleshooting

**iFrameCommunicator fires but order not fulfilled**
→ Check that your webhook endpoint is registered and returning 200. The browser signal alone is not sufficient.

**Customers report success but no fulfillment**
→ Check for `responseCode: 4` (held) in your webhook payload. Log all incoming webhook events with their `responseCode` before fulfillment.

**Token expiry before customer completes payment**
→ Consider generating the token on demand when the customer clicks "Pay" rather than on page load.

**Blank or broken hosted payment page**
→ Verify the `formToken` is being POSTed correctly. Check that `hostedPaymentIFrameCommunicatorUrl` points to a reachable HTTPS page. Look at the browser network tab for any 4xx responses from `test.authorize.net`.

**Webhook retries creating duplicate fulfillments**
→ Implement an idempotency table: store `transId` and check before processing. Authorize.net may send the same event up to 5 times.

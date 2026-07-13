---
type: "technical"
---

# Webhooks – The Modern Relay Response

Webhooks replace the legacy Relay Response and Silent Post patterns from SIM and DPM. They deliver authoritative, server-to-server transaction notifications with JSON payloads, HMAC-SHA512 signature validation, and automatic retry — without requiring a synchronous redirect back through your server.

## Why Relay Response and Silent Post Are Superseded

SIM and DPM handled server-side notification through two mechanisms:

- **Relay Response**: Authorize.net POSTed an HTML form to your `x_relay_url` endpoint synchronously during the transaction. Your server had to respond with HTML that the gateway would render. Fragile, synchronous, and no signature validation.
- **Silent Post**: An additional background POST to a configured URL — still form-encoded, no payload signing.

Both approaches tied your server into the synchronous payment path. If your endpoint was slow or down, the transaction experience broke. Neither provided cryptographic proof the notification was genuine.

**Webhooks fix all of this.** They arrive asynchronously after authorization, carry a signed JSON payload, and retry automatically on failure.

## How Webhooks Work with Accept Hosted

Accept Hosted has two notification paths you should use together:

| Path | Purpose | Timing |
|---|---|---|
| `iFrameCommunicator` `transactResponse` | Real-time UI update — show success/failure to customer | Synchronous, in-browser |
| **Webhook** | Authoritative server-side order confirmation | Async, after authorization |

Do not rely solely on the `transactResponse` message or the continue URL for order fulfillment. Both can be missed if the customer closes the browser. The webhook is your reliable server-side signal.

## Event Types for Accept Hosted

| Event | When It Fires |
|---|---|
| `net.authorize.payment.authcapture.created` | Auth + capture succeeded (most common) |
| `net.authorize.payment.authorization.created` | Authorization only |
| `net.authorize.payment.capture.created` | Prior auth captured |
| `net.authorize.payment.void.created` | Transaction voided |
| `net.authorize.payment.refund.created` | Refund issued |
| `net.authorize.payment.fraud.held` | Transaction held for review |
| `net.authorize.payment.fraud.approved` | Held transaction approved |
| `net.authorize.payment.fraud.declined` | Held transaction declined |

Subscribe to at minimum `authcapture.created`, `fraud.held`, and `refund.created` for a complete order lifecycle.

## Registering Your Webhook Endpoint

### Option A — Merchant Interface (quickest for single merchant)

1. Log in → Account → Settings → Webhooks
2. Click **Add Endpoint**
3. Enter your HTTPS URL and select event types
4. Save — Authorize.net will send a test ping to verify the endpoint

### Option B — REST API (recommended for partner flows)

```bash
curl -X POST https://api.authorize.net/rest/v1/eventtypes/subscriptions \
  -H "Content-Type: application/json" \
  -u "API_LOGIN_ID:TRANSACTION_KEY" \
  -d '{
    "url": "https://merchant.example/webhooks/anet",
    "eventTypes": [
      "net.authorize.payment.authcapture.created",
      "net.authorize.payment.fraud.held",
      "net.authorize.payment.refund.created"
    ],
    "status": "active"
  }'
```

Use `https://apitest.authorize.net/rest/v1/` for sandbox.

## Validating Webhook Signatures

Every webhook includes an `X-ANET-Signature` header containing an HMAC-SHA512 hash of the raw body, signed with your **Signature Key** (not your Transaction Key).

Get your Signature Key: Merchant Interface → Account → Settings → Security Settings → General Security Settings → Manage Public Client Key → API Credentials & Keys → New Signature Key.

### Node.js Example

```javascript
const crypto = require('crypto');

function isValidAnetWebhook(rawBody, signatureHeader, signatureKey) {
  // Header format: "sha512=<hash>"
  const [, receivedHash] = signatureHeader.split('=');
  const computedHash = crypto
    .createHmac('sha512', signatureKey)
    .update(rawBody)
    .digest('hex')
    .toUpperCase();
  const receivedUpper = receivedHash.toUpperCase();
  return crypto.timingSafeEqual(
    Buffer.from(computedHash),
    Buffer.from(receivedUpper)
  );
}

// Express handler
app.post('/webhooks/anet', express.raw({ type: 'application/json' }), (req, res) => {
  const sig = req.headers['x-anet-signature'];
  if (!isValidAnetWebhook(req.body, sig, process.env.ANET_SIGNATURE_KEY)) {
    return res.status(401).send('Invalid signature');
  }

  const event = JSON.parse(req.body);
  const { eventType, payload } = event;

  if (eventType === 'net.authorize.payment.authcapture.created') {
    const { transId, responseCode, authCode, invoiceNumber } = payload;
    if (responseCode === 1) {
      // Fulfill order — responseCode 1 = approved
      fulfillOrder(invoiceNumber, transId, authCode);
    }
  }

  res.status(200).send('OK');
});
```

**Important**: Always parse from the raw body buffer, not `req.body` after JSON parsing. The HMAC is over the exact bytes Authorize.net sent.

## Webhook Payload Structure

```json
{
  "notificationId": "abc123-def456-ghi789",
  "eventType": "net.authorize.payment.authcapture.created",
  "eventDate": "2024-06-15T14:32:00.000Z",
  "webhookId": "webhook-subscription-id",
  "payload": {
    "responseCode": 1,
    "authCode": "MNBVCX",
    "avsResponse": "Y",
    "authAmount": 49.99,
    "entityName": "transaction",
    "id": "123456789",
    "transId": "123456789",
    "invoiceNumber": "ORD-1001",
    "accountType": "Visa",
    "accountNumber": "XXXX1111"
  }
}
```

Key fields: `payload.id` / `payload.transId` is the Authorize.net transaction ID. `payload.invoiceNumber` should match the `x_invoice_num` you set in the `getHostedPaymentPageRequest` — use this to correlate the webhook to your order.

## Idempotency

Webhooks may be delivered more than once. Always check if you've already processed a `notificationId` before fulfilling an order:

```javascript
async function processWebhook(event) {
  const { notificationId, eventType, payload } = event;

  // Idempotency check
  const alreadyProcessed = await db.webhooks.exists({ notificationId });
  if (alreadyProcessed) return; // safe to ignore

  await db.webhooks.insert({ notificationId, eventType, processedAt: new Date() });

  if (eventType === 'net.authorize.payment.authcapture.created' && payload.responseCode === 1) {
    await fulfillOrder(payload.invoiceNumber, payload.transId);
  }
}
```

## Retry Behavior

Authorize.net retries failed webhook deliveries with exponential backoff over approximately 24 hours. Your endpoint must:

- Return HTTP 200 within a reasonable timeout (< 5 seconds recommended)
- Respond 200 even if you queue the event for async processing — return 200 first, then process
- Not return 5xx for already-processed (duplicate) events

## Relay Response → Webhook Migration

If you're migrating from SIM and relied on Relay Response, here's the direct mapping:

| SIM / Old Pattern | Accept Hosted + Webhooks |
|---|---|
| `x_relay_url` POST with form fields | Webhook POST with signed JSON payload |
| Synchronous — your server in the transaction path | Asynchronous — fires after authorization |
| No signature validation | HMAC-SHA512 `X-ANET-Signature` header |
| Your server returned HTML for Authorize.net to render | Your server returns `200 OK` |
| Single delivery, no retry | Automatic retry with backoff |
| Transaction fields: `x_trans_id`, `x_response_code` | Payload: `transId`, `responseCode` |
| Silent Post as secondary background notification | Single webhook (more reliable) |

## Testing in Sandbox

Sandbox webhooks fire on real sandbox transactions. Trigger a test transaction through your Accept Hosted form in sandbox mode, then check your endpoint logs. You can also use the Authorize.net Merchant Interface to resend recent webhook events during development.

Use [webhook.site](https://webhook.site) or [ngrok](https://ngrok.com) to inspect raw payloads during local development.

### This Toolbox's Live Reference Implementation

This toolbox runs a working webhook receiver you can register directly instead
of standing up your own for testing: `POST /api/webhooks/authorize-net` on the
deployed Worker, with signature verification against both sandbox and
production signature keys and an activity feed (each event tagged with which
credential set matched, and expandable to show the full formatted payload).
See `docs/worker-endpoints.md` for the exact URL and setup, and the live
dashboard at `/reference/webhooks/activity`.

## See Also

- [Accept Hosted – Transaction Response Handling](../api-examples/04-transaction-response-handling.md)
- [Accept Hosted – Webhook API Example](../api-examples/05-webhook-notification.md)
- [iFrameCommunicator setup](../guides/03-implementation.md)

---
type: "technical"
---

# Webhooks – Server-Side Transaction Confirmation

Webhooks deliver authoritative transaction notifications for AcceptUI integrations. They provide a reliable, signed server-to-server confirmation that complements the in-browser `opaqueData` callback — and replace the Silent Post pattern used in legacy SIM and AIM deployments.

## Where Webhooks Fit in an AcceptUI Integration

AcceptUI collects and tokenizes card data inside a hosted modal on your page. You receive a nonce (`opaqueData`) via the `responseHandler` callback, submit it to your server, and your server charges the card via `createTransactionRequest`. The webhook fires after authorization.

```
Browser (AcceptUI modal)
  → customer enters card
  → Authorize.net tokenizes → opaqueData callback

Your responseHandler
  → POST opaqueData to your server

Your server
  → createTransactionRequest
  → Authorize.net processes
  → HTTP response (synchronous)
  → Webhook fires async (authoritative)
```

Use the synchronous API response for immediate checkout feedback. Use the webhook for durable order fulfillment and fraud handling.

## What Webhooks Add for AcceptUI

AcceptUI replaces the SIM redirect pattern with an in-page modal — but without webhooks, your order fulfillment still depends on the synchronous response your server receives. Webhooks add:

- **Fraud hold notifications**: `fraud.held` events never appear in the synchronous response
- **Retry-safe fulfillment**: if your server fails after charging, the webhook gives you a recovery path
- **Refund and void tracking**: get notified of lifecycle events without polling
- **Audit trail**: a single event log for all transaction outcomes across all channels

## Event Types Relevant to AcceptUI

| Event | When It Fires |
|---|---|
| `net.authorize.payment.authcapture.created` | Auth + capture succeeded |
| `net.authorize.payment.authorization.created` | Authorization only |
| `net.authorize.payment.capture.created` | Prior auth captured |
| `net.authorize.payment.void.created` | Transaction voided |
| `net.authorize.payment.refund.created` | Refund issued |
| `net.authorize.payment.fraud.held` | Transaction held for fraud review |
| `net.authorize.payment.fraud.approved` | Held transaction approved |
| `net.authorize.payment.fraud.declined` | Held transaction declined |

## Registering Your Endpoint

### Merchant Interface

Account → Settings → Webhooks → Add Endpoint. Select your event types and enter an HTTPS URL.

### REST API (required for VAP/partner installs)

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

Every webhook is signed with HMAC-SHA512 using your **Signature Key**. The header is `X-ANET-Signature: sha512=<HEX>`.

Get your Signature Key: Merchant Interface → Account → Settings → API Credentials & Keys → New Signature Key.

```javascript
const crypto = require('crypto');

// IMPORTANT: parse raw body bytes, not a pre-parsed JSON object
app.post('/webhooks/anet', express.raw({ type: 'application/json' }), (req, res) => {
  const sigHeader = req.headers['x-anet-signature'];
  if (!sigHeader) return res.status(401).send('Missing signature');

  const [, receivedHex] = sigHeader.split('=');
  const computedHex = crypto
    .createHmac('sha512', process.env.ANET_SIGNATURE_KEY)
    .update(req.body) // raw Buffer
    .digest('hex')
    .toUpperCase();

  if (!crypto.timingSafeEqual(Buffer.from(computedHex), Buffer.from(receivedHex.toUpperCase()))) {
    return res.status(401).send('Invalid signature');
  }

  const event = JSON.parse(req.body);
  processEvent(event).catch(console.error);
  res.status(200).send('OK'); // acknowledge immediately
});
```

## Correlating Webhooks to Orders

Set an `invoiceNumber` when you call `createTransactionRequest`. The webhook payload echoes it back:

```json
{
  "createTransactionRequest": {
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "29.99",
      "order": {
        "invoiceNumber": "CART-8891"
      },
      "payment": {
        "opaqueData": {
          "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
          "dataValue": "{{dataValue from AcceptUI callback}}"
        }
      }
    }
  }
}
```

Match `payload.invoiceNumber` in the webhook to your pending order.

## Idempotency

Webhooks may arrive more than once. Guard with the `notificationId`:

```javascript
async function processEvent(event) {
  const { notificationId, eventType, payload } = event;

  // Idempotency guard
  const exists = await db.webhookLog.exists({ notificationId });
  if (exists) return;
  await db.webhookLog.insert({ notificationId, createdAt: new Date() });

  switch (eventType) {
    case 'net.authorize.payment.authcapture.created':
      if (payload.responseCode === 1) {
        await orders.fulfill(payload.invoiceNumber, payload.transId);
      }
      break;
    case 'net.authorize.payment.fraud.held':
      await orders.markFraudHeld(payload.invoiceNumber);
      break;
    case 'net.authorize.payment.refund.created':
      await orders.processRefund(payload.transId);
      break;
  }
}
```

## SIM Silent Post → Webhook Migration

SIM integrations used Silent Post as a background notification. Here's the mapping:

| SIM Silent Post | Authorize.net Webhook |
|---|---|
| `x_silent_post_url` form POST | HTTPS endpoint registered via Merchant Interface or REST API |
| URL-encoded form body | Signed JSON payload |
| No authentication — anyone could POST | HMAC-SHA512 signature validates the source |
| One attempt, no retry | Retries with exponential backoff over ~24 hours |
| Configured only in Merchant Interface | Configurable via Merchant Interface or REST API |
| Per-transaction only | Covers full lifecycle: auth, capture, void, refund, fraud events |

## Testing in Sandbox

Every sandbox transaction fires real webhook events. Use [ngrok](https://ngrok.com) to expose a local port, or [webhook.site](https://webhook.site) to inspect raw payloads. You can also replay recent events from the Merchant Interface → Webhooks.

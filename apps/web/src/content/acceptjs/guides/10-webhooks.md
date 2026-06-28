---
type: "technical"
---

# Webhooks – Server-Side Transaction Confirmation

Webhooks provide authoritative, server-to-server notification of every transaction event for AcceptJS integrations. They replace the fragile Silent Post pattern used in legacy AIM and SIM implementations with a signed, retrying JSON notification that your server can trust.

## Where Webhooks Fit in an AcceptJS Integration

AcceptJS handles client-side tokenization — it converts card data to a one-time nonce (`opaqueData`) in the browser. Your server uses that nonce to call `createTransactionRequest`. The transaction result fires a webhook.

```
Browser (AcceptJS)
  → tokenize card → opaqueData
  → POST nonce to your server

Your server
  → createTransactionRequest (with opaqueData)
  → Authorize.net processes
  → HTTP response back to your server (synchronous result)
  → Webhook fires async (authoritative confirmation)
```

The synchronous `createTransactionRequest` response gives you an immediate result — but webhooks are the durable, auditable record. Use both.

## Why Not Just Use the API Response?

The synchronous response is sufficient for most flows. Webhooks add value when:

- Your server crashes or times out after charging but before saving the result
- You want a single audit log of all transaction events across all channels
- You're handling fraud holds — `fraud.held` events don't come through the API response
- You want refund, void, and capture confirmations without polling

## Event Types Relevant to AcceptJS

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

Account → Settings → Webhooks → Add Endpoint. Enter your HTTPS URL and select event types.

### REST API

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

Use `https://apitest.authorize.net/rest/v1/` in sandbox.

## Validating Webhook Signatures

Authorize.net signs every webhook with HMAC-SHA512 using your **Signature Key** (distinct from your Transaction Key). The signature arrives in the `X-ANET-Signature` header as `sha512=<HEX>`.

Get your Signature Key: Merchant Interface → Account → Settings → API Credentials & Keys → New Signature Key.

```javascript
const crypto = require('crypto');

// Use express.raw() so you get the exact bytes Authorize.net sent
app.post('/webhooks/anet', express.raw({ type: 'application/json' }), (req, res) => {
  const sigHeader = req.headers['x-anet-signature'];
  if (!sigHeader) return res.status(401).send('Missing signature');

  const [, receivedHash] = sigHeader.split('=');
  const computed = crypto
    .createHmac('sha512', process.env.ANET_SIGNATURE_KEY)
    .update(req.body)
    .digest('hex')
    .toUpperCase();

  if (!crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(receivedHash.toUpperCase()))) {
    return res.status(401).send('Invalid signature');
  }

  const event = JSON.parse(req.body);
  handleEvent(event);
  res.status(200).send('OK'); // respond 200 before async processing
});
```

## Correlating Webhooks to Orders

Set `invoiceNumber` in your `createTransactionRequest`:

```json
{
  "createTransactionRequest": {
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "49.99",
      "order": {
        "invoiceNumber": "ORD-1001"
      },
      "payment": {
        "opaqueData": {
          "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
          "dataValue": "{{opaqueDataValue}}"
        }
      }
    }
  }
}
```

The webhook `payload.invoiceNumber` will match — use it to look up your pending order.

## Idempotency

Webhooks can be delivered more than once. Check `notificationId` before acting:

```javascript
async function handleEvent(event) {
  const { notificationId, eventType, payload } = event;

  if (await db.webhookLog.exists(notificationId)) return; // already handled
  await db.webhookLog.insert(notificationId);

  if (eventType === 'net.authorize.payment.authcapture.created' && payload.responseCode === 1) {
    await orders.fulfill(payload.invoiceNumber, { transId: payload.transId, authCode: payload.authCode });
  }

  if (eventType === 'net.authorize.payment.fraud.held') {
    await orders.markFraudHeld(payload.invoiceNumber, payload.transId);
    await alerts.notifyOpsTeam(payload);
  }
}
```

## Silent Post → Webhook Migration

Legacy AIM and SIM integrations used Silent Post — a background form POST from Authorize.net to a URL you configured in the Merchant Interface. Here's how it maps:

| Silent Post | Webhook |
|---|---|
| Form-encoded POST (key=value) | JSON POST |
| No signature — anyone could POST | HMAC-SHA512 `X-ANET-Signature` |
| Single delivery, no retry | Automatic retry with backoff |
| Configured only via Merchant Interface | Configurable via Merchant Interface or REST API |
| Fields: `x_trans_id`, `x_response_code` | `payload.transId`, `payload.responseCode` |

## Testing

In sandbox, every real sandbox transaction fires webhooks. Use [ngrok](https://ngrok.com) to expose a local endpoint during development, or use [webhook.site](https://webhook.site) to inspect raw payloads. You can also replay recent webhook events from the Merchant Interface.

# Accept Customer – Webhook Notification Handler

Accept Customer fires profile-specific webhooks when customers add, update, or delete payment methods and shipping addresses. Separately, when a saved profile is charged, Authorize.net fires a payment webhook (`net.authorize.payment.authcapture.created`).

## Profile Webhook Events

| Event | When it fires |
|---|---|
| `net.authorize.customer.created` | New customer profile created |
| `net.authorize.customer.paymentProfile.created` | Customer adds a payment method |
| `net.authorize.customer.paymentProfile.updated` | Customer updates a payment method |
| `net.authorize.customer.paymentProfile.deleted` | Customer removes a payment method |
| `net.authorize.customer.shippingAddress.created` | Customer adds a shipping address |
| `net.authorize.customer.shippingAddress.updated` | Customer updates a shipping address |
| `net.authorize.customer.deleted` | Customer profile deleted |

## Register a Webhook Subscription

```bash
curl -X POST https://apitest.authorize.net/rest/v1/eventtypes/subscriptions \
  -H "Content-Type: application/json" \
  -u "YOUR_API_LOGIN_ID:YOUR_TRANSACTION_KEY" \
  -d '{
    "url": "https://yourdomain.com/webhooks/authorizenet",
    "eventTypes": [
      "net.authorize.customer.paymentProfile.created",
      "net.authorize.customer.paymentProfile.updated",
      "net.authorize.customer.paymentProfile.deleted",
      "net.authorize.customer.shippingAddress.created",
      "net.authorize.customer.shippingAddress.updated"
    ],
    "status": "active"
  }'
```

Use `api.authorize.net` for production.

## Webhook Payload Example

```json
{
  "notificationId": "b123-abc-...",
  "eventType": "net.authorize.customer.paymentProfile.created",
  "eventDate": "2025-01-15T12:00:00Z",
  "webhookId": "wh_123...",
  "payload": {
    "customerProfileId": "1234567890",
    "customerPaymentProfileId": "9876543210",
    "entityName": "customerPaymentProfile",
    "id": "9876543210"
  }
}
```

## Node.js / Express Handler

```javascript
const express = require('express');
const crypto = require('crypto');
const app = express();

// Must use raw body for signature verification
app.use('/webhooks/authorizenet', express.raw({ type: 'application/json' }));

const SIGNATURE_KEY = process.env.ANET_SIGNATURE_KEY; // From: Account → Security Settings → General Security Settings
const processedEvents = new Set(); // In production, use a persistent store (DB, Redis)

function verifySignature(rawBody, signatureHeader) {
  if (!signatureHeader) return false;
  const received = signatureHeader.replace(/^sha512=/i, '').toLowerCase();
  const expected = crypto
    .createHmac('sha512', SIGNATURE_KEY)
    .update(rawBody)
    .digest('hex');
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(received, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

app.post('/webhooks/authorizenet', (req, res) => {
  // 1. Verify signature
  if (!verifySignature(req.body, req.headers['x-anet-signature'])) {
    console.error('Webhook signature verification failed');
    return res.sendStatus(401);
  }

  // 2. Respond immediately (Authorize.net expects 200 within 5 seconds)
  res.sendStatus(200);

  // 3. Process asynchronously
  setImmediate(async () => {
    const event = JSON.parse(req.body);
    const { notificationId, eventType, payload } = event;

    // 4. Deduplicate
    if (processedEvents.has(notificationId)) return;
    processedEvents.add(notificationId);

    try {
      switch (eventType) {
        case 'net.authorize.customer.paymentProfile.created':
          await db.savePaymentProfile({
            customerProfileId: payload.customerProfileId,
            customerPaymentProfileId: payload.customerPaymentProfileId,
          });
          console.log(`Payment profile added: ${payload.customerPaymentProfileId}`);
          break;

        case 'net.authorize.customer.paymentProfile.updated':
          await db.updatePaymentProfile({
            customerPaymentProfileId: payload.customerPaymentProfileId,
          });
          console.log(`Payment profile updated: ${payload.customerPaymentProfileId}`);
          break;

        case 'net.authorize.customer.paymentProfile.deleted':
          // Critical: remove stale profile IDs to prevent E00040 errors on charge
          await db.invalidatePaymentProfile(payload.customerPaymentProfileId);
          console.log(`Payment profile deleted: ${payload.customerPaymentProfileId}`);
          break;

        case 'net.authorize.customer.shippingAddress.created':
        case 'net.authorize.customer.shippingAddress.updated':
          await db.syncShippingAddress({
            customerProfileId: payload.customerProfileId,
            shippingAddressId: payload.id,
          });
          break;

        default:
          console.log(`Unhandled profile event: ${eventType}`);
      }
    } catch (err) {
      console.error('Profile event processing error:', err);
    }
  });
});
```

## PHP Handler

```php
<?php
$signatureKey = getenv('ANET_SIGNATURE_KEY');
$rawBody = file_get_contents('php://input');
$signatureHeader = $_SERVER['HTTP_X_ANET_SIGNATURE'] ?? '';

// Verify signature
$received = strtolower(str_ireplace('sha512=', '', $signatureHeader));
$expected = strtolower(hash_hmac('sha512', $rawBody, $signatureKey));

if (!hash_equals($expected, $received)) {
    http_response_code(401);
    exit;
}

http_response_code(200);

$event = json_decode($rawBody, true);
$eventType = $event['eventType'];
$payload = $event['payload'];

// Deduplication
$notificationId = $event['notificationId'];
if (isAlreadyProcessed($notificationId)) {
    exit;
}
markAsProcessed($notificationId);

switch ($eventType) {
    case 'net.authorize.customer.paymentProfile.created':
        savePaymentProfile($payload['customerProfileId'], $payload['customerPaymentProfileId']);
        break;
    case 'net.authorize.customer.paymentProfile.deleted':
        invalidatePaymentProfile($payload['customerPaymentProfileId']);
        break;
    case 'net.authorize.customer.paymentProfile.updated':
        updatePaymentProfile($payload['customerPaymentProfileId']);
        break;
}
```

## Important Notes

- **Signature Key, not Transaction Key** — the webhook uses a separate credential found in Account → Security Settings → General Security Settings
- **Handle `paymentProfile.deleted`** — failing to do so leaves stale `customerPaymentProfileId` values in your DB; attempting to charge them returns E00040
- **Idempotency required** — Authorize.net retries up to 5 times on non-200; always check `notificationId` before processing
- **Raw body for hashing** — parse JSON only after HMAC verification; hashing the parsed/re-serialized body breaks the signature check

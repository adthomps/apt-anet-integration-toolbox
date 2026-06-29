# Webhook Notification — AcceptUI

AcceptUI tokenizes the card inside a hosted modal and returns an `opaqueData` nonce via the `responseHandler` callback. Your server uses that nonce to call `createTransactionRequest`. The webhook fires after authorization — it's the authoritative, server-side confirmation to use for fulfillment.

## The Full Event Feedback Loop

```
Browser (AcceptUI modal)
  → customer enters card
  → Authorize.net tokenizes → opaqueData via responseHandler

Your responseHandler
  → POST opaqueData to your server

Your server
  → createTransactionRequest(opaqueData)
  → synchronous response → update checkout UI

Authorize.net
  → fires webhook async
  → use for order fulfillment, audit, retry
```

## Register a Webhook Subscription

```bash
curl -X POST https://apitest.authorize.net/rest/v1/webhooks \
  -H "Authorization: Basic $(echo -n 'YOUR_API_LOGIN_ID:YOUR_TRANSACTION_KEY' | base64)" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "AcceptUI Payment Events",
    "url": "https://yourserver.com/webhooks/anet",
    "eventTypes": [
      "net.authorize.payment.authcapture.created",
      "net.authorize.payment.authorization.created",
      "net.authorize.payment.void.created",
      "net.authorize.payment.refund.created"
    ],
    "status": "active"
  }'
```

## Webhook Payload

```json
{
  "notificationId": "ntf_abc123",
  "eventType": "net.authorize.payment.authcapture.created",
  "eventDate": "2024-03-28T14:32:01.000Z",
  "webhookId": "wh_abc123",
  "payload": {
    "responseCode": 1,
    "authCode": "ABC123",
    "avsResponse": "Y",
    "authAmount": 29.95,
    "entityName": "transaction",
    "id": "60123456789"
  }
}
```

## Express Handler (Node.js)

```js
const crypto  = require('crypto');
const express = require('express');

function verifySignature(rawBody, signature, signatureKey) {
  const hash     = crypto.createHmac('sha512', signatureKey).update(rawBody).digest('hex');
  const expected = 'sha512=' + hash;
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch { return false; }
}

app.post('/webhooks/anet', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['x-anet-signature'];

  if (!verifySignature(req.body, sig, process.env.ANET_SIGNATURE_KEY)) {
    return res.status(401).send('Invalid signature');
  }

  const event   = JSON.parse(req.body);
  const transId = event.payload?.id;
  if (!transId) return res.sendStatus(200);

  // Idempotency check
  const seen = await db.webhookLog.findOne({ transId });
  if (seen) return res.sendStatus(200);
  await db.webhookLog.create({ transId, eventType: event.eventType });

  switch (event.eventType) {
    case 'net.authorize.payment.authcapture.created':
      await fulfillOrder(transId);
      break;
    case 'net.authorize.payment.void.created':
      await voidOrder(transId);
      break;
    case 'net.authorize.payment.refund.created':
      await processRefund(transId);
      break;
  }

  res.sendStatus(200); // Must respond within 5 seconds
});
```

## PHP Handler

```php
<?php
function verifySignature(string $body, string $sig, string $key): bool {
    $expected = 'sha512=' . hash_hmac('sha512', $body, $key);
    return hash_equals(strtolower($expected), strtolower($sig));
}

$body = file_get_contents('php://input');
$sig  = $_SERVER['HTTP_X_ANET_SIGNATURE'] ?? '';

if (!verifySignature($body, $sig, getenv('ANET_SIGNATURE_KEY'))) {
    http_response_code(401); exit;
}

$event   = json_decode($body, true);
$transId = $event['payload']['id'] ?? null;

if ($transId) {
    $exists = $pdo->prepare('SELECT 1 FROM webhook_log WHERE trans_id = ?');
    $exists->execute([$transId]);
    if (!$exists->fetch()) {
        $pdo->prepare('INSERT INTO webhook_log (trans_id, event_type) VALUES (?, ?)')
            ->execute([$transId, $event['eventType']]);

        if ($event['eventType'] === 'net.authorize.payment.authcapture.created') {
            fulfillOrder($transId);
        }
    }
}
http_response_code(200);
```

## Event Types Reference

| Event | Action |
|---|---|
| `net.authorize.payment.authcapture.created` | Auth + capture — fulfill order |
| `net.authorize.payment.authorization.created` | Auth only — hold placed |
| `net.authorize.payment.capture.created` | Prior auth captured |
| `net.authorize.payment.void.created` | Transaction voided |
| `net.authorize.payment.refund.created` | Refund issued |

## Signature Key Location

`X-ANET-Signature` is signed with your **Signature Key** — not the Transaction Key.

**Merchant Interface → Account → API Credentials & Keys → Signature Key**

# Webhook Notification — Accept Hosted

Webhooks deliver authoritative server-to-server notification when an Accept Hosted payment is authorized. Use them alongside the `iFrameCommunicator` response for the complete event feedback loop:

| Signal | When | Use For |
|---|---|---|
| `iFrameCommunicator` `transactResponse` | Synchronous, in-browser | Showing customer success/failure |
| `communicator_url` continue redirect | Synchronous, after payment | Closing iFrame, navigation |
| **Webhook** | Async, after authorization | Order fulfillment, audit, idempotency |

Never rely solely on the browser-side signal for order fulfillment — if the customer closes the window, that signal is lost. The webhook always fires.

## Register a Webhook Subscription

```bash
# Sandbox
curl -X POST https://apitest.authorize.net/rest/v1/webhooks \
  -H "Authorization: Basic $(echo -n 'YOUR_API_LOGIN_ID:YOUR_TRANSACTION_KEY' | base64)" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Accept Hosted Payment Events",
    "url": "https://yourserver.com/webhooks/anet",
    "eventTypes": [
      "net.authorize.payment.authcapture.created",
      "net.authorize.payment.capture.created",
      "net.authorize.payment.void.created",
      "net.authorize.payment.refund.created"
    ],
    "status": "active"
  }'
```

## Webhook Payload (auth + capture)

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
    "authAmount": 49.95,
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

  // Idempotency — skip if already processed
  const seen = await db.webhookLog.findOne({ transId });
  if (seen) return res.sendStatus(200);
  await db.webhookLog.create({ transId, processedAt: new Date() });

  switch (event.eventType) {
    case 'net.authorize.payment.authcapture.created':
      await fulfillOrder(transId);
      break;
    case 'net.authorize.payment.void.created':
      await cancelOrder(transId);
      break;
    case 'net.authorize.payment.refund.created':
      await processRefund(transId);
      break;
  }

  res.sendStatus(200); // Respond within 5s or Authorize.net retries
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
    // Idempotency check
    $stmt = $pdo->prepare('SELECT id FROM webhook_log WHERE trans_id = ?');
    $stmt->execute([$transId]);
    if (!$stmt->fetch()) {
        $pdo->prepare('INSERT INTO webhook_log (trans_id) VALUES (?)')->execute([$transId]);
        fulfillOrder($transId, $event['eventType']);
    }
}

http_response_code(200);
```

## Event Types Reference

| Event | Meaning |
|---|---|
| `net.authorize.payment.authcapture.created` | Auth + capture — money captured, fulfill order |
| `net.authorize.payment.authorization.created` | Auth only — hold placed, not yet captured |
| `net.authorize.payment.capture.created` | Prior auth captured |
| `net.authorize.payment.void.created` | Transaction voided |
| `net.authorize.payment.refund.created` | Refund issued |
| `net.authorize.payment.priorAuthCapture.created` | Prior auth captured |

## Verify Signature Key Source

The `X-ANET-Signature` is signed with your **Signature Key**, not your Transaction Key. Find it in:
**Merchant Interface → Account → API Credentials & Keys → Signature Key**

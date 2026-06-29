# Webhook Notification — AcceptJS

AcceptJS handles client-side tokenization — it returns an `opaqueData` nonce to your server, which then calls `createTransactionRequest`. The webhook fires after that API call succeeds, giving you an authoritative, async server-to-server confirmation.

## The Full Event Feedback Loop

```
Browser (AcceptJS)
  → dispatchData() → opaqueData nonce

Your server
  → createTransactionRequest(opaqueData)
  → synchronous API response (immediate result)
  → use this for checkout UI feedback

Authorize.net
  → fires webhook async (authoritative confirmation)
  → use this for order fulfillment, audit, retry logic
```

Use the synchronous API response to show the customer a success or failure page. Use the webhook to trigger fulfillment — it's the durable, signed record.

## Register a Webhook Subscription

```bash
curl -X POST https://apitest.authorize.net/rest/v1/webhooks \
  -H "Authorization: Basic $(echo -n 'YOUR_API_LOGIN_ID:YOUR_TRANSACTION_KEY' | base64)" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "AcceptJS Payment Events",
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

  // Idempotency — the same event may be delivered more than once
  const seen = await db.webhookLog.findOne({ transId });
  if (seen) return res.sendStatus(200);
  await db.webhookLog.create({ transId, eventType: event.eventType, processedAt: new Date() });

  if (event.eventType === 'net.authorize.payment.authcapture.created') {
    // Retrieve full transaction details
    const detail = await getTransactionDetails(transId);
    const order  = detail.transaction?.order;

    await db.orders.update(
      { id: order?.invoiceNumber },
      { status: 'paid', transId, paidAt: new Date() }
    );
    await sendConfirmationEmail(detail.transaction?.customer?.email, transId);
  }

  res.sendStatus(200);
});

async function getTransactionDetails(transId) {
  const resp = await fetch('https://apitest.authorize.net/xml/v1/request.api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      getTransactionDetailsRequest: {
        merchantAuthentication: {
          name:           process.env.ANET_API_LOGIN,
          transactionKey: process.env.ANET_TRANSACTION_KEY,
        },
        transId,
      },
    }),
  });
  return resp.json();
}
```

## Python / Django Handler

```python
import hmac, hashlib
from django.http import HttpResponse, HttpResponseForbidden
from django.views.decorators.csrf import csrf_exempt
import json

@csrf_exempt
def webhook(request):
    if request.method != 'POST':
        return HttpResponse(status=405)

    sig = request.headers.get('X-ANET-Signature', '')
    key = settings.ANET_SIGNATURE_KEY

    body    = request.body
    digest  = 'sha512=' + hmac.new(key.encode(), body, hashlib.sha512).hexdigest()
    if not hmac.compare_digest(digest.lower(), sig.lower()):
        return HttpResponseForbidden('Invalid signature')

    event   = json.loads(body)
    trans_id = event.get('payload', {}).get('id')

    if trans_id and not WebhookLog.objects.filter(trans_id=trans_id).exists():
        WebhookLog.objects.create(trans_id=trans_id, event_type=event['eventType'])
        if event['eventType'] == 'net.authorize.payment.authcapture.created':
            fulfill_order.delay(trans_id)  # Celery task

    return HttpResponse(status=200)
```

## Signature Key Location

`X-ANET-Signature` is signed with the **Signature Key** — not the Transaction Key.

**Merchant Interface → Account → API Credentials & Keys → Signature Key**

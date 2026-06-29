# Handle Invoice Payment via Webhook

When a customer pays an invoice, Authorize.net fires a webhook to your registered URL. Your handler should verify the signature, extract the transaction ID, and retrieve payment details.

## Webhook Payload (Invoice Payment)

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
    "authAmount": 379.75,
    "entityName": "transaction",
    "id": "60123456789"
  }
}
```

## Express Webhook Handler (Node.js)

```js
const crypto  = require('crypto');
const express = require('express');
const app     = express();

function verifySignature(rawBody, signature, signatureKey) {
  const hash     = crypto.createHmac('sha512', signatureKey).update(rawBody).digest('hex');
  const expected = 'sha512=' + hash;
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch { return false; }
}

app.post(
  '/webhooks/anet',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const sig = req.headers['x-anet-signature'];
    if (!verifySignature(req.body, sig, process.env.ANET_SIGNATURE_KEY)) {
      return res.status(401).send('Invalid signature');
    }

    const event = JSON.parse(req.body);

    if (event.eventType === 'net.authorize.payment.authcapture.created') {
      const transId = event.payload.id;

      // Fetch full transaction details
      const details = await getTransactionDetails(transId);
      const invoiceNum = details.transaction.order?.invoiceNumber;

      // Fulfill the order
      await db.invoices.update(
        { invoiceNumber: invoiceNum },
        { status: 'paid', transId, paidAt: new Date() }
      );

      console.log(`Invoice ${invoiceNum} paid — transId: ${transId}`);
    }

    res.sendStatus(200); // Must respond 200 within 5 seconds
  }
);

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

## PHP Webhook Handler

```php
<?php
// webhook.php

function verifySignature(string $rawBody, string $signature, string $signatureKey): bool {
    $hash     = 'sha512=' . strtolower(hash_hmac('sha512', $rawBody, $signatureKey));
    return hash_equals($hash, strtolower($signature));
}

$rawBody  = file_get_contents('php://input');
$sig      = $_SERVER['HTTP_X_ANET_SIGNATURE'] ?? '';
$sigKey   = getenv('ANET_SIGNATURE_KEY');

if (!verifySignature($rawBody, $sig, $sigKey)) {
    http_response_code(401);
    exit('Invalid signature');
}

$event = json_decode($rawBody, true);

if ($event['eventType'] === 'net.authorize.payment.authcapture.created') {
    $transId = $event['payload']['id'];

    // Get full transaction details
    $response = getTransactionDetails($transId);
    $invoiceNum = $response['transaction']['order']['invoiceNumber'] ?? null;

    // Update your database
    updateInvoiceStatus($invoiceNum, 'paid', $transId);
}

http_response_code(200);

function getTransactionDetails(string $transId): array {
    $payload = json_encode([
        'getTransactionDetailsRequest' => [
            'merchantAuthentication' => [
                'name'           => getenv('ANET_API_LOGIN'),
                'transactionKey' => getenv('ANET_TRANSACTION_KEY'),
            ],
            'transId' => $transId,
        ],
    ]);
    $ch = curl_init('https://apitest.authorize.net/xml/v1/request.api');
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => $payload,
        CURLOPT_HTTPHEADER     => ['Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true,
    ]);
    return json_decode(curl_exec($ch), true);
}
```

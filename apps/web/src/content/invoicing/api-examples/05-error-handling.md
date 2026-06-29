# Invoicing Error Handling

## Webhook Error Handling

Your webhook handler must respond with HTTP 200 within 5 seconds, or Authorize.net will retry. Keep the handler fast — offload heavy work to a queue.

### Idempotent Handler (prevent double-processing on retries)

```js
app.post('/webhooks/anet', express.raw({ type: 'application/json' }), async (req, res) => {
  // 1. Verify signature
  if (!verifySignature(req.body, req.headers['x-anet-signature'], process.env.ANET_SIGNATURE_KEY)) {
    return res.status(401).send('Invalid signature');
  }

  const event   = JSON.parse(req.body);
  const transId = event.payload?.id;

  if (!transId) return res.sendStatus(200); // Ignore events without a transId

  // 2. Idempotency check — skip if already processed
  const existing = await db.processedWebhooks.findOne({ transId });
  if (existing) return res.sendStatus(200);

  // 3. Record as processed (before slow work, in case the handler crashes)
  await db.processedWebhooks.create({ transId, processedAt: new Date() });

  // 4. Enqueue slow work (email, inventory, order fulfillment)
  await queue.enqueue('fulfill-invoice-payment', { transId, event });

  res.sendStatus(200);
});
```

## Reporting API Error Responses

### Authentication Error

```json
{
  "messages": {
    "resultCode": "Error",
    "message": [{
      "code": "E00007",
      "text": "User authentication failed due to invalid authentication values."
    }]
  }
}
```

**Fix:** Verify API Login ID and Transaction Key are from the correct environment (sandbox vs. production).

### Transaction Not Found

```json
{
  "messages": {
    "resultCode": "Error",
    "message": [{
      "code": "E00011",
      "text": "The record cannot be found."
    }]
  }
}
```

**Fix:** Confirm the `transId` is correct. Retrieve it from the paid invoice's detail page in the Merchant Interface. Allow a few seconds after payment before querying.

## Common Error Codes

| Code | Message | Fix |
|---|---|---|
| `E00007` | Authentication failed | Check API Login ID and Transaction Key |
| `E00011` | Record not found | Verify transId; allow time for transaction to be indexed |
| `E00001` | Request processing error | Retry after a short delay |
| `E00003` | Invalid element | Malformed request body — check JSON structure |
| `E00040` | Invalid value | A field has an unexpected value |

## Handling Invoice Payment Failures

When a customer's payment is declined on the hosted form, Authorize.net handles the error display. Your server receives no notification. The invoice remains in **Sent** status.

If you need to track failed payment attempts, check the **Merchant Interface → Search & Reports → Transaction Search** and filter by declined transactions — declined invoice payments appear with `transactionStatus: "declined"`.

```bash
# Check for declined transactions (polling approach, not real-time)
curl -X POST https://apitest.authorize.net/xml/v1/request.api \
  -H "Content-Type: application/json" \
  -d '{
    "getUnsettledTransactionListRequest": {
      "merchantAuthentication": {
        "name": "YOUR_API_LOGIN_ID",
        "transactionKey": "YOUR_TRANSACTION_KEY"
      },
      "status": "declined"
    }
  }'
```

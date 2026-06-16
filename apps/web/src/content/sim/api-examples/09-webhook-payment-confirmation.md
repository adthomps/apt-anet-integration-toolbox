
# API Example – SIM: Webhook Payment Confirmation (Authoritative)

This is the **modern, authoritative confirmation mechanism** for SIM.  
Webhooks replace Silent Post and must be the only trigger for fulfillment.

## When to use

- Always, if SIM is in use
- As the final source of truth for payment success/failure

## Common mistakes

- Not validating authenticity
- Not deduplicating retries (`notificationId`)
- Fulfilling twice
- Doing heavy work synchronously before returning 2xx

## What this does

Shows a typical webhook request shape and the recommended response pattern.

## Tips

- Verify webhook authenticity per your Authorize.net webhook settings.
- Deduplicate by `notificationId`.
- Make fulfillment idempotent: same transaction event should not create duplicate shipments/credits.
- Return 2xx quickly and process asynchronously.


## Request

```http
POST /webhooks/authorize-net HTTP/1.1
Host: merchant.example
Content-Type: application/json

{
  "notificationId": "abc123",
  "eventType": "net.authorize.payment.authcapture.created",
  "eventDate": "2025-01-15T10:30:00Z",
  "payload": {
    "responseCode": 1,
    "transId": "987654321",
    "invoiceNumber": "INV-1001",
    "amount": "49.99",
    "accountType": "Visa",
    "accountNumber": "XXXX1111"
  }
}
```

## Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"status":"received"}
```

## Processing outline

- Validate authenticity (signature/secret)
- Deduplicate on `notificationId`
- Reconcile order by `invoiceNumber` and/or `transId`
- Update order state (paid/failed/held)
- Fulfill once (idempotent)

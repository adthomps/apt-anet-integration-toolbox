# REST API Examples

These examples are intentionally high-level until a production REST integration is implemented in this toolbox.

## Webhook Management Intent

```json
{
  "webhook": {
    "name": "Transaction Events",
    "url": "https://example.com/api/authorize-net/webhook",
    "eventTypes": [
      "net.authorize.payment.authcapture.created"
    ],
    "status": "active"
  }
}
```

## Merchant Lifecycle Intent

```json
{
  "merchant": {
    "operation": "boarding",
    "referenceId": "merchant-ref-123"
  }
}
```


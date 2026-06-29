# Send an Invoice and Register a Webhook

## Send Invoice (Merchant Interface)

Invoices are sent from the Merchant Interface — there is no API to trigger invoice sending. Once you click **Send Now**, Authorize.net emails the customer a unique payment link.

To resend an existing invoice:
1. Go to **Invoicing → Invoice List**
2. Open the invoice
3. Click **Resend**

## Register a Webhook for Invoice Payment Notifications

To receive real-time notification when an invoice is paid, subscribe to the `net.authorize.payment.authcapture.created` event.

### Sandbox

```bash
curl -X POST https://apitest.authorize.net/rest/v1/webhooks \
  -H "Authorization: Basic $(echo -n 'YOUR_API_LOGIN_ID:YOUR_TRANSACTION_KEY' | base64)" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Invoice Payment Notifications",
    "url": "https://yourserver.com/webhooks/anet",
    "eventTypes": [
      "net.authorize.payment.authcapture.created",
      "net.authorize.payment.capture.created"
    ],
    "status": "active"
  }'
```

### Production

```bash
curl -X POST https://api2.authorize.net/rest/v1/webhooks \
  -H "Authorization: Basic $(echo -n 'YOUR_API_LOGIN_ID:YOUR_TRANSACTION_KEY' | base64)" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Invoice Payment Notifications",
    "url": "https://yourserver.com/webhooks/anet",
    "eventTypes": [
      "net.authorize.payment.authcapture.created",
      "net.authorize.payment.capture.created"
    ],
    "status": "active"
  }'
```

### Response

```json
{
  "webhookId": "wh_abc123",
  "name": "Invoice Payment Notifications",
  "url": "https://yourserver.com/webhooks/anet",
  "eventTypes": [
    "net.authorize.payment.authcapture.created",
    "net.authorize.payment.capture.created"
  ],
  "status": "active"
}
```

Save the `webhookId` — you'll need it to update or delete the subscription.

## List Active Webhooks

```bash
curl -X GET https://apitest.authorize.net/rest/v1/webhooks \
  -H "Authorization: Basic $(echo -n 'YOUR_API_LOGIN_ID:YOUR_TRANSACTION_KEY' | base64)"
```

## Delete a Webhook

```bash
curl -X DELETE https://apitest.authorize.net/rest/v1/webhooks/wh_abc123 \
  -H "Authorization: Basic $(echo -n 'YOUR_API_LOGIN_ID:YOUR_TRANSACTION_KEY' | base64)"
```

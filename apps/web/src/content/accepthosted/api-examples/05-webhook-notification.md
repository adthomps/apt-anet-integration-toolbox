
# API Example – Accept Hosted: Webhook Notification

This example demonstrates how to use webhooks with Accept Hosted to receive authoritative transaction notifications, even if the customer closes the browser or the redirect flow does not return transaction details.

## When to use
- When you need to confirm payment status server-side for Accept Hosted transactions
- When using redirect flows (full-page hosted form) that do not return transaction details
- When you want to be notified of all transaction events (approved, declined, held, etc.)

## Common mistakes
- Not registering a webhook endpoint with Authorize.net
- Expecting transaction details in the redirect flow (use webhooks instead)
- Not validating webhook signatures for security
- Not handling all event types (e.g., declined, held, refunded)

## See also
- [transaction response handling example](./transaction-response-handling.md)
- [getHostedPaymentPageRequest API example](./getHostedPaymentPageRequest.json.md)
- Accept Hosted [integration guide](../guides/overview.md)

## What this does
Webhooks notify your server of transaction events (auth, capture, refund, etc.) for Accept Hosted payments. This is the authoritative way to confirm payment status, especially for redirect flows where no transaction details are returned to the browser.

## Tips
- Always validate webhook signatures to ensure authenticity
- Store and reconcile transactions using the `notificationId` and `transId`
- Handle all relevant event types, not just successful payments
- Use webhooks for both sandbox and production environments

## Endpoint
POST [your webhook endpoint URL] (configured in the Authorize.net Merchant Interface)

## Minimal Request
N/A (Authorize.net sends webhook notifications to your endpoint; you do not initiate the request)

## Optional/Advanced Request Additions
- You can register multiple webhook endpoints for different event types
- Use the Authorize.net Merchant Interface to configure which events trigger webhooks

## Response (example)
```json
{
  "notificationId": "abc123-def456",
  "eventType": "net.authorize.payment.authcapture.created",
  "eventDate": "2024-01-15T10:30:00Z",
  "webhookId": "webhook-id-123",
  "payload": {
    "responseCode": 1,
    "authCode": "ABC123",
    "transId": "123456789",
    "invoiceNumber": "INV-001",
    "accountType": "Visa",
    "accountNumber": "XXXX1111"
  }
}
```

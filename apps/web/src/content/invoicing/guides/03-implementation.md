# Invoicing Implementation

## Creating Invoices in the Merchant Interface

All invoice creation happens in the dashboard — **Invoicing → Create Invoice**. There is no API to create invoices programmatically.

### Invoice Fields Reference

| Field | Notes |
|---|---|
| **Customer email** | Required; this is where the payment link goes |
| **Customer name** | Shown on the invoice |
| **Invoice number** | Optional; auto-incremented if left blank |
| **Due date** | Used to trigger overdue status and reminders |
| **Line items** | Description, quantity, unit price; multiple allowed |
| **Discount** | Percentage or flat-amount discount |
| **Tax** | Optional; shown as a separate line |
| **Shipping** | Optional; shown as a separate line |
| **Notes** | Displayed on the invoice to the customer |

## Invoice Statuses

| Status | Meaning |
|---|---|
| **Draft** | Saved but not sent |
| **Sent** | Email delivered; awaiting payment |
| **Viewed** | Customer opened the payment link |
| **Paid** | Payment received and settled |
| **Overdue** | Past due date with no payment |
| **Void** | Cancelled; customer cannot pay |

Sent invoices cannot be deleted — only voided.

## Recurring Invoices

1. Create the invoice as normal
2. Select **Recurring** and choose billing frequency (weekly, monthly, custom) and number of occurrences
3. Authorize.net automatically sends the invoice on each billing date

> **Recurring Invoicing vs. ARB API:** Recurring invoices send an email each cycle requiring the customer to click and pay. The ARB API charges a saved payment profile automatically without customer action. Use ARB if you need hands-off recurring charging.

## Payment Reminders

Configure automatic reminder emails for unpaid invoices:

1. Go to **Account → Settings → Invoice Settings → Payment Reminders**
2. Set reminders relative to the due date (e.g., 3 days before, on the due date, 7 days after)

## Retrieving Payment Data via API

Once an invoice is paid, retrieve the transaction using the Reporting API:

```json
POST https://apitest.authorize.net/xml/v1/request.api
Content-Type: application/json

{
  "getTransactionDetailsRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "transId": "TRANSACTION_ID"
  }
}
```

Find the transaction ID on the paid invoice's detail page in the Merchant Interface, or receive it via webhook.

## Webhook Integration

Subscribe to receive real-time notification when an invoice is paid:

```json
POST https://apitest.authorize.net/rest/v1/webhooks
Authorization: Basic <Base64(API_LOGIN_ID:TRANSACTION_KEY)>
Content-Type: application/json

{
  "name": "Invoice Payment Events",
  "url": "https://yourserver.com/webhooks/anet",
  "eventTypes": [
    "net.authorize.payment.authcapture.created",
    "net.authorize.payment.capture.created"
  ],
  "status": "active"
}
```

The webhook payload includes `transId` — pass it to `getTransactionDetailsRequest` to retrieve full payment details. Always verify the `X-ANET-Signature` header before processing.

## When Invoicing Isn't Enough

Migrate to the XML/JSON API or ARB if you need:
- Programmatic invoice creation (no UI)
- Bulk invoice sending
- Charging saved payment profiles without customer action each cycle
- Custom payment forms or white-labeled checkout

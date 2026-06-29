# Invoicing Project Assistant

Use these prompts to get AI help implementing Authorize.net Invoicing.

---

## Initial Setup

```
I want to use Authorize.net Invoicing to send payment requests to my clients.

My situation:
- Business type: [freelancer / agency / service business / SaaS / other]
- Invoice frequency: [one-time / monthly recurring / variable]
- Do I need my application to know when an invoice is paid? [yes / no]
- My server stack (if yes): [Node.js / PHP / Python / other]

Help me:
1. Find Invoicing in the Merchant Interface (Invoicing → Create Invoice) and create my first invoice
2. Understand the invoice statuses (Draft, Sent, Viewed, Paid, Overdue, Void)
3. Configure payment reminders for overdue invoices
4. If I need payment notifications: set up a webhook subscription for net.authorize.payment.authcapture.created
5. Retrieve the full transaction details after payment using getTransactionDetailsRequest

I'm using sandbox credentials for testing. Sandbox API: apitest.authorize.net
```

---

## Webhook Integration

```
Set up a webhook handler so my application knows when an Authorize.net invoice is paid.

My stack: [Node.js/Express / PHP / Python/Django / other]

Requirements:
1. Register the webhook subscription for net.authorize.payment.authcapture.created
2. Verify the X-ANET-Signature header using HMAC-SHA512 with my Signature Key (not Transaction Key)
3. Extract the transaction ID from the payload (event.payload.id)
4. Call getTransactionDetailsRequest to get the invoice number and payment amount
5. Update my database to mark the invoice as paid
6. Make the handler idempotent — skip re-processing if the same transId arrives twice
7. Respond with HTTP 200 within 5 seconds (offload slow work to a queue if needed)

My Signature Key is in: Merchant Interface → Account → API Credentials & Keys → Signature Key
```

---

## Recurring Invoice Setup

```
Help me set up recurring invoices in Authorize.net.

My use case:
- Item/service: [describe]
- Price: $[amount]
- Frequency: [weekly / monthly / quarterly / annually]
- Duration: [X occurrences / until cancelled]
- Do customers need to pay each cycle manually or charge automatically?

If manual each cycle (standard Invoicing):
1. Walk me through enabling Recurring in the invoice creation UI
2. Explain what the customer experience looks like on each billing date
3. How to cancel a recurring invoice series

If automatic charging without customer action (ARB API):
1. Show me createSubscriptionRequest to set up an ARB subscription
2. Explain how to update or cancel a subscription via the API
3. Compare the two approaches for my use case
```

---

## Invoice + Order System Integration

```
I need to connect Authorize.net Invoicing to my order management system.

My setup:
- I create invoices manually in the Merchant Interface
- I want my system to automatically update order status when an invoice is paid
- My order IDs are in the format: ORD-[number]

Design:
1. Where to store my order ID in the invoice (use the Invoice Number field as ORD-[number])
2. Webhook handler that receives payment notifications and extracts the invoice number
3. Database update to mark the corresponding order as paid
4. Reporting API query to backfill any invoices paid before I set up webhooks
5. Reconciliation script to match Authorize.net settled batches against my order records

Stack: [Node.js / PHP / Python / other]
```

---

## Migration: Invoicing → XML/JSON API

```
I'm outgrowing Authorize.net Invoicing and need to move to the XML/JSON API for programmatic control.

My current setup:
- I create invoices manually in the Merchant Interface
- [N] invoices per month
- [Yes/No] using recurring invoices

What I want instead:
- Trigger payment requests from my application (no manual UI work)
- Attach custom order metadata to each transaction
- Charge saved payment profiles without customer action (for recurring)

Generate a migration plan:
1. What I gain: programmatic invoice creation, custom fields, saved profiles
2. What I lose: the invoice email UI (I'll need to build my own email)
3. createTransactionRequest for one-time charges
4. createCustomerProfileRequest + createCustomerPaymentProfileRequest for saving a card
5. createSubscriptionRequest (ARB) for automatic recurring billing
6. My webhook handler stays the same — payments still fire authcapture.created
```

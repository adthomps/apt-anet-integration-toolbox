# Invoicing Overview

Authorize.net Invoicing lets merchants create and send invoices directly from the Merchant Interface. Customers receive an email with a secure hosted payment link and pay without the merchant ever handling card data.

## What Invoicing Does

- Create one-time or recurring invoices with line items, tax, and due dates
- Send invoices to customers via email from the Merchant Interface
- Customers pay through a secure Authorize.net-hosted payment page — card data never touches your server
- Track invoice status (Draft, Sent, Viewed, Paid, Overdue, Void) in the dashboard
- Automatically send payment reminders for overdue invoices
- Accept credit/debit cards and bank accounts (ACH/eCheck)

**PCI Scope:** SAQ A — Authorize.net hosts the card entry form. You never process card data.

## Invoicing vs. Direct API Charging

Invoicing is primarily a **Merchant Interface feature**, not a programmatic API. There is no dedicated "create invoice" API endpoint — invoices are created through the dashboard. If you need to create invoices or charge customers programmatically, use the XML/JSON `createTransactionRequest` API or the ARB API for recurring billing.

| Approach | How | Best For |
|---|---|---|
| **Invoicing (MI)** | Create invoices in the dashboard, send via email | Service businesses, B2B, manual workflows |
| **Simple Checkout** | Paste a button snippet on your page | Fixed-price items, no-code sites |
| **XML/JSON API** | Server-side API call to charge a card | Programmatic e-commerce, automation |
| **ARB API** | Server-side subscription creation | Programmatic recurring billing |

## Key Concepts

**Invoice:** A payment request sent to a customer via email. Each invoice has a unique hosted payment link.

**Invoice Status:** Tracks the payment lifecycle — Draft → Sent → Viewed → Paid (or Overdue/Void).

**Hosted Payment Page:** The Authorize.net-hosted form where the customer enters card details. Your server is never involved in the card entry.

**Reporting API:** Once an invoice is paid, the underlying transaction can be retrieved via the XML/JSON Reporting API using the transaction ID.

**Webhooks:** Subscribe to `net.authorize.payment.authcapture.created` to receive real-time notification when an invoice is paid.

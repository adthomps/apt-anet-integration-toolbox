# Invoicing Jumpstart Add-On Prompts

---

## Build a Payment Confirmation Page

```
When an Authorize.net invoice is paid, the customer is redirected to Authorize.net's receipt page. Help me create a custom confirmation experience.

Approach: Use a webhook to receive payment notification, then send the customer a branded confirmation email.

Build:
1. Webhook handler that fires on net.authorize.payment.authcapture.created
2. Call getTransactionDetailsRequest to get the invoice number, amount, and masked card
3. Send a branded confirmation email to the customer email from the transaction
4. Email contents: invoice number, amount paid, payment date, last 4 digits of card, your company logo and contact info

Email library: [Nodemailer / SendGrid / Mailgun / PHPMailer / other]
Stack: [Node.js / PHP / Python / other]
```

---

## Add Invoice Tracking to Your Dashboard

```
Build a simple internal dashboard that shows the status of all invoices.

Data source: Authorize.net Reporting API + my local database (synced via webhook)

Dashboard features:
1. Table of invoices with columns: Invoice #, Customer, Amount, Status, Due Date, Paid Date
2. Filter by status (Draft, Sent, Paid, Overdue)
3. Status synced from webhooks (real-time) with a manual "Refresh from API" fallback
4. Overdue invoices highlighted in red (past due date with status ≠ Paid)
5. Click invoice row to see transaction detail from getTransactionDetailsRequest

Framework: [React + Node.js / Next.js / plain HTML + PHP / other]
Database: [PostgreSQL / MySQL / SQLite / MongoDB / other]
```

---

## Automated Overdue Follow-Up

```
I want to automatically follow up with customers who haven't paid their invoices.

Setup:
- I use Authorize.net Invoicing (invoices sent from the Merchant Interface)
- I track invoice status in my own database (updated via webhook)
- Authorize.net's built-in reminders are enabled but I want a custom follow-up sequence

Build a scheduled job that:
1. Queries my database for invoices that are Overdue (status = Sent, due_date < today)
2. Checks how many days overdue each invoice is
3. Sends a follow-up email based on the overdue duration:
   - 1-3 days: friendly reminder with the payment link
   - 4-7 days: firmer follow-up with a resend of the original invoice link
   - 8+ days: escalation email with a note that the account may be suspended
4. Logs the follow-up so we don't send the same email twice per stage
5. Marks the invoice as void in my DB if overdue > 30 days

Stack: [Node.js with node-cron / Python with APScheduler / other]
Email: [SendGrid / Mailgun / SES / other]
```

---

## Reconcile Invoicing with Your Accounting System

```
I need to reconcile Authorize.net invoice payments with my accounting system (QuickBooks / Xero / FreshBooks / spreadsheet).

Build a reconciliation script that:
1. Calls getSettledBatchListRequest for a date range (e.g., last 30 days)
2. For each batch, calls getTransactionListRequest to get all transactions
3. Filters for invoice payments (those with an invoiceNumber in the order field)
4. Exports to CSV: Date, Invoice #, Customer Email, Amount, Auth Code, Card Type, Last 4
5. Optionally calls the QuickBooks / Xero API to create a matching payment record

Date range: [last 7 days / last 30 days / custom]
Output format: [CSV / JSON / direct accounting API import]
Stack: [Node.js / Python / PHP]
Accounting system: [QuickBooks Online / Xero / FreshBooks / spreadsheet only]
```

---

## Handle Failed Payments Gracefully

```
When an invoice payment fails (card declined), Authorize.net shows the customer an error on the hosted form. My system gets no notification.

Build a system to track and respond to failed invoice payments:

1. Polling approach (if not using webhooks):
   - Scheduled job that queries getUnsettledTransactionListRequest for declined transactions
   - Match declined transactions to invoices by amount and approximate time
   - Send an internal alert when a specific invoice has a decline event

2. Status page approach:
   - After the customer's payment window passes (e.g., 48 hours), check if the invoice is still Sent
   - If so, flag it as "payment attempt failed" in my system
   - Send the customer a follow-up with the payment link and a note to try a different card

Stack: [Node.js / PHP / Python]
Webhook available: [yes / no]
```

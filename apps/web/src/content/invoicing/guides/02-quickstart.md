# Invoicing Quickstart

Send your first invoice in 4 steps — no code required.

## Prerequisites

- An active Authorize.net merchant account with Invoicing enabled
- Access to [account.authorize.net](https://account.authorize.net) (production) or [sandbox.authorize.net](https://sandbox.authorize.net) (sandbox)

## Step 1: Open Invoicing

1. Log in to the **Merchant Interface**
2. In the left navigation, click **Invoicing** → **Create Invoice**

## Step 2: Fill Out Invoice Details

| Field | Required | Description |
|---|---|---|
| Customer email | Yes | Where the payment link is sent |
| Customer name | Yes | Appears on the invoice |
| Invoice number | No | Auto-generated if left blank |
| Due date | No | Triggers overdue reminders when past |
| Line items | Yes | Description, quantity, unit price |
| Tax / Shipping | No | Optional additional charges |
| Notes | No | Customer-facing message on the invoice |

## Step 3: Send or Save

- **Send Now** — emails the invoice immediately with a unique payment link
- **Save as Draft** — stores without sending; useful for review before sending
- **Preview** — shows the customer-facing invoice before sending

## Step 4: Customer Pays

The customer receives an email with a **Pay Now** button. Clicking opens the Authorize.net-hosted payment page. After paying, both merchant and customer receive confirmation emails. The invoice status in the Merchant Interface updates to **Paid**.

## Sandbox Test

For sandbox testing:
1. Log in to [sandbox.authorize.net](https://sandbox.authorize.net) and create an invoice
2. Send to any email address
3. Open the payment link and use test card `4111111111111111` with any future expiry and CVV `900`
4. Confirm the invoice updates to **Paid** in the dashboard

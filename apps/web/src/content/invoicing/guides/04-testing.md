# Testing Invoicing

## Sandbox Setup

1. Create a sandbox account at [developer.authorize.net](https://developer.authorize.net/hello_world/sandbox/)
2. Log in to the sandbox Merchant Interface at [sandbox.authorize.net](https://sandbox.authorize.net)
3. Navigate to **Invoicing → Create Invoice**
4. Create an invoice and send it to any email address
5. Open the payment link from the email (or copy it from the invoice detail page in the dashboard)

## Test Cards

| Card Number | Type | Result |
|---|---|---|
| `4111111111111111` | Visa | Approved |
| `5424000000000015` | Mastercard | Approved |
| `6011000000000012` | Discover | Approved |
| `370000000000002` | Amex | Approved |
| `4222222222222` | Visa | Declined |

- Expiration: any future date
- CVV: any 3 digits (4 for Amex)
- Billing address: any value passes AVS in sandbox

## Test eCheck (ACH)

| Field | Value |
|---|---|
| Routing number | `121042882` |
| Account number | `1234567890` |
| Account type | Checking |

## What to Verify After a Test Payment

- Invoice status in dashboard updates to **Paid**
- Transaction appears in **Search & Reports → Transaction Search**
- Merchant confirmation email arrives (check your merchant account email)
- Customer confirmation email arrives (check the inbox for the email you used on the invoice)
- If webhooks are configured, the webhook fires with the correct `transId`

## Testing Webhooks Locally

Use ngrok to expose your local server:

```bash
ngrok http 3000
# Webhook URL: https://a1b2-1-2-3-4.ngrok-free.app/webhooks/anet
```

Register the webhook with the sandbox endpoint, then pay a test invoice to trigger it.

## Testing Overdue Reminders

Set the invoice due date to yesterday when creating a test invoice. Authorize.net's reminder system runs on a schedule — give it up to 24 hours to send the overdue reminder in sandbox.

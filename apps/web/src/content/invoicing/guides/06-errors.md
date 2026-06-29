# Invoicing Errors

## Customer-Facing Payment Errors

Errors on the hosted payment page are displayed by Authorize.net to the customer. Common ones:

| Error | Likely Cause | Customer Action |
|---|---|---|
| "This transaction has been declined." | Card declined by issuer | Try a different card or contact bank |
| "The credit card number is invalid." | Typo in card number | Re-enter card number |
| "The credit card has expired." | Past expiry date | Use a different card |
| "The card code is invalid." | Wrong CVV | Re-enter CVV |
| "A duplicate transaction has been submitted." | Same card/amount within 2 minutes | Wait 2 minutes and retry |

## Invoice-Level Errors

### Payment Link Expired or Invalid

Hosted payment links can expire. If the customer reports a broken link:
1. Find the invoice in **Invoicing → Invoice List**
2. Void the current invoice
3. Create and send a new invoice

### Invoice Still Shows "Sent" After Payment

Merchant Interface status can lag by 1-2 minutes. Refresh the page. If it doesn't update:
- Check **Search & Reports → Transaction Search** for a matching transaction
- If the transaction exists but the invoice status hasn't updated, contact Authorize.net support

### Customer Didn't Receive the Invoice Email

Common causes:
- Email landed in spam — ask the customer to check their spam/junk folder
- Email address was entered incorrectly — verify the address on the invoice and resend
- Email delivery delayed — allow up to 15 minutes before resending
- Customer's email server blocked the sender — ask them to whitelist `@authorize.net`

## Webhook Errors

### Webhook Not Firing

1. Confirm the webhook subscription is **active** (check via `GET /rest/v1/webhooks`)
2. Confirm the webhook URL is publicly accessible (not localhost)
3. Check that the event type matches — invoice payments fire `net.authorize.payment.authcapture.created`
4. Check your server logs for incoming POST requests on the webhook URL

### Webhook Signature Verification Failing

- Confirm you're using the **Signature Key** (not the Transaction Key) for verification
- Verify the `X-ANET-Signature` header format: `sha512=HEXDIGEST`
- Use the raw request body for HMAC computation (do not parse JSON first)
- Ensure the Signature Key in your environment matches the one in **Merchant Interface → API Credentials & Keys**

## Reporting API Errors

### "The record cannot be found"

The `transId` doesn't exist in your account or hasn't settled yet. Verify the transaction ID from the invoice detail page in the Merchant Interface.

### Authentication Error

- Double-check API Login ID and Transaction Key
- Ensure you're using the correct endpoint: `apitest.authorize.net` for sandbox, `api2.authorize.net` for production

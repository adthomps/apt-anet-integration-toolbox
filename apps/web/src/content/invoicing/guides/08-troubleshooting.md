# Invoicing Troubleshooting

## Customer Says They Never Received the Invoice Email

1. Verify the email address on the invoice (open the invoice in the Merchant Interface)
2. Ask the customer to check their spam/junk folder and look for email from `@authorize.net`
3. Resend the invoice: open the invoice → **Resend**
4. If the email is still not arriving, the customer's email provider may be blocking Authorize.net's mail server — ask them to whitelist the domain or use an alternative email

## Payment Link Shows "Expired" or "Not Found"

Invoice payment links expire after a period of inactivity or if the invoice was voided. Fix:
1. Void the current invoice if it's still in Sent/Overdue status
2. Create a new invoice with the same details
3. Send the new invoice to the customer

## Invoice Status Stuck on "Sent" After Customer Paid

- Allow 1-2 minutes for the Merchant Interface to update, then refresh
- Check **Search & Reports → Transaction Search** — if the transaction exists, payment succeeded even if the invoice status lags
- If the transaction appears as settled but the invoice never updates, contact Authorize.net support

## Webhook Not Receiving Events

1. Check that your webhook URL is registered and **active**:
   ```bash
   curl -X GET https://apitest.authorize.net/rest/v1/webhooks \
     -H "Authorization: Basic $(echo -n 'LOGIN_ID:TRANSACTION_KEY' | base64)"
   ```
2. Verify the URL is publicly accessible — use ngrok if testing locally
3. Confirm your server responds with HTTP 200 within 5 seconds, or Authorize.net will retry
4. Check for `X-ANET-Signature` validation errors in your server logs — a failed signature check should return 401, not cause a crash

## Webhook Signature Validation Fails

- Confirm you're using the **Signature Key** (not Transaction Key) from **Account → API Credentials & Keys**
- Use the **raw** request body bytes for HMAC computation — don't parse JSON first
- The signature format is `sha512=HEXDIGEST` (lowercase hex)
- Ensure no middleware is transforming the body before your signature check

## Reporting API Returns "Record Not Found"

- The transaction ID doesn't exist in the account you're querying
- Check you're hitting the correct environment (`apitest.` for sandbox, `api2.` for production)
- Allow a few seconds after payment before querying — the transaction may not be indexed yet
- Verify the transaction ID from the paid invoice's detail page in the Merchant Interface

## Recurring Invoice Not Sending on Schedule

- Check the recurring invoice settings in the Merchant Interface for the correct next send date
- The recurring schedule may have been paused — open the invoice and check its status
- If the billing date is correct but the email didn't send, check **Account → Settings → Invoice Settings** for any delivery issues

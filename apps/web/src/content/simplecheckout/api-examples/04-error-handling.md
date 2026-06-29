# Simple Checkout Error Handling

Because Simple Checkout uses a fully hosted payment form, errors are displayed by Authorize.net directly to the customer. You cannot intercept or customize these error messages.

## What You Can Control

### Redirect on Failure

Simple Checkout does not support a separate redirect URL for failures — `x_receipt_link_url` is only used on success. There is no equivalent of DPM's relay response or SIM's error redirect.

When a card is declined, the customer sees Authorize.net's error page and can retry on the hosted form.

### Post-Payment Verification

To detect failures on your backend, poll the Transaction Reporting API after a set time window:

```bash
# Get all transactions in the last hour
curl -X POST https://api2.authorize.net/xml/v1/request.api \
  -H "Content-Type: application/json" \
  -d '{
    "getTransactionListForCustomerRequest": {
      "merchantAuthentication": {
        "name": "YOUR_API_LOGIN_ID",
        "transactionKey": "YOUR_TRANSACTION_KEY"
      },
      "sorting": {
        "orderBy": "id",
        "orderDescending": true
      },
      "paging": {
        "limit": "20",
        "offset": "1"
      }
    }
  }'
```

## Common Errors and Fixes

| Error Message | Cause | Fix |
|---|---|---|
| "The merchant login ID or password is invalid" | Wrong API Login ID in snippet | Regenerate snippet from Merchant Interface |
| Blank page after clicking button | Missing `x_show_form` field | Add `<input type="hidden" name="x_show_form" value="PAYMENT_FORM" />` |
| Customer not redirected after payment | Invalid `x_receipt_link_url` | Use a valid HTTPS URL; test it directly in a browser |
| "This transaction cannot be accepted" | Account config issue | Contact Authorize.net support |
| "A duplicate transaction has been submitted" | Same card/amount within 2 minutes | Wait 2 minutes or use a different test card |
| CSP error in browser console | `form-action` policy blocks the POST | Add `https://secure2.authorize.net` to your CSP `form-action` directive |

## Content Security Policy Fix

If you have a `Content-Security-Policy` header and the form doesn't submit:

```nginx
# nginx
add_header Content-Security-Policy "form-action 'self' https://secure2.authorize.net https://test.authorize.net;";
```

```apache
# Apache (.htaccess)
Header always set Content-Security-Policy "form-action 'self' https://secure2.authorize.net https://test.authorize.net;"
```

## When to Migrate Away from Simple Checkout

Consider migrating to Accept Hosted if you need any of:
- A custom error page or redirect on decline
- Programmatic confirmation (webhook, relay response)
- Dynamic amounts per transaction
- Custom order metadata attached to the transaction
- Cart/multi-item support

See the [Migration to Accept Hosted](#) guide for step-by-step instructions.

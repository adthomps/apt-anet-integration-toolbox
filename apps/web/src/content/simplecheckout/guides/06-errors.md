# Simple Checkout Errors

Because Simple Checkout uses a fully hosted payment form, most errors are displayed to the customer by Authorize.net directly. You have limited control over error presentation.

## Customer-Facing Errors (on Authorize.net's Form)

| Error | Likely Cause |
|---|---|
| "This transaction has been declined." | Card declined by issuer — customer should try a different card |
| "The credit card number is invalid." | Typo in card number — customer should re-enter |
| "The credit card has expired." | Card past expiry date |
| "The card code is invalid." | CVV doesn't match — customer should re-enter |
| "A duplicate transaction has been submitted." | Same card/amount submitted within 2 minutes |
| "The merchant login ID or password is invalid." | API Login ID in the snippet is wrong — check the Merchant Interface |
| "This transaction cannot be accepted." | Account configuration issue — contact Authorize.net support |

## Common Setup Errors

### Button Redirects to a Blank Page

The `x_show_form` field is missing or misspelled. Ensure the snippet contains:
```html
<input type="hidden" name="x_show_form" value="PAYMENT_FORM" />
```

### Customer Not Redirected After Payment

- `x_receipt_link_url` must be a valid HTTPS URL
- The URL must not contain special characters that need encoding
- Some account configurations require the redirect URL to be pre-approved — check **Account → Settings → Payment Form → Simple Checkout → [button] → Receipt Link URL**

### "The merchant login ID or password is invalid"

- The `x_login` value in the snippet doesn't match the account's API Login ID
- You may be using a production snippet on the sandbox endpoint or vice versa
- Regenerate the snippet from the Merchant Interface to get the current value

### Simple Checkout Not Available in Account

Not all Authorize.net accounts have Simple Checkout enabled. Check:
**Account → Settings → Payment Form → Simple Checkout**

If the option isn't there, contact Authorize.net support to enable it.

## No Programmatic Error Callbacks

Simple Checkout does not POST error information back to your server. You cannot programmatically detect a decline from your backend. To query transaction outcomes, use the Reporting API after the fact, or migrate to Accept Hosted which supports relay response and webhooks.

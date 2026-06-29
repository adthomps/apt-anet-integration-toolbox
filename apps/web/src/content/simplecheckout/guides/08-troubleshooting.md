# Simple Checkout Troubleshooting

## Button Click Goes to a Blank Page

**Check:** `x_show_form` field is present and set to `PAYMENT_FORM`

```html
<input type="hidden" name="x_show_form" value="PAYMENT_FORM" />
```

Also verify the form action URL matches the environment:
- Production: `https://secure2.authorize.net/order/simple`
- Sandbox: `https://test.authorize.net/order/simple`

## "The merchant login ID or password is invalid"

- The `x_login` value doesn't match the account's API Login ID
- You may be using a **production snippet** on the **sandbox endpoint**, or vice versa
- Go to the Merchant Interface → regenerate the snippet — it will contain the correct API Login ID

## Payment Succeeds But Customer Is Not Redirected

1. Verify `x_receipt_link_url` is set to a valid **HTTPS** URL
2. Check that the URL doesn't have encoding issues (no unencoded `&` or special characters)
3. Some accounts require the redirect URL to be whitelisted — check the button settings in the Merchant Interface
4. Test by visiting the URL directly in a browser to confirm it loads

## Sandbox Button Works, Production Doesn't

- Confirm you're using production credentials in the production snippet
- Confirm the form action points to `secure2.authorize.net` (not `test.authorize.net`)
- Confirm Simple Checkout is enabled on the production account (it may be enabled in sandbox but not production)

## Browser Content Security Policy (CSP) Blocking the Form

If your site has a `Content-Security-Policy` header, add Authorize.net to `form-action`:

```http
Content-Security-Policy: form-action 'self' https://secure2.authorize.net https://test.authorize.net;
```

Without this, modern browsers may silently block the form POST.

## "A duplicate transaction has been submitted"

The customer (or you, during testing) submitted the same card and amount within 2 minutes. Wait 2 minutes and try again, or use a different test card.

## Customer Receives No Confirmation Email

- The customer's email was not captured (Simple Checkout's form does not require email by default)
- Check **Account → Settings → Email Receipt** in the Merchant Interface to ensure emails are configured
- Confirm the customer's email address is valid if it was captured

## Transaction Not Appearing in Reports

- Check the correct environment — sandbox transactions only appear in the sandbox Merchant Interface
- Allow a few minutes for the transaction to appear
- Verify the transaction wasn't declined (declined transactions still appear under **Unsettled Transactions** with status "Declined")

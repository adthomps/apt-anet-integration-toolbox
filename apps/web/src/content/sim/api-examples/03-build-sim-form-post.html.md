# API Example – SIM: Build the HTML Form POST (transact.dll)

SIM launches a hosted checkout by posting an HTML form to `transact.dll`.
The form contains transaction fields + a server-generated fingerprint.

## When to use
- You need to send a customer to Authorize.net’s hosted SIM checkout
- You are maintaining a legacy SIM integration

## Common mistakes
- Collecting card data on your site (SIM is hosted; don’t do that)
- Generating fingerprint in the browser
- Using wrong endpoint for environment
- Reusing fingerprints across orders (replay risk)
- Expecting SIM to produce an API response (it is a hosted checkout)

## What this does
Creates the minimal form required to start SIM checkout.

## Tips
- Render this form from your server after generating `x_fp_*` fields.
- Consider a “one-click” UX: auto-submit the form after render.
- Treat return flows as **UX-only**. Fulfill only after webhook confirmation.

## Endpoint
- Sandbox: `https://test.authorize.net/gateway/transact.dll`
- Production: `https://secure.authorize.net/gateway/transact.dll`

## Minimal Request (HTML)

```html
<form method="post" action="https://test.authorize.net/gateway/transact.dll">
  <!-- Required -->
  <input type="hidden" name="x_login" value="API_LOGIN_ID" />
  <input type="hidden" name="x_amount" value="49.99" />

  <!-- Strongly recommended for reconciliation -->
  <input type="hidden" name="x_invoice_num" value="INV-1001" />
  <input type="hidden" name="x_description" value="Order INV-1001" />

  <!-- Fingerprint (server-generated) -->
  <input type="hidden" name="x_fp_sequence" value="123456" />
  <input type="hidden" name="x_fp_timestamp" value="1700000000" />
  <input type="hidden" name="x_fp_hash" value="GENERATED_SHA512_FINGERPRINT" />

  <button type="submit">Pay Now</button>
</form>
```

## Optional/Advanced Additions
- Prefill contact fields (email, billing name, etc.)
- Add `x_currency_code` if multi-currency applies
- Configure return/receipt flow (see receipt examples)
- Relay response (legacy) – **UX-only** if used

## Response
N/A. The customer is sent to a hosted payment page where the transaction is processed.
Use webhooks for authoritative confirmation.

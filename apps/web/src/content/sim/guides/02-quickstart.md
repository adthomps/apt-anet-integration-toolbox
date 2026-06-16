
# SIM — Quickstart (Legacy Support Only)

This quickstart guide walks you through the essential steps to maintain or troubleshoot an existing SIM integration. It is not recommended for new projects.

This quickstart is for maintaining existing SIM integrations.

## High-Level Steps
1. Generate fingerprint server-side
2. Render HTML form POST to Authorize.net
3. Redirect customer to hosted payment form
4. Receive webhook event
5. Fulfill order server-side

## Endpoints
- Sandbox: https://test.Authorize.net/gateway/transact.dll
- Production: https://secure.Authorize.net/gateway/transact.dll

## Minimal HTML Form

```html
<form method="post" action="https://test.Authorize.net/gateway/transact.dll">
  <input type="hidden" name="x_login" value="API_LOGIN_ID" />
  <input type="hidden" name="x_amount" value="49.99" />
  <input type="hidden" name="x_invoice_num" value="INV-1001" />

  <input type="hidden" name="x_fp_sequence" value="123456" />
  <input type="hidden" name="x_fp_timestamp" value="1700000000" />
  <input type="hidden" name="x_fp_hash" value="GENERATED_HASH" />

  <button type="submit">Pay Now</button>
</form>


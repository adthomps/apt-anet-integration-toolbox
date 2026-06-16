# DPM Payment Form Example

This example shows a basic HTML payment form for Authorize.Net DPM. The form posts directly to Authorize.Net and includes all required fields.

## How It Works
- The form is hosted on your site but posts payment data directly to Authorize.Net.
- Include the fingerprint, API Login ID, amount, and other required fields.

## Example (HTML)
```html
<form method="POST" action="https://secure.authorize.net/gateway/transact.dll">
  <input type="hidden" name="x_login" value="YOUR_API_LOGIN_ID" />
  <input type="hidden" name="x_fp_hash" value="GENERATED_FINGERPRINT" />
  <input type="hidden" name="x_amount" value="10.00" />
  <input type="hidden" name="x_fp_sequence" value="12345" />
  <input type="hidden" name="x_fp_timestamp" value="TIMESTAMP" />
  <!-- Add other required fields -->
  <input type="text" name="x_card_num" placeholder="Card Number" />
  <input type="text" name="x_exp_date" placeholder="MMYY" />
  <input type="submit" value="Pay Now" />
</form>
```

---

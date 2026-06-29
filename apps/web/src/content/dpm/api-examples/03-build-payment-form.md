# Build the DPM Payment Form

## Minimum Form

```html
<form method="POST" action="https://test.authorize.net/gateway/transact.dll">
  <!-- Hidden: server-generated -->
  <input type="hidden" name="x_login"          value="YOUR_API_LOGIN_ID">
  <input type="hidden" name="x_fp_hash"        value="[fingerprint]">
  <input type="hidden" name="x_fp_sequence"    value="[sequence]">
  <input type="hidden" name="x_fp_timestamp"   value="[unix timestamp]">
  <input type="hidden" name="x_version"        value="3.1">
  <input type="hidden" name="x_amount"         value="49.95">
  <input type="hidden" name="x_relay_response" value="TRUE">
  <input type="hidden" name="x_relay_always"   value="TRUE">
  <input type="hidden" name="x_relay_url"      value="https://yourdomain.com/relay">

  <!-- Customer fills these -->
  <label>Card Number   <input type="text" name="x_card_num"  size="20" autocomplete="cc-number"></label>
  <label>Expiry (MMYY) <input type="text" name="x_exp_date"  size="4"  autocomplete="cc-exp"></label>
  <label>CVV           <input type="text" name="x_card_code" size="4"  autocomplete="cc-csc"></label>

  <button type="submit">Pay Now</button>
</form>
```

## Full Form with Billing, AVS, and eCheck Toggle

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Checkout</title>
</head>
<body>
<form id="paymentForm" method="POST" action="https://test.authorize.net/gateway/transact.dll">

  <!-- ── Server-generated fingerprint (never hardcode these) ── -->
  <input type="hidden" name="x_login"          value="<?= htmlspecialchars($apiLoginId) ?>">
  <input type="hidden" name="x_fp_hash"        value="<?= htmlspecialchars($fingerprint) ?>">
  <input type="hidden" name="x_fp_sequence"    value="<?= (int)$sequence ?>">
  <input type="hidden" name="x_fp_timestamp"   value="<?= (int)$timestamp ?>">
  <input type="hidden" name="x_version"        value="3.1">
  <input type="hidden" name="x_amount"         value="<?= htmlspecialchars($amount) ?>">
  <input type="hidden" name="x_invoice_num"    value="<?= htmlspecialchars($invoiceNum) ?>">
  <input type="hidden" name="x_description"    value="Order #<?= htmlspecialchars($invoiceNum) ?>">
  <input type="hidden" name="x_relay_response" value="TRUE">
  <input type="hidden" name="x_relay_always"   value="TRUE">
  <input type="hidden" name="x_relay_url"      value="https://yourdomain.com/relay">
  <input type="hidden" name="x_email_customer" value="TRUE">

  <!-- ── Payment method toggle ── -->
  <fieldset>
    <legend>Payment Method</legend>
    <label><input type="radio" name="x_method" value="CC" checked onchange="toggleMethod('CC')"> Credit Card</label>
    <label><input type="radio" name="x_method" value="ECHECK"   onchange="toggleMethod('ECHECK')"> Bank Account</label>
  </fieldset>

  <!-- ── Credit card section ── -->
  <fieldset id="ccSection">
    <legend>Card Details</legend>
    <label>Card Number<br>
      <input type="text" name="x_card_num" size="20" maxlength="19"
             autocomplete="cc-number" inputmode="numeric">
    </label>
    <label>Expiry (MMYY)<br>
      <input type="text" name="x_exp_date" size="6" maxlength="5"
             autocomplete="cc-exp" placeholder="1230">
    </label>
    <label>CVV<br>
      <input type="text" name="x_card_code" size="4" maxlength="4"
             autocomplete="cc-csc" inputmode="numeric">
    </label>
  </fieldset>

  <!-- ── eCheck section ── -->
  <fieldset id="echeckSection" style="display:none">
    <legend>Bank Account</legend>
    <label>Account Type<br>
      <select name="x_bank_acct_type">
        <option value="CHECKING">Checking</option>
        <option value="SAVINGS">Savings</option>
      </select>
    </label>
    <label>Routing Number<br>
      <input type="text" name="x_bank_aba_code" size="9" maxlength="9" inputmode="numeric">
    </label>
    <label>Account Number<br>
      <input type="text" name="x_bank_acct_num" size="17" inputmode="numeric">
    </label>
    <label>Name on Account<br>
      <input type="text" name="x_bank_acct_name" size="22">
    </label>
    <label>Bank Name<br>
      <input type="text" name="x_bank_name" size="22">
    </label>
    <input type="hidden" name="x_echeck_type" value="WEB">
  </fieldset>

  <!-- ── Billing address (improves AVS approval rates) ── -->
  <fieldset>
    <legend>Billing Address</legend>
    <label>First Name <input type="text" name="x_first_name" size="15" autocomplete="given-name"></label>
    <label>Last Name  <input type="text" name="x_last_name"  size="15" autocomplete="family-name"></label>
    <label>Email      <input type="email" name="x_email"     size="25" autocomplete="email"></label>
    <label>Address    <input type="text" name="x_address"    size="30" autocomplete="street-address"></label>
    <label>City       <input type="text" name="x_city"       size="20" autocomplete="address-level2"></label>
    <label>State      <input type="text" name="x_state"      size="2"  maxlength="2" autocomplete="address-level1"></label>
    <label>ZIP        <input type="text" name="x_zip"        size="10" autocomplete="postal-code"></label>
    <label>Country    <input type="text" name="x_country"    size="2"  maxlength="2" value="US" autocomplete="country"></label>
  </fieldset>

  <button type="submit" onclick="this.disabled=true;this.form.submit();">
    Pay $<?= htmlspecialchars($amount) ?>
  </button>
</form>

<script>
function toggleMethod(method) {
  document.getElementById('ccSection').style.display     = method === 'CC'     ? '' : 'none';
  document.getElementById('echeckSection').style.display = method === 'ECHECK' ? '' : 'none';
}
</script>
</body>
</html>
```

## Production vs Sandbox Endpoint

```php
<?php
// Switch endpoint based on environment
$endpoint = getenv('ANET_ENVIRONMENT') === 'production'
    ? 'https://secure2.authorize.net/gateway/transact.dll'
    : 'https://test.authorize.net/gateway/transact.dll';
?>
<form method="POST" action="<?= $endpoint ?>">
  ...
</form>
```

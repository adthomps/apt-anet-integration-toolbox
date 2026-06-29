# DPM Quickstart

Get a DPM integration running in sandbox in four steps.

## Prerequisites

- Authorize.net sandbox account ([sign up free](https://developer.authorize.net/hello_world/sandbox/))
- API Login ID and Transaction Key from Merchant Interface → Account → Settings → API Credentials & Keys
- Signature Key for relay response validation
- HTTPS server with a publicly accessible relay URL
- Relay URL whitelisted in Merchant Interface → Settings → Response/Receipt URLs

## Step 1 — Generate the Fingerprint Server-Side

The fingerprint prevents form tampering. Generate it fresh for every page load.

```php
<?php
// PHP fingerprint generation
$apiLoginId    = 'YOUR_API_LOGIN_ID';
$transKey      = 'YOUR_TRANSACTION_KEY';
$amount        = '19.95';
$sequence      = rand(1, 1000);
$timestamp     = time();

$fingerprint = hash_hmac(
    'sha512',
    $apiLoginId . '^' . $sequence . '^' . $timestamp . '^' . $amount . '^',
    hex2bin($transKey)   // Signature Key is hex-encoded — decode before use
);
?>
```

```js
// Node.js fingerprint generation
const crypto = require('crypto');

const apiLoginId = 'YOUR_API_LOGIN_ID';
const signatureKey = 'YOUR_SIGNATURE_KEY_HEX';
const amount = '19.95';
const sequence = Math.floor(Math.random() * 1000);
const timestamp = Math.floor(Date.now() / 1000);

const data = `${apiLoginId}^${sequence}^${timestamp}^${amount}^`;
const fingerprint = crypto
  .createHmac('sha512', Buffer.from(signatureKey, 'hex'))
  .update(data)
  .digest('hex');
```

> **Note:** Use HMAC-SHA512 with your **Signature Key** (not Transaction Key). The Signature Key is hex-encoded — convert to bytes before use.

## Step 2 — Render the Payment Form

```html
<form method="POST" action="https://test.authorize.net/gateway/transact.dll">
  <!-- Server-generated fingerprint fields -->
  <input type="hidden" name="x_login"          value="<?= $apiLoginId ?>">
  <input type="hidden" name="x_fp_hash"        value="<?= $fingerprint ?>">
  <input type="hidden" name="x_fp_sequence"    value="<?= $sequence ?>">
  <input type="hidden" name="x_fp_timestamp"   value="<?= $timestamp ?>">
  <input type="hidden" name="x_version"        value="3.1">
  <input type="hidden" name="x_method"         value="CC">
  <input type="hidden" name="x_amount"         value="<?= $amount ?>">
  <input type="hidden" name="x_relay_response" value="TRUE">
  <input type="hidden" name="x_relay_always"   value="TRUE">
  <input type="hidden" name="x_relay_url"      value="https://yourdomain.com/relay">

  <!-- Customer-filled fields -->
  <label>Card Number   <input type="text" name="x_card_num"  autocomplete="cc-number"></label>
  <label>Expiry (MMYY) <input type="text" name="x_exp_date"  autocomplete="cc-exp"></label>
  <label>Card Code     <input type="text" name="x_card_code" autocomplete="cc-csc"></label>
  <label>First Name    <input type="text" name="x_first_name"></label>
  <label>Last Name     <input type="text" name="x_last_name"></label>
  <label>ZIP           <input type="text" name="x_zip"></label>

  <button type="submit">Pay $<?= $amount ?></button>
</form>
```

> Serve this page over **HTTPS**. Never log or store `x_card_num`.

## Step 3 — Handle the Relay Response

Authorize.net POSTs the transaction result to your `x_relay_url`. Your relay page must respond with HTML that redirects the customer.

```php
<?php
// relay.php
$responseCode = $_POST['x_response_code'] ?? '';
$transId      = $_POST['x_trans_id'] ?? '';
$authCode     = $_POST['x_auth_code'] ?? '';
$reasonText   = $_POST['x_response_reason_text'] ?? '';

// Validate HMAC-SHA512 response signature
$sigKey   = 'YOUR_SIGNATURE_KEY_HEX';
$fields   = ['x_trans_id','x_test_request','x_response_code','x_auth_code',
             'x_cvv2_resp_code','x_cavv_response','x_avs_code','x_method',
             'x_account_number','x_amount','x_company','x_first_name',
             'x_last_name','x_address','x_city','x_state','x_zip',
             'x_country','x_phone','x_fax','x_email',
             'x_ship_to_company','x_ship_to_first_name','x_ship_to_last_name',
             'x_ship_to_address','x_ship_to_city','x_ship_to_state',
             'x_ship_to_zip','x_ship_to_country','x_invoice_num'];

$sigData  = implode('^', array_map(fn($f) => $_POST[$f] ?? '', $fields)) . '^';
$expected = strtoupper(hash_hmac('sha512', $sigData, hex2bin($sigKey)));
$received = strtoupper($_POST['x_SHA2_Hash'] ?? '');

if (!hash_equals($expected, $received)) {
    die('Invalid response signature');
}

// Redirect customer based on result
$receiptUrl = $responseCode === '1'
    ? "https://yourdomain.com/receipt?txn=$transId&auth=$authCode"
    : "https://yourdomain.com/payment?error=" . urlencode($reasonText);
?>
<html>
<head>
  <script>window.location='<?= htmlspecialchars($receiptUrl, ENT_QUOTES) ?>';</script>
  <noscript><meta http-equiv="refresh" content="1;url=<?= htmlspecialchars($receiptUrl, ENT_QUOTES) ?>"></noscript>
</head>
<body></body>
</html>
```

> Your relay page must respond within **10 seconds**.

## Step 4 — Test in Sandbox

Use these test cards with your sandbox credentials:

| Card | Number | Result |
|------|--------|--------|
| Visa (approve) | 4111111111111111 | Approved |
| Visa (decline) | 4222222222222 | Declined |
| MasterCard | 5424000000000015 | Approved |
| Discover | 6011000000000012 | Approved |

Use any future expiry date, any 3-digit CVV, and ZIP `46282`.

Check **Unsettled Transactions** in the Merchant Interface to verify results.

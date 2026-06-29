# Migrating DPM to Accept.js

> **Correct migration target:** Accept.js replaces DPM (merchant-hosted form). Accept Hosted replaces SIM (Authorize.net-hosted form). Both DPM and Accept.js give you full UI control — they just handle tokenization differently.

## Why Migrate?

| DPM | Accept.js |
|-----|-----------|
| Browser POSTs card data to Authorize.net directly | JavaScript tokenizes card in browser; nonce goes to your server |
| Requires server-side relay response page | Your server calls REST API directly — no relay needed |
| HMAC-SHA512 fingerprint required | Public Client Key instead — simpler auth |
| Response arrives via relay (can be interrupted) | Synchronous REST API response — reliable |
| SAQ A-EP | SAQ A-EP (same scope) |
| Legacy, no new features | Actively maintained |

## Concept Mapping

| DPM | Accept.js |
|-----|-----------|
| `x_login` + `x_fp_hash` | `apiLoginID` + `clientKey` (Public Client Key) |
| Browser → `transact.dll` | `Accept.dispatchData()` → token |
| `x_relay_url` relay page | Your server POSTs nonce to REST API |
| `x_relay_response`, `x_relay_always` | Not needed |
| `x_response_code` from relay POST | `createTransactionRequest` response |

## Migration Steps

### Step 1 — Get Your Public Client Key

In Merchant Interface → Account → Settings → API Credentials & Keys, generate a **Public Client Key**. This replaces the fingerprint for client-side authentication.

### Step 2 — Load Accept.js

```html
<!-- Sandbox -->
<script src="https://jstest.authorize.net/v1/Accept.js" charset="utf-8"></script>

<!-- Production -->
<script src="https://js.authorize.net/v1/Accept.js" charset="utf-8"></script>
```

### Step 3 — Replace the Form

**Before (DPM):**
```html
<form method="POST" action="https://secure2.authorize.net/gateway/transact.dll">
  <input type="hidden" name="x_login" value="YOUR_LOGIN">
  <input type="hidden" name="x_fp_hash" value="[fingerprint]">
  <input type="hidden" name="x_fp_sequence" value="[sequence]">
  <input type="hidden" name="x_fp_timestamp" value="[timestamp]">
  <input type="hidden" name="x_relay_response" value="TRUE">
  <input type="hidden" name="x_relay_always" value="TRUE">
  <input type="hidden" name="x_relay_url" value="https://yourdomain.com/relay">
  <input type="text" name="x_card_num">
  <input type="text" name="x_exp_date">
  <input type="text" name="x_card_code">
  <button type="submit">Pay</button>
</form>
```

**After (Accept.js):**
```html
<form id="paymentForm" onsubmit="handleSubmit(event)">
  <input type="text" id="cardNumber"  placeholder="Card number">
  <input type="text" id="expMonth"    placeholder="MM">
  <input type="text" id="expYear"     placeholder="YYYY">
  <input type="text" id="cardCode"    placeholder="CVV">
  <input type="hidden" id="opaqueDataDescriptor" name="dataDescriptor">
  <input type="hidden" id="opaqueDataValue"      name="dataValue">
  <button type="submit">Pay</button>
</form>

<script>
function handleSubmit(e) {
  e.preventDefault();
  const authData = {
    clientKey: 'YOUR_PUBLIC_CLIENT_KEY',
    apiLoginID: 'YOUR_API_LOGIN_ID'
  };
  const cardData = {
    cardNumber:     document.getElementById('cardNumber').value,
    month:          document.getElementById('expMonth').value,
    year:           document.getElementById('expYear').value,
    cardCode:       document.getElementById('cardCode').value
  };
  Accept.dispatchData({ authData, cardData }, handleResponse);
}

function handleResponse(response) {
  if (response.messages.resultCode === 'Error') {
    console.error(response.messages.message);
    return;
  }
  document.getElementById('opaqueDataDescriptor').value = response.opaqueData.dataDescriptor;
  document.getElementById('opaqueDataValue').value      = response.opaqueData.dataValue;
  document.getElementById('paymentForm').submit();
}
</script>
```

### Step 4 — Replace Relay Page with Server-Side API Call

**Before (relay.php):**
```php
// Authorize.net calls this URL server-to-server
// Returns HTML redirect
$responseCode = $_POST['x_response_code'];
// ... redirect customer
```

**After (charge.php — your server calls the API):**
```php
<?php
// Your form POSTs the nonce here
$dataDescriptor = $_POST['dataDescriptor'];
$dataValue      = $_POST['dataValue'];

$request = [
  'createTransactionRequest' => [
    'merchantAuthentication' => [
      'name'           => getenv('ANET_LOGIN_ID'),
      'transactionKey' => getenv('ANET_TRANSACTION_KEY'),
    ],
    'transactionRequest' => [
      'transactionType' => 'authCaptureTransaction',
      'amount'          => '19.95',
      'payment'         => [
        'opaqueData' => [
          'dataDescriptor' => $dataDescriptor,
          'dataValue'      => $dataValue,
        ]
      ]
    ]
  ]
];

$response = postToAuthorizeNet($request);
$result   = $response['transactionResponse'];

if ($result['responseCode'] === '1') {
  header("Location: /receipt?txn=" . $result['transId']);
} else {
  header("Location: /payment?error=" . urlencode($result['errors'][0]['errorText']));
}
```

### Step 5 — Remove Fingerprint Generation

Delete your server-side fingerprint code. Accept.js handles authentication via Public Client Key — no HMAC needed.

### Step 6 — Remove Relay URL Whitelist

You no longer need a relay URL in Merchant Interface. Remove the old entry to reduce attack surface.

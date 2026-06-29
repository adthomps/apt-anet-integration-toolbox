# DPM Error Handling

## Response Code Reference

| x_response_code | x_response_reason_code | Meaning | Action |
|---|---|---|---|
| 1 | 1 | Approved | Fulfill order |
| 2 | 2 | Declined | Prompt for different card |
| 2 | 27 | AVS mismatch | Prompt to correct billing address |
| 2 | 44 | CVV mismatch | Prompt to re-enter CVV |
| 2 | 45 | AVS + CVV both failed | Both fields incorrect |
| 3 | 6 | Invalid card number | Prompt to correct card number |
| 3 | 7 | Expired card | Prompt for valid card |
| 3 | 8 | Card expired | Same as 7 |
| 3 | 13 | Invalid merchant | Config error — check API Login |
| 3 | 17 | Card type not accepted | Merchant doesn't accept that card type |
| 3 | 33 | Field format error | Invalid field value sent |
| 3 | 97 | Duplicate transaction | Exact duplicate within 2 minutes |
| 3 | 98 | Contains HTML | Strip HTML from fields |
| 3 | 99 | Contains script tags | Same |
| 4 | 193 | Transaction held for review | FDS/fraud filter triggered |

## Customer-Facing Error Messages

Map reason codes to user-friendly copy — never expose raw gateway messages.

```js
const ERROR_MESSAGES = {
  // Card decline
  '2':  'Your card was declined. Please try a different card or contact your bank.',
  '27': 'The billing address doesn\'t match your card. Please verify and try again.',
  '44': 'The security code (CVV) is incorrect. Please check and try again.',
  '45': 'The billing address and security code don\'t match. Please verify both fields.',
  // Card data errors
  '6':  'The card number entered is invalid. Please check and try again.',
  '7':  'This card has expired. Please use a different card.',
  '8':  'This card has expired. Please use a different card.',
  // Config / other
  '17': 'We don\'t accept that card type. Please use a Visa, MC, Amex, or Discover.',
  '33': 'One or more fields contain invalid data. Please review and try again.',
  '97': 'This transaction looks like a duplicate. If you intended to submit again, wait 2 minutes.',
  // Hold
  '193': 'Your transaction is under review. You\'ll receive a confirmation email shortly.',
};

function getCustomerMessage(responseCode, reasonCode) {
  if (responseCode === '1') return null; // success
  if (responseCode === '4') return ERROR_MESSAGES['193'];
  return ERROR_MESSAGES[reasonCode]
      ?? 'There was a problem processing your payment. Please try again or contact support.';
}
```

## Express Error Handler (Relay Route)

```js
app.post('/relay', express.urlencoded({ extended: false }), async (req, res) => {
  const { x_response_code, x_response_reason_code, x_trans_id, x_invoice_num } = req.body;

  // 1. Validate signature first
  if (!validateSignature(req.body, process.env.ANET_SIGNATURE_KEY)) {
    // Do NOT redirect — this request didn't come from Authorize.net
    console.error('DPM relay: invalid signature', { ip: req.ip });
    return res.status(400).send('Invalid request');
  }

  // 2. Log everything (scrub PAN before persisting)
  const logEntry = {
    ...req.body,
    x_card_num: undefined,   // never log card data
    x_bank_acct_num: undefined,
    ts: new Date().toISOString(),
  };
  await db.dpmLog.create(logEntry);

  // 3. Route by outcome
  let redirectUrl;
  switch (x_response_code) {
    case '1':
      redirectUrl = `/receipt?txn=${encodeURIComponent(x_trans_id)}&inv=${encodeURIComponent(x_invoice_num)}`;
      break;
    case '4':
      redirectUrl = `/receipt?txn=${encodeURIComponent(x_trans_id)}&pending=1`;
      break;
    default: {
      const msg = getCustomerMessage(x_response_code, x_response_reason_code);
      redirectUrl = `/checkout?error=${encodeURIComponent(msg)}&inv=${encodeURIComponent(x_invoice_num)}`;
    }
  }

  // 4. Relay response MUST be an HTML redirect (not HTTP 302)
  res.set('Content-Type', 'text/html').send(
    `<html><head><script>window.location='${redirectUrl.replace(/'/g,"\\'")}';` +
    `</script><noscript><meta http-equiv="refresh" content="1;url=${redirectUrl}">` +
    `</noscript></head><body></body></html>`
  );
});
```

## Avoiding Duplicate Transactions

Authorize.net rejects exact duplicates (same amount, card, merchant) within 2 minutes with reason code 97. Common causes and fixes:

```php
<?php
// Cause: user clicks Submit twice → button is re-enabled on page load
// Fix: disable the submit button on click
?>
<button type="submit" onclick="this.disabled=true; this.form.submit();">Pay Now</button>

<?php
// Cause: user reloads the form with the same x_fp_sequence and x_fp_timestamp
// Fix: always generate a new sequence + timestamp when serving the form
$sequence  = random_int(1, 999999);      // NEW each page load
$timestamp = time();                      // NEW each page load
$fingerprint = generateFingerprint($apiLoginId, $signatureKey, $sequence, $timestamp, $amount);
?>
```

## Timeout Handling

Your `x_relay_url` handler must respond within **10 seconds**. If it doesn't, Authorize.net shows an error page and the customer sees no redirect.

```js
// Relay handler: do minimal work inline, defer slow tasks to a queue
app.post('/relay', express.urlencoded({ extended: false }), async (req, res) => {
  if (!validateSignature(req.body, process.env.ANET_SIGNATURE_KEY)) {
    return res.status(400).send('Invalid request');
  }

  const { x_response_code, x_trans_id } = req.body;

  // Fast path: enqueue and redirect (< 100ms)
  await queue.enqueue('process-dpm-transaction', { body: req.body });

  const url = x_response_code === '1'
    ? `/receipt?txn=${encodeURIComponent(x_trans_id)}`
    : `/checkout?error=1`;

  res.set('Content-Type', 'text/html').send(relayRedirect(url));
  // Heavy work (send confirmation email, update inventory) happens in the queue worker
});
```

## PHP Relay with Timeout Protection

```php
<?php
// Set strict timeout to respond before Authorize.net gives up
set_time_limit(8);

// Validate immediately
if (!validateRelaySignature($_POST, getenv('ANET_SIGNATURE_KEY'))) {
    http_response_code(400);
    exit;
}

$transId      = $_POST['x_trans_id'] ?? '';
$responseCode = $_POST['x_response_code'] ?? '3';

// Persist (fast, indexed write only)
try {
    $pdo->prepare('INSERT INTO dpm_log (trans_id, response_code, raw_data) VALUES (?, ?, ?)')
        ->execute([$transId, $responseCode, json_encode($_POST)]);
} catch (Exception $e) {
    error_log('DPM log write failed: ' . $e->getMessage());
    // Don't fail the relay — still redirect the customer
}

$url    = $responseCode === '1'
    ? 'https://yourdomain.com/receipt?txn=' . urlencode($transId)
    : 'https://yourdomain.com/checkout?error=1';
$safeUrl = htmlspecialchars($url, ENT_QUOTES, 'UTF-8');

echo "<html><head><script>window.location='{$safeUrl}';</script>
<noscript><meta http-equiv=\"refresh\" content=\"1;url={$safeUrl}\"></noscript>
</head><body></body></html>";

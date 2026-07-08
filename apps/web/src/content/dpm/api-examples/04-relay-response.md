# DPM Relay Response Handler

When Authorize.net processes a transaction it POSTs the result to your `x_relay_url`. Your handler must validate the signature, save the result, and return HTML that redirects the customer.

## Callback Contract Notes

- Primary relay flow is `POST` with form-encoded fields.
- Keep relay URL static and exactly matched to configured Response/Receipt URLs.
- Avoid callback URLs with query parameters.
- For SIM compatibility, ensure the relay endpoint does not return `404` on non-POST probe methods (GET/HEAD). A `405 Method Not Allowed` response is acceptable and helps avoid URL validation failures.

## PHP Handler

```php
<?php
// relay.php

function validateRelaySignature(array $post, string $sigKeyHex): bool {
    $fields = [
        'x_trans_id','x_test_request','x_response_code','x_auth_code',
        'x_cvv2_resp_code','x_cavv_response','x_avs_code','x_method',
        'x_account_number','x_amount','x_company','x_first_name',
        'x_last_name','x_address','x_city','x_state','x_zip',
        'x_country','x_phone','x_fax','x_email',
        'x_ship_to_company','x_ship_to_first_name','x_ship_to_last_name',
        'x_ship_to_address','x_ship_to_city','x_ship_to_state',
        'x_ship_to_zip','x_ship_to_country','x_invoice_num'
    ];
    $sigData  = implode('^', array_map(fn($f) => $post[$f] ?? '', $fields)) . '^';
    $expected = strtoupper(hash_hmac('sha512', $sigData, hex2bin($sigKeyHex)));
    $received = strtoupper($post['x_SHA2_Hash'] ?? '');
    return hash_equals($expected, $received);
}

if (!validateRelaySignature($_POST, getenv('ANET_SIGNATURE_KEY'))) {
    http_response_code(400);
    exit('Invalid signature');
}

$responseCode = $_POST['x_response_code'] ?? '3';
$transId      = $_POST['x_trans_id']      ?? '';
$authCode     = $_POST['x_auth_code']     ?? '';
$reasonCode   = $_POST['x_response_reason_code'] ?? '';
$reasonText   = $_POST['x_response_reason_text'] ?? 'Unknown error';
$maskedCard   = $_POST['x_account_number'] ?? '';
$amount       = $_POST['x_amount']         ?? '';

// Save to database
saveDpmTransaction([
    'response_code' => $responseCode,
    'trans_id'      => $transId,
    'auth_code'     => $authCode,
    'reason_code'   => $reasonCode,
    'masked_card'   => $maskedCard,
    'amount'        => $amount,
    'raw_post'      => $_POST,
]);

// Build redirect
if ($responseCode === '1') {
    $url = "https://yourdomain.com/receipt?" . http_build_query([
        'txn'  => $transId,
        'auth' => $authCode,
    ]);
} elseif ($responseCode === '4') {
    $url = "https://yourdomain.com/receipt?" . http_build_query([
        'txn'     => $transId,
        'pending' => '1',
    ]);
} else {
    $url = "https://yourdomain.com/payment?" . http_build_query([
        'error'  => '1',
        'reason' => $reasonCode,
    ]);
}

$safeUrl = htmlspecialchars($url, ENT_QUOTES, 'UTF-8');
header('Content-Type: text/html; charset=utf-8');
echo <<<HTML
<html><head>
  <script type="text/javascript">window.location='{$safeUrl}';</script>
  <noscript><meta http-equiv="refresh" content="1;url={$safeUrl}"></noscript>
</head><body></body></html>
HTML;
```

## Node.js / Express Handler

```js
const crypto  = require('crypto');
const express = require('express');

function validateSignature(body, sigKeyHex) {
  const fields = [
    'x_trans_id','x_test_request','x_response_code','x_auth_code',
    'x_cvv2_resp_code','x_cavv_response','x_avs_code','x_method',
    'x_account_number','x_amount','x_company','x_first_name',
    'x_last_name','x_address','x_city','x_state','x_zip',
    'x_country','x_phone','x_fax','x_email',
    'x_ship_to_company','x_ship_to_first_name','x_ship_to_last_name',
    'x_ship_to_address','x_ship_to_city','x_ship_to_state',
    'x_ship_to_zip','x_ship_to_country','x_invoice_num'
  ];
  const sigData  = fields.map(f => body[f] ?? '').join('^') + '^';
  const expected = crypto
    .createHmac('sha512', Buffer.from(sigKeyHex, 'hex'))
    .update(sigData)
    .digest('hex')
    .toUpperCase();
  const received = (body.x_SHA2_Hash ?? '').toUpperCase();
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received));
  } catch { return false; }
}

function relayRedirect(url) {
  const safe = url.replace(/'/g, "\\'");
  return `<html><head>
    <script>window.location='${safe}';</script>
    <noscript><meta http-equiv="refresh" content="1;url=${safe}"></noscript>
  </head><body></body></html>`;
}

app.post('/relay', express.urlencoded({ extended: false }), async (req, res) => {
  if (!validateSignature(req.body, process.env.ANET_SIGNATURE_KEY)) {
    return res.status(400).send('Invalid signature');
  }

  const { x_response_code, x_trans_id, x_auth_code, x_response_reason_code } = req.body;

  await db.transactions.create({ ...req.body, createdAt: new Date() });

  let url;
  if (x_response_code === '1') {
    url = `https://yourdomain.com/receipt?txn=${encodeURIComponent(x_trans_id)}`;
  } else if (x_response_code === '4') {
    url = `https://yourdomain.com/receipt?txn=${encodeURIComponent(x_trans_id)}&pending=1`;
  } else {
    url = `https://yourdomain.com/payment?error=1&reason=${encodeURIComponent(x_response_reason_code)}`;
  }

  res.set('Content-Type', 'text/html').send(relayRedirect(url));
});
```

## Python / Django Handler

```python
import hmac, hashlib, binascii
from django.http import HttpResponse, HttpResponseBadRequest
from django.views.decorators.csrf import csrf_exempt

RELAY_FIELDS = [
    'x_trans_id','x_test_request','x_response_code','x_auth_code',
    'x_cvv2_resp_code','x_cavv_response','x_avs_code','x_method',
    'x_account_number','x_amount','x_company','x_first_name',
    'x_last_name','x_address','x_city','x_state','x_zip',
    'x_country','x_phone','x_fax','x_email',
    'x_ship_to_company','x_ship_to_first_name','x_ship_to_last_name',
    'x_ship_to_address','x_ship_to_city','x_ship_to_state',
    'x_ship_to_zip','x_ship_to_country','x_invoice_num'
]

def validate_signature(post, sig_key_hex: str) -> bool:
    sig_data = '^'.join(post.get(f, '') for f in RELAY_FIELDS) + '^'
    key      = binascii.unhexlify(sig_key_hex)
    expected = hmac.new(key, sig_data.encode(), hashlib.sha512).hexdigest().upper()
    received = post.get('x_SHA2_Hash', '').upper()
    return hmac.compare_digest(expected, received)

@csrf_exempt
def relay(request):
    if request.method != 'POST':
        return HttpResponseBadRequest('POST required')

    if not validate_signature(request.POST, settings.ANET_SIGNATURE_KEY):
        return HttpResponseBadRequest('Invalid signature')

    response_code = request.POST.get('x_response_code', '3')
    trans_id      = request.POST.get('x_trans_id', '')

    Transaction.objects.create(
        response_code=response_code,
        trans_id=trans_id,
        raw_data=dict(request.POST),
    )

    if response_code == '1':
        url = f'https://yourdomain.com/receipt?txn={trans_id}'
    else:
        url = f'https://yourdomain.com/payment?error=1'

    return HttpResponse(
        f'<html><head><script>window.location="{url}";</script></head><body></body></html>',
        content_type='text/html'
    )
```

# DPM Implementation Guide

## Architecture Overview

```
[Your Server]                    [Customer Browser]              [Authorize.net]
     |                                  |                              |
     |-- Generate fingerprint           |                              |
     |-- Render payment form ---------> |                              |
     |                                  |-- POST card data ----------->|
     |                                  |                              |-- Process
     |<-- POST relay response ------------------------------------ ----|
     |-- Validate signature             |                              |
     |-- Return redirect HTML --------> |                              |
     |                                  |-- Redirect to receipt        |
```

## Fingerprint Generation

Generate the fingerprint **server-side** for every form load. Never generate it in client-side JavaScript — your Transaction Key must stay secret.

### Algorithm

```
HMAC-SHA512(signatureKey, apiLoginId + "^" + sequence + "^" + timestamp + "^" + amount + "^")
```

- **signatureKey**: Your Signature Key from Merchant Interface, in hex. Decode to bytes before use.
- **sequence**: A unique integer per transaction (e.g., invoice number or random).
- **timestamp**: Current UTC time in Unix seconds. Must be within 15 minutes of Authorize.net's clock.
- Result is hex-encoded (uppercase or lowercase both accepted).

### Multi-language Examples

**PHP**
```php
function generateFingerprint(string $sigKey, string $loginId, int $sequence, int $timestamp, string $amount): string {
    $data = "{$loginId}^{$sequence}^{$timestamp}^{$amount}^";
    return hash_hmac('sha512', $data, hex2bin($sigKey));
}
```

**Node.js**
```js
const crypto = require('crypto');
function generateFingerprint(sigKey, loginId, sequence, timestamp, amount) {
  const data = `${loginId}^${sequence}^${timestamp}^${amount}^`;
  return crypto.createHmac('sha512', Buffer.from(sigKey, 'hex')).update(data).digest('hex');
}
```

**Python**
```python
import hmac, hashlib, binascii

def generate_fingerprint(sig_key: str, login_id: str, sequence: int, timestamp: int, amount: str) -> str:
    data = f"{login_id}^{sequence}^{timestamp}^{amount}^".encode('utf-8')
    key  = binascii.unhexlify(sig_key)
    return hmac.new(key, data, hashlib.sha512).hexdigest()
```

**C#**
```csharp
using System.Security.Cryptography;
using System.Text;

static string GenerateFingerprint(string sigKey, string loginId, int sequence, long timestamp, string amount) {
    var data = Encoding.UTF8.GetBytes($"{loginId}^{sequence}^{timestamp}^{amount}^");
    var key  = Convert.FromHexString(sigKey);
    using var hmac = new HMACSHA512(key);
    return Convert.ToHexString(hmac.ComputeHash(data)).ToLower();
}
```

## Building the Payment Form

### Required Hidden Fields

```html
<input type="hidden" name="x_login"          value="YOUR_API_LOGIN_ID">
<input type="hidden" name="x_fp_hash"        value="[fingerprint]">
<input type="hidden" name="x_fp_sequence"    value="[sequence]">
<input type="hidden" name="x_fp_timestamp"   value="[unix timestamp]">
<input type="hidden" name="x_version"        value="3.1">
<input type="hidden" name="x_amount"         value="[amount]">
<input type="hidden" name="x_relay_response" value="TRUE">
<input type="hidden" name="x_relay_always"   value="TRUE">
<input type="hidden" name="x_relay_url"      value="https://yourdomain.com/relay">
```

### Customer Card Fields

```html
<input type="text" name="x_card_num"  placeholder="Card number">
<input type="text" name="x_exp_date"  placeholder="MMYY">
<input type="text" name="x_card_code" placeholder="CVV">
```

### Optional Billing Fields (Recommended for AVS)

```html
<input type="text" name="x_first_name" placeholder="First name">
<input type="text" name="x_last_name"  placeholder="Last name">
<input type="text" name="x_address"    placeholder="Street address">
<input type="text" name="x_city"       placeholder="City">
<input type="text" name="x_state"      placeholder="State (2-letter)">
<input type="text" name="x_zip"        placeholder="ZIP code">
<input type="text" name="x_country"    placeholder="Country (2-letter)">
<input type="email" name="x_email"     placeholder="Email address">
```

### eCheck Support

To accept bank accounts, add these fields instead of (or alongside) card fields:

```html
<input type="hidden" name="x_method" value="ECHECK">
<input type="text" name="x_bank_aba_code"    placeholder="Routing number (9 digits)">
<input type="text" name="x_bank_acct_num"    placeholder="Account number">
<input type="text" name="x_bank_acct_type"   placeholder="CHECKING or SAVINGS">
<input type="text" name="x_bank_acct_name"   placeholder="Name on account">
<input type="text" name="x_bank_name"        placeholder="Bank name">
<input type="text" name="x_echeck_type"      placeholder="WEB">
```

## Relay Response Handler

### What Authorize.net POSTs to Your Relay URL

Authorize.net sends an HTTP POST with `application/x-www-form-urlencoded` body. Key fields:

| Field | Values |
|-------|--------|
| `x_response_code` | `1`=Approved, `2`=Declined, `3`=Error, `4`=Held |
| `x_trans_id` | Gateway transaction ID — save this |
| `x_auth_code` | 6-character authorization code |
| `x_response_reason_text` | Human-readable result |
| `x_avs_code` | AVS result |
| `x_cvv2_resp_code` | CVV result |
| `x_SHA2_Hash` | HMAC-SHA512 response signature |
| `x_amount` | Transaction amount |
| `x_account_number` | Masked card (e.g., `XXXX1111`) |

### Relay Response Requirements

1. **Respond within 10 seconds** — Authorize.net times out and shows its own error page.
2. **Return HTTP 200** with HTML body.
3. **Redirect via JavaScript or meta-refresh** — do not use HTTP 302.
4. **Use absolute URLs** in all redirects.
5. **Do not use frames** — data may not transfer correctly.
6. **Do not rely on cookies** — HTTP headers are replaced when Authorize.net relays your response.

### Complete Relay Handler (Node.js / Express)

```js
const crypto = require('crypto');

app.post('/relay', express.urlencoded({ extended: false }), (req, res) => {
  const sigKey = process.env.ANET_SIGNATURE_KEY;

  // Validate HMAC-SHA512 signature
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

  const sigData  = fields.map(f => req.body[f] ?? '').join('^') + '^';
  const expected = crypto
    .createHmac('sha512', Buffer.from(sigKey, 'hex'))
    .update(sigData)
    .digest('hex')
    .toUpperCase();
  const received = (req.body.x_SHA2_Hash ?? '').toUpperCase();

  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received))) {
    return res.status(400).send('Invalid signature');
  }

  // Save to your database here
  const { x_response_code, x_trans_id, x_auth_code, x_response_reason_text } = req.body;
  saveTransaction({ responseCode: x_response_code, transId: x_trans_id, authCode: x_auth_code });

  const approved = x_response_code === '1';
  const redirectUrl = approved
    ? `https://yourdomain.com/receipt?txn=${encodeURIComponent(x_trans_id)}`
    : `https://yourdomain.com/payment?error=${encodeURIComponent(x_response_reason_text)}`;

  res.set('Content-Type', 'text/html');
  res.send(`<html><head>
    <script>window.location='${redirectUrl}';</script>
    <noscript><meta http-equiv="refresh" content="1;url=${redirectUrl}"></noscript>
  </head><body></body></html>`);
});
```

## URL Whitelisting

The `x_relay_url` you submit must exactly match a URL configured in **Merchant Interface → Settings → Response/Receipt URLs**. Mismatches cause the transaction to be rejected before processing.

- Wildcard paths are not supported — the full path must match.
- You can configure multiple relay URLs.
- For sandbox testing, whitelist your local tunnel URL (e.g., ngrok).

### SIM URL Validation Notes (Error 14)

For SIM-style relay/receipt flows, Authorize.net may validate callback URLs before the transaction flow completes. In practice this means:

- Keep callback URLs static and exact (scheme, host, path, and trailing slash).
- Do not use parameterized callback URLs.
- Ensure configured callback routes are reachable and do not return `404` for validator probes.
- Prefer callback endpoints that return non-`404` for non-POST checks (for example `405` for GET/HEAD and `200`/`303` for POST flows).

Toolbox sandbox callback examples:

- Relay URL: `https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/api/relay`
- Receipt URL (POST): `https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/api/receipt-post`
- Receipt URL (GET): `https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/api/receipt-get`

## Order Fulfillment

> **Use webhooks for fulfillment** — the relay response is browser-mediated and can be interrupted (browser closed, network error). Do not trigger fulfillment logic (shipping, provisioning, email) from the relay page.

Configure Authorize.net webhooks for `net.authorize.payment.authcapture.created` to trigger fulfillment reliably. See the Webhooks guide for setup.

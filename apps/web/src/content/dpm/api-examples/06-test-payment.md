# DPM Test Payments

## Sandbox Endpoint

```
https://test.authorize.net/gateway/transact.dll
```

Use sandbox credentials. Production credentials do not work on the sandbox endpoint and vice versa.

## Test Credit Cards

| Card Number | Network | Notes |
|---|---|---|
| 4111111111111111 | Visa | Standard approval |
| 4007000000027 | Visa | Standard approval |
| 4012888818888 | Visa | Standard approval |
| 5424000000000015 | Mastercard | Standard approval |
| 2223000010309703 | Mastercard (2-series) | Standard approval |
| 6011000000000012 | Discover | Standard approval |
| 370000000000002 | Amex | Standard approval |
| 3088000000000017 | JCB | Standard approval |
| 38000000000006 | Diners | Standard approval |
| 4000300011112220 | Visa | Decline (response code 2) |
| 4000111111111115 | Visa | Hold for review (response code 4) |

- Use **any** future expiry date (e.g., `1230` for Dec 2030)
- Use **any** 3-digit CVV (4-digit for Amex)
- Any billing address passes AVS in sandbox

## Trigger Specific Decline Codes

Authorize.net lets you trigger specific response reason codes by sending a special amount:

| x_amount | Triggers | x_response_reason_code |
|---|---|---|
| 0.00 | Approved | 1 |
| 0.01 | Declined | 2 |
| 0.02 | Error (reason code 3) | - |
| 0.03 | Hold for review | - |
| 0.04 | Approved (no AVS check) | - |

For **AVS declines**, send the test card `4532831036228699` with an amount that triggers the AVS filter in your sandbox account settings.

## eCheck Test Account

```
Routing: 121042882
Account: 1234567890
Type:    CHECKING
Name:    Test User
```

## Minimal Test Form

```html
<form method="POST" action="https://test.authorize.net/gateway/transact.dll">
  <input type="hidden" name="x_login"          value="YOUR_SANDBOX_LOGIN_ID">
  <input type="hidden" name="x_fp_hash"        value="<?= $fp ?>">
  <input type="hidden" name="x_fp_sequence"    value="<?= $seq ?>">
  <input type="hidden" name="x_fp_timestamp"   value="<?= $ts ?>">
  <input type="hidden" name="x_version"        value="3.1">
  <input type="hidden" name="x_amount"         value="1.00">
  <input type="hidden" name="x_relay_response" value="TRUE">
  <input type="hidden" name="x_relay_always"   value="TRUE">
  <input type="hidden" name="x_relay_url"      value="https://yourdomain.com/relay">

  <input type="text" name="x_card_num"  value="4111111111111111">
  <input type="text" name="x_exp_date"  value="1230">
  <input type="text" name="x_card_code" value="900">

  <button type="submit">Submit Test Payment</button>
</form>
```

## Testing the Relay Locally with ngrok

Your `x_relay_url` must be publicly accessible — Authorize.net cannot POST to `localhost`.

```bash
# Install ngrok: https://ngrok.com/download

# Start your local server
node server.js   # listens on port 3000

# In a separate terminal, start the tunnel
ngrok http 3000

# ngrok outputs something like:
# Forwarding  https://a1b2-1-2-3-4.ngrok-free.app -> http://localhost:3000

# Use the ngrok URL as x_relay_url:
x_relay_url = "https://a1b2-1-2-3-4.ngrok-free.app/relay"
```

The ngrok URL changes each restart on the free tier. Pin it by adding the URL to your form-generation code before each test run.

## Node.js Test Script (no browser)

```js
const crypto  = require('crypto');
const qs      = require('querystring');
const https   = require('https');

const API_LOGIN_ID  = process.env.ANET_LOGIN;
const SIGNATURE_KEY = process.env.ANET_SIGNATURE_KEY;

function fingerprint(loginId, sigKeyHex, sequence, timestamp, amount) {
  const data = `${loginId}^${sequence}^${timestamp}^${amount}^`;
  return crypto
    .createHmac('sha512', Buffer.from(sigKeyHex, 'hex'))
    .update(data)
    .digest('hex');
}

async function testDpm() {
  const sequence  = Math.floor(Math.random() * 999999);
  const timestamp = Math.floor(Date.now() / 1000);
  const amount    = '1.00';

  const fields = {
    x_login:          API_LOGIN_ID,
    x_fp_hash:        fingerprint(API_LOGIN_ID, SIGNATURE_KEY, sequence, timestamp, amount),
    x_fp_sequence:    String(sequence),
    x_fp_timestamp:   String(timestamp),
    x_version:        '3.1',
    x_amount:         amount,
    x_relay_response: 'TRUE',
    x_relay_always:   'TRUE',
    x_relay_url:      'https://yourdomain.com/relay',
    x_card_num:       '4111111111111111',
    x_exp_date:       '1230',
    x_card_code:      '900',
  };

  const body = qs.stringify(fields);

  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: 'test.authorize.net',
      path:     '/gateway/transact.dll',
      method:   'POST',
      headers: {
        'Content-Type':   'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(body),
      },
    }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

testDpm().then(r => console.log(r));
```

> **Note:** When testing without a browser, Authorize.net will POST to `x_relay_url` directly. The relay page response (HTML redirect) is returned to the gateway — not to your test script. To see the relay POST, check your relay handler logs.

## Reading Transaction Results

Log in to the [Authorize.net sandbox](https://sandbox.authorize.net) → Reports → Transaction Detail to inspect test transactions, see field-level AVS/CVV results, and confirm response codes.

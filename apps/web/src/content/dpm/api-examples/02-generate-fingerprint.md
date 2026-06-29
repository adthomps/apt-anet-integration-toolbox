# Generate DPM Fingerprint

The HMAC-SHA512 fingerprint secures each transaction. Generate it **server-side** for every form load.

## Algorithm

```
HMAC-SHA512(hex2bin(signatureKey), apiLoginId + "^" + sequence + "^" + timestamp + "^" + amount + "^")
```

> **Key:** Signature Key (from Merchant Interface → API Credentials & Keys), hex-decoded to raw bytes.

## PHP

```php
<?php
function generateDpmFingerprint(
    string $signatureKey,  // hex-encoded Signature Key
    string $apiLoginId,
    string $amount,
    int    $sequence,
    int    $timestamp
): string {
    $data = "{$apiLoginId}^{$sequence}^{$timestamp}^{$amount}^";
    return hash_hmac('sha512', $data, hex2bin($signatureKey));
}

// Usage
$apiLoginId   = $_ENV['ANET_API_LOGIN_ID'];
$signatureKey = $_ENV['ANET_SIGNATURE_KEY'];
$amount       = '49.95';
$sequence     = rand(1, 99999);
$timestamp    = time();

$fingerprint  = generateDpmFingerprint($signatureKey, $apiLoginId, $amount, $sequence, $timestamp);

// Inject into form
echo <<<HTML
<input type="hidden" name="x_login"       value="{$apiLoginId}">
<input type="hidden" name="x_fp_hash"     value="{$fingerprint}">
<input type="hidden" name="x_fp_sequence" value="{$sequence}">
<input type="hidden" name="x_fp_timestamp" value="{$timestamp}">
<input type="hidden" name="x_amount"      value="{$amount}">
HTML;
```

## Node.js

```js
const crypto = require('crypto');

function generateDpmFingerprint({ signatureKey, apiLoginId, amount, sequence, timestamp }) {
  const data = `${apiLoginId}^${sequence}^${timestamp}^${amount}^`;
  const key  = Buffer.from(signatureKey, 'hex');
  return crypto.createHmac('sha512', key).update(data).digest('hex');
}

// Express route — render payment form
app.get('/checkout', (req, res) => {
  const amount    = '49.95';
  const sequence  = Math.floor(Math.random() * 99999);
  const timestamp = Math.floor(Date.now() / 1000);

  const fingerprint = generateDpmFingerprint({
    signatureKey: process.env.ANET_SIGNATURE_KEY,
    apiLoginId:   process.env.ANET_API_LOGIN_ID,
    amount, sequence, timestamp
  });

  res.render('checkout', { fingerprint, sequence, timestamp, amount,
    apiLoginId: process.env.ANET_API_LOGIN_ID });
});
```

## Python

```python
import hmac
import hashlib
import binascii
import random
import time

def generate_dpm_fingerprint(
    signature_key: str,  # hex-encoded
    api_login_id: str,
    amount: str,
    sequence: int,
    timestamp: int
) -> str:
    data = f"{api_login_id}^{sequence}^{timestamp}^{amount}^"
    key  = binascii.unhexlify(signature_key)
    return hmac.new(key, data.encode('utf-8'), hashlib.sha512).hexdigest()

# Django view
def checkout(request):
    amount    = '49.95'
    sequence  = random.randint(1, 99999)
    timestamp = int(time.time())

    fingerprint = generate_dpm_fingerprint(
        signature_key=os.environ['ANET_SIGNATURE_KEY'],
        api_login_id=os.environ['ANET_API_LOGIN_ID'],
        amount=amount, sequence=sequence, timestamp=timestamp
    )
    return render(request, 'checkout.html', {
        'fingerprint': fingerprint, 'sequence': sequence,
        'timestamp': timestamp, 'amount': amount,
        'api_login_id': os.environ['ANET_API_LOGIN_ID'],
    })
```

## C# (.NET)

```csharp
using System.Security.Cryptography;
using System.Text;

public static string GenerateDpmFingerprint(
    string signatureKeyHex,
    string apiLoginId,
    string amount,
    int sequence,
    long timestamp)
{
    var data = Encoding.UTF8.GetBytes($"{apiLoginId}^{sequence}^{timestamp}^{amount}^");
    var key  = Convert.FromHexString(signatureKeyHex);
    using var hmac = new HMACSHA512(key);
    return Convert.ToHexString(hmac.ComputeHash(data)).ToLower();
}

// Controller action
public IActionResult Checkout()
{
    var amount    = "49.95";
    var sequence  = new Random().Next(1, 99999);
    var timestamp = DateTimeOffset.UtcNow.ToUnixTimeSeconds();

    ViewBag.Fingerprint = GenerateDpmFingerprint(
        Environment.GetEnvironmentVariable("ANET_SIGNATURE_KEY"),
        Environment.GetEnvironmentVariable("ANET_API_LOGIN_ID"),
        amount, sequence, timestamp);
    ViewBag.Sequence  = sequence;
    ViewBag.Timestamp = timestamp;
    ViewBag.Amount    = amount;
    return View();
}
```

## Ruby

```ruby
require 'openssl'

def generate_dpm_fingerprint(signature_key_hex:, api_login_id:, amount:, sequence:, timestamp:)
  data = "#{api_login_id}^#{sequence}^#{timestamp}^#{amount}^"
  key  = [signature_key_hex].pack('H*')   # hex decode
  OpenSSL::HMAC.hexdigest('SHA512', key, data)
end

# Rails controller
def checkout
  @amount      = '49.95'
  @sequence    = rand(1..99999)
  @timestamp   = Time.now.utc.to_i
  @fingerprint = generate_dpm_fingerprint(
    signature_key_hex: ENV['ANET_SIGNATURE_KEY'],
    api_login_id:      ENV['ANET_API_LOGIN_ID'],
    amount: @amount, sequence: @sequence, timestamp: @timestamp
  )
end
```

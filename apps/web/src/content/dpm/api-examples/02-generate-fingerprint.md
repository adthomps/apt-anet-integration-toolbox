# Generate DPM Fingerprint

This example shows how to generate a fingerprint for Authorize.Net DPM using Node.js. The fingerprint is required for each transaction to ensure security and integrity.

## How It Works
- Use HMAC-MD5 or SHA-512 to generate a fingerprint on your server.
- The fingerprint includes your API Login ID, Transaction Key, amount, sequence, and timestamp.

## Example (Node.js)
```js
const crypto = require('crypto');

function generateFingerprint(apiLoginId, transactionKey, amount, sequence, timestamp) {
  const data = `${apiLoginId}^${sequence}^${timestamp}^${amount}^`;
  return crypto.createHmac('sha512', transactionKey).update(data).digest('hex');
}

// Usage
const fingerprint = generateFingerprint('YOUR_API_LOGIN_ID', 'YOUR_TRANSACTION_KEY', '10.00', '12345', Math.floor(Date.now() / 1000));
console.log(fingerprint);
```

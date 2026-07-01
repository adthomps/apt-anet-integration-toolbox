# AcceptUI – Security

## PCI Scope: SAQ A

AcceptUI achieves **SAQ A** — the lowest PCI compliance tier — because card fields are rendered inside Authorize.net's hosted modal on Authorize.net's domain. Your page never receives card numbers, expiry dates, or CVVs.

## Credential Handling

| Credential | Safe in Browser? | Purpose |
|---|---|---|
| `apiLoginID` (data attribute) | Yes | Identifies the merchant |
| `clientKey` (Public Key, data attribute) | Yes | Used by AcceptUI to tokenize — cannot initiate charges |
| `transactionKey` | **No — server only** | Signs API calls; exposure allows unauthorized charges |

Never put `transactionKey` in any client-side code, HTML attributes, or front-end config files.

## What AcceptUI Protects You From

- Your page never receives raw card number, expiry, or CVV
- Authorize.net serves the payment form fields — your Content Security Policy doesn't need to allow inline card-data handling
- The hosted modal cannot be manipulated by JavaScript on your page

## What You Must Still Do

- Serve your page over **HTTPS**
- Validate amounts and order IDs **server-side** — never trust values from the browser
- Enforce nonce single-use: store `sha256(dataValue)` briefly to prevent replay
- Keep `transactionKey` and `signatureKey` in server-side environment variables only

## Webhook Signature Verification

Every webhook from Authorize.net carries an `X-ANET-Signature` header signed with your **Signature Key**. Always verify it before processing.

```js
function verifyWebhookSignature(rawBody, signature, signatureKey) {
  const hash     = require('crypto').createHmac('sha512', signatureKey).update(rawBody).digest('hex');
  const expected = 'sha512=' + hash;
  return require('crypto').timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}
```

Signature Key location: **Merchant Interface → Account → API Credentials & Keys → Signature Key**

## Content Security Policy

Add `https://js.authorize.net` (production) or `https://jstest.authorize.net` (sandbox) to your CSP `script-src` and `frame-src`:

```http
Content-Security-Policy: script-src 'self' https://js.authorize.net https://jstest.authorize.net;
                         frame-src 'self' https://js.authorize.net https://jstest.authorize.net;
```

# Accept.js – Security

Security requirements and PCI-scope implications for Accept.js.

## PCI Scope: SAQ A-EP

Accept.js moves card data collection to the browser-to-Authorize.net path, but your page still loads and controls the payment form. This qualifies as **SAQ A-EP** — reduced scope compared to full server-side card handling, but not SAQ A.

## Non-Negotiables

- Serve checkout pages over **HTTPS**
- Never log or persist raw payment fields in browser or server logs
- Keep `transactionKey` **server-side only** — never expose it in client-side code
- Treat `opaqueData.dataValue` as sensitive for its replay window (~15 minutes)

## Client Key vs Transaction Key

| Credential | Safe in Browser? | Purpose |
|---|---|---|
| `apiLoginID` | Yes | Identifies the merchant account |
| `clientKey` (Public Key) | Yes | Used by Accept.js to tokenize — cannot initiate charges |
| `transactionKey` | **No — server only** | Used to sign API calls; exposure allows unauthorized charges |

## Nonce Single-Use Enforcement

`opaqueData` is a one-time nonce. Enforce single-use on your server:

```js
// Store hash of used nonces for 20 minutes
const usedNonces = new Map();

function useNonce(dataValue) {
  const hash = crypto.createHash('sha256').update(dataValue).digest('hex');
  if (usedNonces.has(hash)) throw new Error('Nonce already used');
  usedNonces.set(hash, Date.now());
}
```

## Webhook Signature Verification

Every webhook from Authorize.net carries an `X-ANET-Signature` header. **Always verify it** before processing — it proves the event genuinely came from Authorize.net.

```js
function verifyWebhookSignature(rawBody, signature, signatureKey) {
  const hash     = crypto.createHmac('sha512', signatureKey).update(rawBody).digest('hex');
  const expected = 'sha512=' + hash;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}
```

Use your **Signature Key** (not Transaction Key) — find it in:
**Merchant Interface → Account → API Credentials & Keys → Signature Key**

## Additional Guardrails

- Validate amount and order ID **server-side** — never trust amounts from the browser
- Rate-limit your `/api/charge` endpoint to prevent nonce-stuffing attacks
- Set `Content-Security-Policy` to allow only `jstest.authorize.net` or `js.authorize.net` as a script source

# Accept.js – Testing

How to test Accept.js integrations in sandbox — test card numbers, eCheck routing numbers, AVS/CVV trigger values, and common test-specific gotchas to watch for.


## Environment correctness (most common failure)
- Sandbox library: `https://jstest.authorize.net/v1/Accept.js`
- Production library: `https://js.authorize.net/v1/Accept.js`
Credentials must match the environment.

## Test cases
- Successful tokenization (card)
- Failed tokenization (invalid fields)
- HTTPS enforcement (your page must be HTTPS)
- Nonce reuse attempt (should not be reused)
- Nonce expiration (~15 minutes): attempt delayed submission
- Server-side transaction success/failure using opaqueData
- If eCheck enabled: bankData tokenization + transaction request

## Debug rules
- Never log card/bank fields.
- Log only message codes/text and server-side transaction IDs/outcomes.

# Accept.js – FAQ

## Tokenization

**Does Accept.js support both cards and eCheck?**
Yes. Accept.js can tokenize `cardData` or `bankData` and return `opaqueData`.

**How long is the opaqueData nonce valid?**
The nonce is valid for approximately 15 minutes. Submit it to your server and charge immediately.

**Can I reuse an opaqueData nonce?**
No — each nonce is single-use. If `createTransactionRequest` fails, the customer must re-submit their payment details to get a fresh nonce.

## Webhooks

**Do I need webhooks with Accept.js?**
Not strictly required, but strongly recommended. The synchronous `createTransactionRequest` response gives you an immediate result. Webhooks provide the authoritative, durable, signed confirmation — if your server crashes mid-processing or you need to handle retries, the webhook is your safety net.

**Which webhook event fires after a successful Accept.js payment?**
`net.authorize.payment.authcapture.created` for auth+capture transactions. If you authorize-only first, `net.authorize.payment.authorization.created` fires, then `net.authorize.payment.capture.created` when you capture.

**How do I verify that a webhook is genuinely from Authorize.net?**
Verify the `X-ANET-Signature` header using HMAC-SHA512 with your **Signature Key** (not Transaction Key). Find it in Merchant Interface → Account → API Credentials & Keys.

**What if my webhook endpoint was down when the event fired?**
Authorize.net retries failed webhook deliveries automatically. Check your registered webhook configuration for retry behavior.

## Integration

**Is AcceptUI the same as Accept.js?**
AcceptUI is the hosted payment form workflow built on top of Accept.js. Accept.js custom-field integrations use `dispatchData` directly. AcceptUI uses a hosted modal — no custom form fields required.

**What's the difference between Accept.js and Accept Hosted?**
Accept.js keeps your checkout page in control — you collect fields, tokenize, then charge via API. Accept Hosted fully delegates both the payment form AND the transaction to Authorize.net. Accept Hosted is simpler but less customizable.

**Can I use Accept.js with a SPA (React, Vue, Angular)?**
Yes. Load the script via a `<script>` tag in your HTML template and call `Accept.dispatchData()` from your component. The `Accept` global is available after the script loads.

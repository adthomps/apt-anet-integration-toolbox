# AcceptUI – FAQ

## Integration

**Is AcceptUI different from Accept.js?**
AcceptUI is the hosted payment form workflow built on top of Accept.js. With AcceptUI you click a button to open Authorize.net's hosted modal — no custom card fields required. With Accept.js custom fields, you build and style the form yourself.

**What's the PCI scope difference between AcceptUI and Accept.js?**
AcceptUI achieves SAQ A — card fields live on Authorize.net's domain inside the modal. Accept.js custom fields are SAQ A-EP because your page loads and controls the form elements.

**Can I accept eCheck with AcceptUI?**
Yes. Set `data-paymentOptions` on the button to show bank account fields in the modal.

**How long is the opaqueData nonce valid?**
Approximately 15 minutes. Submit it to your server immediately after receiving it in `responseHandler`.

## Webhooks

**Do I need webhooks with AcceptUI?**
Strongly recommended. The `responseHandler` callback and your `createTransactionRequest` response give immediate feedback. Webhooks are the authoritative, durable confirmation — if the customer closes the browser after payment but before your redirect completes, the webhook still fires.

**Which webhook event fires after an AcceptUI payment?**
`net.authorize.payment.authcapture.created` for auth+capture. If you run auth-only first: `net.authorize.payment.authorization.created`, then `net.authorize.payment.capture.created` when you capture later.

**How do I verify a webhook is genuinely from Authorize.net?**
Verify the `X-ANET-Signature` header using HMAC-SHA512 with your **Signature Key** (not Transaction Key). Find it in Merchant Interface → Account → API Credentials & Keys.

**Authorize.net sent the same webhook event twice. What do I do?**
Authorize.net retries on delivery failure. Always deduplicate by `transId` before processing — store processed IDs and skip events you've already handled.

## Troubleshooting

**The AcceptUI popup is being blocked by the browser.**
Ensure the button click triggers the modal synchronously — don't open it from inside an async callback. Most browsers block popups that aren't directly triggered by a user gesture.

**AcceptUI loads in sandbox but not production.**
Confirm you're using `js.authorize.net/v3/AcceptUI.js` (not `jstest.`) for production and that `data-apiLoginID` contains your production API Login ID.

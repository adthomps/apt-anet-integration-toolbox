# Accept Customer – FAQs

## Profile Management

**Q: Can I use Accept Customer for one-time payments?**
No. Accept Customer is for managing stored payment profiles. Use Accept Hosted for checkout and one-time payments.

**Q: What is the difference between a customerProfileId and a customerPaymentProfileId?**
`customerProfileId` is the top-level record that represents the customer. `customerPaymentProfileId` is a stored payment method (card or bank account) belonging to that customer. A customer can have multiple payment profiles under one `customerProfileId`.

**Q: What URL do I POST the token to?**
It depends on the action you want:
- `https://test.authorize.net/customer/manage` — view and manage all profiles
- `https://test.authorize.net/customer/addPayment` — add a new payment method
- `https://test.authorize.net/customer/editPayment` — edit an existing payment method

Replace `test.authorize.net` with `accept.authorize.net` for production.

**Q: How long is the hosted profile token valid?**
Profile tokens are short-lived (15 minutes) and single-use. Generate a fresh token each time the customer opens the profile management page.

**Q: My token request fails with E00007 (User authentication failed). Why?**
The `getHostedProfilePageRequest` requires both API Login ID and Transaction Key to be valid. If you recently rotated credentials, update your environment variables.

## iFrameCommunicator

**Q: My "saved" event never fires. What should I check?**
1. Is `iFrameCommunicatorUrl` pointing to a reachable HTTPS page?
2. Does your communicator page forward messages to the parent window correctly?
3. Is the parent page listening with `window.addEventListener('message', ...)` before the iframe loads?

**Q: Can I use the "saved" event alone to update my database?**
No — the "saved" message is a browser-side signal that can be missed if the user closes the window. Always use profile webhooks as the authoritative source.

## Webhooks

**Q: Which webhook events should I subscribe to for Accept Customer?**
At minimum: `net.authorize.customer.paymentProfile.created` and `net.authorize.customer.paymentProfile.deleted`. Add `updated` and shipping address events if your app tracks those fields.

**Q: Do payment webhooks fire when I charge a saved profile?**
Yes. When you call `createTransactionRequest` with a `customerPaymentProfileId`, Authorize.net fires `net.authorize.payment.authcapture.created` (a payment event, not a profile event) just like any other charge. Wire the same webhook handler you'd use for Accept Hosted.

**Q: How do I get the Signature Key for webhook verification?**
Log in to the Merchant Interface → Account → Security Settings → General Security Settings. The Signature Key is a separate field from the Transaction Key.

**Q: My webhook is receiving events but `X-ANET-Signature` verification fails. What's wrong?**
The most common cause is using the Transaction Key instead of the Signature Key for the HMAC computation. The second most common cause is re-serializing the JSON body before hashing — you must hash the **raw bytes** of the request body exactly as received.

**Q: How do I handle a deleted payment profile webhook?**
Mark or remove the `customerPaymentProfileId` in your database immediately. Attempting to charge a deleted profile returns error E00040 (Record Not Found).

## Charging Saved Profiles

**Q: After a customer saves a profile in Accept Customer, how do I charge them later?**
1. Retrieve the `customerProfileId` and `customerPaymentProfileId` from your database
2. Call `createTransactionRequest` with a `profile` object containing both IDs
3. The transaction fires `net.authorize.payment.authcapture.created` on your webhook endpoint

**Q: Can customers manage profiles without being logged in?**
No. You must authenticate the customer before requesting a profile token. Generating a token without authentication risks exposing one customer's stored payment data to another.

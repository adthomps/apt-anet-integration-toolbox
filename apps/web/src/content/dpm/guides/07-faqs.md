# DPM Frequently Asked Questions

## General

**Is DPM still supported?**
Yes, existing DPM integrations continue to work. However, Authorize.net recommends migrating to Accept.js for new merchant-hosted form integrations.

**What's the difference between DPM and SIM?**
With DPM, you host the payment form — giving you full UI control. With SIM, Authorize.net hosts the payment form. Both use a fingerprint for security and relay response for results, but DPM requires `x_card_num` and `x_exp_date` on your form while SIM does not.

**What's the difference between DPM and Accept.js?**
Both are merchant-hosted forms. DPM uses a direct browser POST to Authorize.net and a server-side relay response. Accept.js tokenizes card data in the browser via JavaScript, returns a nonce to your server, and your server calls the REST API. Accept.js is simpler, more reliable, and doesn't require a relay page.

## Fingerprint

**Why is my fingerprint rejected?**
Most common causes: using Transaction Key instead of Signature Key, not hex-decoding the Signature Key before HMAC, timestamp outside 15 minutes of Authorize.net's clock, or amount mismatch between fingerprint and form field.

**Should I use HMAC-MD5 or HMAC-SHA512?**
Always use HMAC-SHA512 with the Signature Key. HMAC-MD5 is legacy and deprecated. The `x_fp_hash` field accepts SHA512.

**Can I cache the fingerprint?**
No. Generate a fresh fingerprint for every page load. The timestamp makes old fingerprints invalid after 15 minutes.

## Relay Response

**My relay page isn't being called. Why?**
Check: `x_relay_response=TRUE` is in the form, `x_relay_url` is whitelisted in Merchant Interface, and your relay URL is publicly reachable from the internet. Review Event Log in Merchant Interface for POST attempts.

**Can I use cookies in my relay response?**
No. When Authorize.net serves your relay HTML response back to the customer's browser, HTTP headers (including `Set-Cookie`) are replaced. Use URL query parameters or server-side sessions (referenced by a token in the URL) instead.

**What if the relay response is slow?**
Authorize.net times out after 10 seconds. Keep relay logic minimal — validate the signature, save to DB, and redirect. Move fulfillment (email, provisioning) to a webhook handler or queue.

**Do I need `x_relay_always=TRUE`?**
Yes, unless you deliberately want declines and errors to show Authorize.net's own error page. Without `x_relay_always=TRUE`, your relay URL is only called for approvals.

## Security

**Does card data touch my server?**
No. The browser POSTs directly to Authorize.net. Your server generates the fingerprint and handles the relay response, but never sees raw card numbers.

**How do I validate the relay response is really from Authorize.net?**
Verify the `x_SHA2_Hash` field using HMAC-SHA512 with your Signature Key. Never process a relay response without validating this field.

**What PCI level does DPM require?**
SAQ A-EP, because you host the page containing card input fields, even though card data bypasses your server. This is stricter than SAQ A (Accept Hosted) but less strict than SAQ D.

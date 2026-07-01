# Accept Hosted – Troubleshooter

Paste one of these prompts when you hit a specific issue during development or production.

---

## Issue: formToken Rejected or Expired

```
My Accept Hosted integration is returning an error when I submit the formToken to the hosted payment URL. Help me diagnose.

Symptoms: [payment page shows error / page fails to load / blank iframe]
Response from getHostedPaymentPageRequest: [paste the full API response]

Check:
1. Is the formToken being reused? It is single-use and expires after 15 minutes.
2. Is the POST going to the correct sandbox vs production URL?
   - Sandbox hosted page: https://test.authorize.net/payment/payment
   - Production hosted page: https://accept.authorize.net/payment/payment
3. Does the communicatorUrl in hostedPaymentIFrameCommunicatorUrl exactly match a reachable HTTPS page?
4. Are there any special characters in the token that need URL-encoding in the form POST?

Walk me through each check with the response I pasted.
```

---

## Issue: iFrameCommunicator Not Receiving Messages

```
My iFrameCommunicator page is not receiving messages from the Authorize.net iframe.

Symptoms: [transactResponse never fires / resizeWindow not called / cancel not detected]
iFrameCommunicator URL in my settings: [paste your communicatorUrl value]

Check:
1. Is the communicatorUrl hosted over HTTPS and reachable from a browser (test in a new tab)?
2. Does the communicatorUrl domain match what I passed in hostedPaymentIFrameCommunicatorUrl?
3. Is the iframe loaded over HTTPS? Mixed content blocks messages.
4. Does my communicator page use window.parent.postMessage (not window.postMessage)?
5. Am I listening on the parent with window.addEventListener('message', ...) before the iframe loads?

Generate a corrected iFrameCommunicator.html based on these checks.
```

---

## Issue: Webhook Not Firing or Signature Fails

```
My webhook endpoint is either not receiving events or rejecting the signature.

Symptoms: [no POST received / 401 returned / signature mismatch in logs]
My webhook URL: [your endpoint]
Signature verification code: [paste your code]

Check:
1. Is the webhook subscription registered? Provide the curl command to list my subscriptions:
   GET https://api.authorize.net/rest/v1/eventtypes/subscriptions
   (use apitest.authorize.net for sandbox)

2. Is the webhook URL reachable from outside my network? Test with:
   curl -X POST https://my-domain.com/webhooks/authorizenet \
     -H "Content-Type: application/json" -d '{"test":true}'

3. Am I using the Signature Key (found in Account > Security Settings > General Security Settings),
   NOT the Transaction Key?

4. Is my HMAC computation: HMAC-SHA512(rawRequestBody, signatureKey)?
   The header format is: X-ANET-Signature: sha512=<hexdigest> (lowercase hex)

5. Am I reading the raw body bytes (not parsed JSON) for the HMAC input?

Generate corrected signature verification code for my language/framework.
```

---

## Issue: iFrameCommunicator Shows Success But Order Not Fulfilled

```
The hosted payment page shows success to the customer and iFrameCommunicator fires transactResponse,
but my order is not being fulfilled — the webhook handler is not processing the event.

Check:
1. Is my webhook subscription active? List subscriptions and confirm status is active.
2. Is my webhook endpoint returning HTTP 200 within 5 seconds? Authorize.net retries on non-200.
3. Is my endpoint behind authentication or a firewall that blocks Authorize.net's IP range?
4. Is deduplication blocking re-processing? Check if the transId was already logged.
5. Is the webhook handler code reached but throwing an exception before fulfillment?

Walk me through each check and help me add logging to pinpoint where fulfillment breaks.
```

---

## Issue: Accept Hosted Shows in Wrong Mode (iFrame vs Redirect)

```
I want Accept Hosted to display as an embedded iFrame, but it is opening as a full-page redirect (or vice versa).

My current token request settings: [paste your hostedPaymentSettings]

Explain:
1. The difference between iFrame mode and redirect mode in Accept Hosted
2. Which settings control each mode (hostedPaymentReturnOptions, communicatorUrl, form POST target)
3. How to force iFrame mode:
   - Set hostedPaymentIFrameCommunicatorUrl to my communicator page
   - POST to the hosted page URL inside an <iframe> element (not window.location)
4. How to force redirect mode:
   - Omit hostedPaymentIFrameCommunicatorUrl or leave communicatorUrl blank
   - POST via a regular HTML form submit

Update my hostedPaymentSettings for the mode I want.
```

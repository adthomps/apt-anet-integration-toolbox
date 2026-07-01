# Accept Customer – Troubleshooter

Paste one of these prompts when you hit a specific issue.

---

## Issue: getHostedProfilePageRequest Fails (E00007 or E00040)

```
My call to getHostedProfilePageRequest is returning an error.

Error response: [paste full API response including messages array]
Request payload: [paste your request without credentials]

Check:
1. E00007 (User authentication failed) — verify API Login ID and Transaction Key are correct for sandbox vs production
2. E00040 (Record not found) — the customerProfileId does not exist in this environment (sandbox vs production are separate)
3. E00013 (Field invalid) — check that customerProfileId is a string, not an integer
4. Are you using the correct endpoint? Sandbox: https://apitest.authorize.net/xml/v1/request.api

Walk me through the fix.
```

---

## Issue: Hosted Profile Page Does Not Load in iFrame

```
My Accept Customer hosted profile page is not loading in the iFrame, or shows a blank/error page.

Symptoms: [blank iframe / error message / form never appears]
Token request result code: [Ok or Error]
Posted URL: [your hosted page URL]

Check:
1. Is the formToken being URL-encoded in the POST body?
2. Is the POST going to the correct URL for the intended action?
   - Manage: https://test.authorize.net/customer/manage (sandbox)
   - Add payment: https://test.authorize.net/customer/addPayment
   - Edit payment: https://test.authorize.net/customer/editPayment
3. Is the iframe src loading over HTTPS? Mixed content blocks the form.
4. Is the token being reused? It is single-use — generate a fresh token if retrying.

Generate corrected iframe HTML based on these checks.
```

---

## Issue: iFrameCommunicator "saved" Event Never Fires

```
The customer completes the profile form but my parent page never receives the "saved" message.

iFrameCommunicatorUrl value: [your URL]
My listener code: [paste your addEventListener code]

Check:
1. Is iFrameCommunicatorUrl reachable over HTTPS from outside my network?
2. Does my communicator page call window.parent.postMessage (not just window.postMessage)?
3. Am I listening with window.addEventListener('message', ...) BEFORE the iframe loads?
4. Am I validating the origin against https://test.authorize.net or https://accept.authorize.net?
5. Am I parsing event.data as JSON (not using it as a plain string)?

Generate corrected communicator and listener code.
```

---

## Issue: Customer Sees Another User's Payment Profiles

```
A logged-in customer is seeing payment profiles that belong to a different customer.

This is a critical security issue. Check:
1. Is the customerProfileId being retrieved from a session variable tied to the authenticated user,
   or is it coming from a URL parameter / request body that could be tampered with?
2. Is there a race condition in session handling that could swap user context?
3. Is the customerProfileId stored in a shared/global variable instead of per-request scope?
4. Review the code path from user login → customerProfileId lookup → token request.

Show me the correct pattern for safely mapping an authenticated session to a customerProfileId,
and identify where my current code introduces the vulnerability.
```

---

## Issue: Profile Webhook Not Firing or Signature Fails

```
My webhook endpoint is not receiving profile events, or X-ANET-Signature verification fails.

Symptoms: [no POST received / signature mismatch]
Verification code: [paste your code]

Check:
1. Is the webhook subscription registered for profile event types?
   List subscriptions: GET https://apitest.authorize.net/rest/v1/eventtypes/subscriptions

2. Is the endpoint URL publicly reachable? (Use ngrok for local development)

3. Am I using the Signature Key (Account → Security Settings → General Security Settings),
   NOT the Transaction Key?

4. HMAC must be: HMAC-SHA512(rawRequestBody, signatureKey)
   Header format: X-ANET-Signature: sha512=<hexdigest> (lowercase hex)

5. Am I reading raw body bytes before JSON parsing?

Generate corrected signature verification code for my language.
```

---

## Issue: Stale customerPaymentProfileId After Profile Deletion

```
When I try to charge a stored payment profile, I get error E00040 (Record Not Found).

The customerPaymentProfileId I'm using: [your ID]
My DB query to get it: [how you retrieve the profile ID]

This usually means the payment profile was deleted in Authorize.net (by the customer via Accept Customer
or via the API) but your DB was not updated.

Check:
1. Are you subscribed to net.authorize.customer.paymentProfile.deleted?
2. Does your webhook handler invalidate or remove the profileId from your DB on delete events?
3. Could the sandbox vs production environment mismatch cause the ID to be invalid?

Generate the webhook handler code that removes stale payment profile IDs on deletion events,
and add a fallback: before charging, call getCustomerPaymentProfileRequest to verify the profile
still exists.
```

---

## Issue: Edit Payment Flow Missing profileId

```
When a customer tries to edit an existing payment method, the hosted form loads but does not
pre-populate the existing card details.

This usually means paymentProfileId is missing from the token request.

Check:
1. Is paymentProfileId included in hostedProfileSettings when calling getHostedProfilePageRequest?
2. Are you posting to the correct edit URL: https://test.authorize.net/customer/editPayment?
3. Does the paymentProfileId belong to the same customerProfileId in the token request?

Show me the correct getHostedProfilePageRequest payload for an edit flow.
```

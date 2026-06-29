# Simple Checkout Troubleshooter Prompts

---

## Button Click Does Nothing or Shows a Blank Page

```
My Simple Checkout button isn't working — clicking it goes to a blank page or does nothing.

My snippet:
[paste your form HTML here]

Help me debug:
1. Check that x_show_form is set to exactly "PAYMENT_FORM" (not "payment_form" or missing)
2. Verify the form action URL is correct for my environment:
   - Production: https://secure2.authorize.net/order/simple
   - Sandbox: https://test.authorize.net/order/simple
3. Check browser console for JavaScript errors or Content Security Policy violations
4. Confirm x_login matches the API Login ID in the Merchant Interface where I created the button
5. Test whether the form submits if I temporarily remove all hidden fields except x_login and x_show_form
```

---

## "The merchant login ID or password is invalid"

```
My Simple Checkout payment form is showing: "The merchant login ID or password is invalid."

Diagnose this:
1. Is the x_login value in my snippet the correct API Login ID for this environment?
   - Production login IDs and sandbox login IDs are different
   - Find the correct value in: Merchant Interface → Account → API Credentials & Keys → API Login ID
2. Am I pointing to the correct endpoint?
   - If using sandbox credentials → form action must be https://test.authorize.net/order/simple
   - If using production credentials → form action must be https://secure2.authorize.net/order/simple
3. Does the button still exist in the Merchant Interface, or was it deleted?
4. Is Simple Checkout enabled on the account? Check: Account → Settings → Payment Form → Simple Checkout

My snippet:
[paste your form HTML]
My environment: [sandbox / production]
```

---

## Customer Not Redirected After Payment

```
My Simple Checkout payment goes through (I receive the confirmation email) but the customer is NOT redirected to my thank-you page.

My current x_receipt_link_url value: [paste URL]

Debug checklist:
1. Is the URL a valid HTTPS URL? (HTTP won't work in production; localhost HTTP is ok for testing)
2. Does the URL load successfully in a browser? Test it directly.
3. Does the URL contain any unencoded special characters (&, ?, =) that might break the redirect?
4. Some accounts require the redirect URL to be whitelisted — check the button settings in the Merchant Interface
5. Is the button in the same Merchant Interface account I'm logged into? A different account's button may have different settings.

If the URL looks correct:
- Log in to the Merchant Interface
- Edit the button
- Remove and re-enter the Receipt Link URL
- Save and regenerate the snippet
```

---

## Payment Succeeds in Sandbox but Fails in Production

```
My Simple Checkout button works in sandbox but gets an error in production.

Symptoms: [describe — e.g., "invalid login", "form doesn't load", "card declined immediately"]

Check:
1. Are you using production credentials (not sandbox) in the production snippet?
   - Sandbox login IDs start with a different prefix than production
2. Is Simple Checkout enabled on the production account?
   - It may be enabled in sandbox but not production
   - Check: account.authorize.net → Account → Settings → Payment Form → Simple Checkout
3. Is the form action pointing to secure2.authorize.net (not test.authorize.net)?
4. Does the production account have the same button configured?
   - Buttons are not synced between sandbox and production — you must create them separately

My production snippet:
[paste]
My sandbox snippet (that works):
[paste]
```

---

## Content Security Policy Blocking the Button

```
My Simple Checkout button is on a page with a Content-Security-Policy header. The button click doesn't submit the form. The browser console shows a CSP violation.

Fix my CSP to allow the Simple Checkout form submission.

My current CSP header:
[paste your current Content-Security-Policy header value]

Required additions:
- form-action: must include https://secure2.authorize.net (production) and/or https://test.authorize.net (sandbox)

Generate the corrected Content-Security-Policy header value, and show me how to add it in:
- [nginx / Apache / Express / Next.js / Cloudflare Workers / other]
```

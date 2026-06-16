Accept Hosted — Complete Modern Technical Guide

Fully hosted checkout and receipt experience for Authorize.net

1. What Accept Hosted Is (and Is Not)

Accept Hosted is Authorize.net’s fully hosted payment page solution.
Authorize.net renders the entire checkout experience (payment form, validation, and optional receipt), while your site initiates the flow using a short-lived token.

Accept Hosted does:

Host the entire payment form

Collect and validate card/bank data

Optionally display the receipt

Create the transaction on Authorize.net’s side

Minimize PCI scope (commonly SAQ-A)

Accept Hosted does NOT:

Store customer profiles (use Accept Customer / CIM)

Automatically notify your system of success/failure

Replace server-side order validation

Eliminate the need for reconciliation (webhooks/reporting)

Accept Hosted is about maximum safety and simplicity, not UI control.

2. Where Accept Hosted Fits in the Ecosystem
Method	Checkout UI	Who Creates Transaction	Typical PCI Posture
Accept.js	Your page	You	SAQ A-EP
AcceptUI	Hosted lightbox	You	SAQ-A (often)
Accept Hosted	Fully hosted	Authorize.net	SAQ-A
Accept Customer	Hosted profile mgmt	CIM APIs	SAQ-A

If you want least risk, least code, least PCI exposure, Accept Hosted is the default recommendation.

3. Security Model (Why Accept Hosted Is Safer)
Credential separation
Credential	Where it lives
API Login ID	Server
Transaction Key	Server
Hosted Payment Token	Client (short-lived)

Your site never:

Handles PAN, CVV, routing, or account numbers

Receives raw payment data

Performs client-side tokenization

4. High-Level Flow
Merchant Server
 ├─ Build getHostedPaymentPageRequest
 ├─ Receive hosted payment token
 └─ Render POST to hosted page
        ↓
Authorize.net Hosted Page
 ├─ Collect payment info
 ├─ Validate and process transaction
 ├─ Display receipt (optional)
 └─ Redirect or iframe message
        ↓
Merchant System
 ├─ Browser return (optional)
 ├─ Webhook / reporting confirmation
 └─ Fulfillment / reconciliation

5. Environments & URLs
API Endpoint (Token Request)

Sandbox: https://apitest.authorize.net/xml/v1/request.api

Production: https://api.authorize.net/xml/v1/request.api

Hosted Payment Page

Sandbox: https://test.authorize.net/payment/payment

Production: https://accept.authorize.net/payment/payment

6. Core API Call — getHostedPaymentPageRequest

This call generates the token that launches the hosted checkout.

Minimal JSON Request (Recommended Baseline)
{
  "getHostedPaymentPageRequest": {
    "merchantAuthentication": {
      "name": "{{API_LOGIN_ID}}",
      "transactionKey": "{{TRANSACTION_KEY}}"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "99.99",
      "customer": {
        "email": "customer@example.com"
      }
    },
    "hostedPaymentSettings": {
      "setting": [
        {
          "settingName": "hostedPaymentReturnOptions",
          "settingValue": "{\"showReceipt\":true,\"url\":\"https://example.com/receipt\"}"
        },
        {
          "settingName": "hostedPaymentButtonOptions",
          "settingValue": "{\"text\":\"Pay Now\"}"
        }
      ]
    }
  }
}

Response (Shape)
{
  "token": "HOSTED_PAYMENT_PAGE_TOKEN",
  "messages": {
    "resultCode": "Ok"
  }
}


Token lifetime: ~15 minutes
Tokens are single-use.

7. Displaying the Hosted Payment Page
Option A — Full Redirect (Simplest, Recommended)
<form method="post" action="https://test.authorize.net/payment/payment">
  <input type="hidden" name="token" value="HOSTED_PAYMENT_PAGE_TOKEN" />
  <button type="submit">Pay</button>
</form>

Option B — JavaScript Redirect (SPA Friendly)
const form = document.createElement("form");
form.method = "POST";
form.action = "https://test.authorize.net/payment/payment";

const token = document.createElement("input");
token.type = "hidden";
token.name = "token";
token.value = "HOSTED_PAYMENT_PAGE_TOKEN";

form.appendChild(token);
document.body.appendChild(form);
form.submit();

8. iFrame / Lightbox Mode (Advanced)
When to use it

You need checkout embedded in your site

You can support HTTPS + cross-window messaging

Required hosted setting
{
  "settingName": "hostedPaymentIFrameCommunicatorUrl",
  "settingValue": "{\"url\":\"https://example.com/iFrameCommunicator.html\"}"
}

iFrame Communicator (Hosted on Your Domain)
<!DOCTYPE html>
<html>
<head>
<script>
function receiveMessage(event) {
  if (event && event.data) {
    window.parent.postMessage(event.data, "*");
  }
}
window.addEventListener("message", receiveMessage, false);
</script>
</head>
<body></body>
</html>

Messages you may receive

Resize recommendations

Transaction completed

Cancelled

In iframe mode, do not rely solely on browser messages for fulfillment.

9. Return URLs vs Reality
Browser Return

Used for UX only

Not guaranteed (user may close tab)

Does not always include transaction details

Authoritative Confirmation

You must use one of:

Webhooks

Transaction Reporting APIs

Daily settlement reports

10. Webhooks (Strongly Recommended)
Example Event Payload (Shape)
{
  "notificationId": "abc123",
  "eventType": "net.authorize.payment.authcapture.created",
  "eventDate": "2024-01-15T10:30:00Z",
  "payload": {
    "responseCode": 1,
    "transId": "123456789",
    "invoiceNumber": "INV-001",
    "accountType": "Visa",
    "accountNumber": "XXXX1111"
  }
}

Best Practices

Verify authenticity

Deduplicate via notificationId

Treat webhook as source of truth

Handle delayed events gracefully

11. Common Hosted Payment Settings (Practical)
Setting	Purpose
hostedPaymentReturnOptions	Control receipt + return URL
hostedPaymentButtonOptions	Button text
hostedPaymentOrderOptions	Invoice/order display
hostedPaymentIFrameCommunicatorUrl	Required for iframe
hostedPaymentBillingAddressOptions	Control address fields

Avoid over-customization early; defaults are safer.

12. Common Failure Patterns (Hard Truths)
❌ “We didn’t get a success callback”

Browser redirects are not reliable

Use webhooks or reporting

❌ “Transactions go through but orders aren’t fulfilled”

No server reconciliation logic

Fulfillment triggered too early

❌ “Token expired”

Token reused or delayed submission

❌ “Iframe works locally but not prod”

Communicator not HTTPS

Domain mismatch

13. PCI & Compliance Reality

Accept Hosted:

Keeps your site out of sensitive data flow

Commonly aligns with SAQ-A

Still requires:

HTTPS

Secure server handling

Proper credential storage

If PCI simplicity is the goal, Accept Hosted is the safest choice.

14. When NOT to Use Accept Hosted

Do not use Accept Hosted if:

You need full checkout UI control

You want inline validation UX

You need to store payment methods (use Accept Customer)

You require immediate transaction details client-side

15. Production Readiness Checklist

 Correct sandbox vs production URLs

 Token generated server-side only

 HTTPS everywhere

 Webhooks or reporting implemented

 No fulfillment on browser return alone

 Token used once

 Error handling for declined/held transactions

16. Final Guidance

Accept Hosted is the lowest-risk, lowest-maintenance integration Authorize.net offers.

If:

You want speed → Accept Hosted

You want control → AcceptUI / Accept.js

You want stored profiles → Accept Customer

Trying to make Accept Hosted behave like Accept.js is a mistake.
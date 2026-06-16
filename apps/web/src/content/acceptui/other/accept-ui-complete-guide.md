AcceptUI — Complete Modern Technical Guide

Hosted payment information form built on Accept.js

1. What AcceptUI Is (and Is Not)

AcceptUI is a hosted payment information form built on top of Accept.js.
Instead of you rendering card/bank input fields, Authorize.net hosts the sensitive fields in a lightbox / modal, and returns a one-time-use payment nonce (opaqueData) to your page.

AcceptUI does:

Collect card and/or bank account data in a hosted UI

Return a short-lived opaqueData token

Keep raw payment fields off your page

Support SAQ-A–friendly architectures

AcceptUI does NOT:

Create transactions

Store customer payment methods

Replace server-side validation

Eliminate PCI responsibility entirely

AcceptUI is about secure collection, not payment processing.

2. Where AcceptUI Fits in the Ecosystem
Method	UI Ownership	Who Collects Card Data	Who Creates Transaction
Accept.js (custom fields)	You	You	You
AcceptUI	Hybrid	Authorize.net	You
Accept Hosted	Fully hosted	Authorize.net	Authorize.net
Accept Customer	Hosted profile mgmt	Authorize.net	CIM APIs

AcceptUI gives you checkout page control without handling sensitive inputs.

3. Security Model (Read Before Implementing)
Credential separation (mandatory)
Credential	Where it lives
API Login ID	Client (AcceptUI auth)
Public Client Key	Client
Transaction Key	Server only

If your Transaction Key appears in the browser, the implementation is invalid.

Data handling rules

Your page never receives PAN, CVV, routing, or account numbers

Treat opaqueData.dataValue as sensitive (short replay window)

Enforce HTTPS everywhere

Tokenize → submit → transact immediately

4. High-Level Flow
Browser
 ├─ User clicks Pay
 ├─ AcceptUI lightbox opens
 ├─ User enters payment info (hosted)
 ├─ AcceptUI returns opaqueData
 └─ opaqueData submitted to server
        ↓
Server
 ├─ Validate order + amount
 ├─ createTransactionRequest (opaqueData)
 └─ Fulfill or reject

5. Environment Setup
AcceptUI Script URLs

Sandbox

<script src="https://jstest.authorize.net/v3/AcceptUI.js" charset="utf-8"></script>


Production

<script src="https://js.authorize.net/v3/AcceptUI.js" charset="utf-8"></script>


The script must load after the AcceptUI button exists in the DOM.

6. Required Credentials

AcceptUI requires:

API Login ID

Public Client Key

Getting the Public Client Key

Merchant Interface
Account → Settings → Security Settings → General Security Settings

Or via API: getMerchantDetailsRequest

The Public Client Key is safe to expose client-side. It cannot initiate transactions.

7. Client-Side Implementation (Canonical Pattern)
Minimal Form + AcceptUI Button
<form id="paymentForm" method="POST" action="/api/charge">
  <input type="hidden" name="dataDescriptor" id="dataDescriptor" />
  <input type="hidden" name="dataValue" id="dataValue" />

  <button type="button"
    class="AcceptUI"
    data-apiLoginID="YOUR_API_LOGIN_ID"
    data-clientKey="YOUR_PUBLIC_CLIENT_KEY"
    data-responseHandler="responseHandler"
    data-acceptUIFormBtnTxt="Submit Payment"
    data-acceptUIFormHeaderTxt="Payment Information">
    Pay Now
  </button>
</form>


This button:

Launches the hosted payment form

Never exposes sensitive fields to your page

8. AcceptUI Configuration Options (What Actually Matters)
Billing Address Options
data-billingAddressOptions='{"show":true,"required":false}'


Controls:

Name

Postal code (ZIP)

Payment Options
data-paymentOptions='{"showCreditCard":true,"showBankAccount":false}'


Supported:

Credit cards

Bank accounts (eCheck)

UX Text
data-acceptUIFormBtnTxt="Pay"
data-acceptUIFormHeaderTxt="Secure Checkout"

9. Response Handling (Critical)
Required responseHandler
<script>
function responseHandler(response) {
  if (response.messages.resultCode === "Error") {
    response.messages.message.forEach(m => {
      console.warn(m.code + ": " + m.text);
    });
    return;
  }

  document.getElementById("dataDescriptor").value =
    response.opaqueData.dataDescriptor;

  document.getElementById("dataValue").value =
    response.opaqueData.dataValue;

  document.getElementById("paymentForm").submit();
}
</script>

What You Receive

opaqueData.dataDescriptor

opaqueData.dataValue (nonce, ~15 minutes)

Optionally (display-only):

Masked card number

Expiration date

BIN

10. Server-Side Transaction Creation
JSON Example (createTransactionRequest)
{
  "createTransactionRequest": {
    "merchantAuthentication": {
      "name": "{{API_LOGIN_ID}}",
      "transactionKey": "{{TRANSACTION_KEY}}"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "29.99",
      "payment": {
        "opaqueData": {
          "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
          "dataValue": "{{OPAQUE_DATA_VALUE}}"
        }
      }
    }
  }
}

Server Guardrails (Strongly Recommended)

Validate amount and order ID server-side

Reject missing or reused nonces

Enforce short expiration window

Log only result codes + transaction IDs

11. AVS ZIP Precedence (Common Gotcha)

If ZIP is:

Collected in AcceptUI and

Sent again in createTransactionRequest

➡ The server-side ZIP takes precedence for AVS.

Pick one source of truth.

12. Error Codes You Will See
Code	Meaning	Fix
I_WC_01	Success	Submit nonce
E_WC_01	Script not from CDN	Use official CDN
E_WC_02	HTTPS required	Enforce HTTPS
E_WC_04	Missing fields	Validate config
E_WC_18	Client Key missing	Provide publicClientKey
E_WC_21	Invalid auth values	Fix env mismatch
13. Common Failure Patterns (Reality)
❌ “The modal opens but nothing happens”

responseHandler missing or misnamed

❌ “Works in sandbox, fails in prod”

Wrong script URL or wrong client key

❌ “We don’t get card data back”

That’s the point. Use opaqueData.

❌ “Random declines”

Nonce reused or expired

AVS ZIP mismatch

14. PCI & Compliance Reality

AcceptUI:

Keeps PAN off your page

Supports SAQ-A patterns

Still requires PCI awareness and controls

If you don’t want any client-side complexity, use Accept Hosted instead.

15. When AcceptUI Is the Wrong Choice

Do not use AcceptUI if:

You want a fully hosted checkout + receipt

You don’t want any client-side JS logic

You need stored profiles (use Accept Customer)

16. Production Readiness Checklist

 HTTPS enforced

 Correct script URL per environment

 Public Client Key configured

 responseHandler implemented

 Server validates amount/order

 Nonce used once and quickly

 No sensitive logging

 Monitoring on transaction responses

17. Final Guidance

AcceptUI is the sweet spot between:

Full control (Accept.js)

Full hosting (Accept Hosted)

But it’s still a tokenization flow, not a payment flow.

If you skip the server discipline, you will get burned.

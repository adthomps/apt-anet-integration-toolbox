Accept.js — Complete Modern Technical Guide

Client-side tokenization for secure Authorize.net integrations

1. What Accept.js Is (and What It Is Not)

Accept.js is Authorize.net’s client-side tokenization library. It converts sensitive payment data into a one-time-use token (opaqueData) so your server can create transactions without ever receiving raw card or bank account data.

Accept.js does:

Tokenize card or bank account (eCheck) data in the browser

Return a short-lived nonce (opaqueData)

Reduce PCI scope when implemented correctly

Accept.js does NOT:

Create transactions

Store payment methods

Replace server-side validation

Eliminate PCI responsibilities entirely

Accept.js is about secure data collection, not payment processing.

2. Where Accept.js Fits in the Authorize.net Ecosystem
Method	UI	Tokenization	Transaction Created By
Accept.js (custom fields)	Your form	Yes	Your server
AcceptUI	Hosted lightbox	Yes	Your server
Accept Hosted	Fully hosted checkout	No (token only)	Authorize.net
Accept Customer	Hosted profile mgmt	No	CIM APIs

AcceptUI is built on Accept.js, but this guide focuses only on custom-field Accept.js usage.

3. Security Model (Read This Before Coding)
Credential separation (non-negotiable)
Credential	Location
API Login ID	Client (Accept.js auth)
Public Client Key	Client
Transaction Key	Server only

If your Transaction Key touches the browser, your implementation is broken.

Data handling rules

Never log card number, CVV, routing number, or account number

Treat opaqueData.dataValue as sensitive (short replay window)

Use HTTPS everywhere

Tokenize → submit → transact immediately

4. High-Level Flow
Browser
 ├─ User enters payment data
 ├─ Accept.js tokenizes data
 ├─ opaqueData returned
 └─ opaqueData POSTed to server
        ↓
Server
 ├─ Validate order + amount
 ├─ createTransactionRequest (opaqueData)
 └─ Handle response / fulfill order

5. Environment Setup
Accept.js library URLs

Sandbox

<script src="https://jstest.authorize.net/v1/Accept.js"></script>


Production

<script src="https://js.authorize.net/v1/Accept.js"></script>


Environment mismatch is the #1 cause of Accept.js failures.

6. Client-Side Implementation (Card Payments)
Example HTML Form (Minimal)
<form id="paymentForm" method="POST" action="/api/charge">
  <input type="text" id="cardNumber" placeholder="Card Number" autocomplete="cc-number" />
  <input type="text" id="expMonth" placeholder="MM" autocomplete="cc-exp-month" />
  <input type="text" id="expYear" placeholder="YYYY" autocomplete="cc-exp-year" />
  <input type="password" id="cardCode" placeholder="CVV" autocomplete="cc-csc" />

  <input type="hidden" name="dataDescriptor" id="dataDescriptor" />
  <input type="hidden" name="dataValue" id="dataValue" />

  <button type="button" onclick="tokenize()">Pay</button>
</form>

Tokenization Call (Accept.dispatchData)
<script>
function tokenize() {
  const authData = {
    apiLoginID: "YOUR_API_LOGIN_ID",
    clientKey: "YOUR_PUBLIC_CLIENT_KEY"
  };

  const cardData = {
    cardNumber: document.getElementById("cardNumber").value,
    month: document.getElementById("expMonth").value,
    year: document.getElementById("expYear").value,
    cardCode: document.getElementById("cardCode").value
  };

  Accept.dispatchData({ authData, cardData }, responseHandler);
}
</script>

7. Handling the Accept.js Response
Response Handler (Required)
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

What You Get

opaqueData.dataDescriptor

opaqueData.dataValue (nonce, ~15 minutes)

You never get the PAN, CVV, or routing number.

8. Server-Side Transaction Creation
JSON Example (createTransactionRequest)
{
  "createTransactionRequest": {
    "merchantAuthentication": {
      "name": "{{API_LOGIN_ID}}",
      "transactionKey": "{{TRANSACTION_KEY}}"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "49.99",
      "payment": {
        "opaqueData": {
          "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
          "dataValue": "{{OPAQUE_DATA_VALUE}}"
        }
      },
      "order": {
        "invoiceNumber": "INV-1002",
        "description": "Example order"
      }
    }
  }
}

Server-Side Guardrails (Strongly Recommended)

Validate amount and order server-side

Reject missing descriptor/value

Enforce single-use nonce (short cache)

Log only response codes + transaction ID

9. eCheck (Bank Account) Tokenization
Bank Data Dispatch
const bankData = {
  accountType: "checking",
  routingNumber: "121042882",
  accountNumber: "123456789",
  nameOnAccount: "Jane Doe",
  echeckType: "WEB"
};

Accept.dispatchData({ authData, bankData }, responseHandler);


Server-side usage is identical: use opaqueData in the transaction request.

10. Error Codes You’ll Actually See
Code	Meaning	Fix
E_WC_01	Script not loaded from CDN	Use official CDN
E_WC_02	HTTPS required	Serve page over HTTPS
E_WC_04	Missing fields	Validate form before dispatch
E_WC_10	Invalid API Login ID	Check environment
E_WC_18	Client Key required	Provide Public Client Key
E_WC_21	Invalid auth values	Mismatched credentials
11. Common Failure Patterns (Hard Truths)
❌ “It tokenizes but the transaction fails”

You forgot to use opaqueData in createTransactionRequest.

❌ “It works in sandbox but not prod”

Wrong script URL or wrong credentials.

❌ “We’re still getting card data on the server”

Your form submits before tokenization or you didn’t block raw fields.

❌ “Random declines”

ZIP precedence mismatch or reused nonce.

12. PCI & Compliance Reality Check

Accept.js:

Reduces PCI scope

Does NOT remove PCI responsibility

Still requires SAQ alignment with your QSA

If you don’t want custom fields, AcceptUI or Accept Hosted is safer.

13. When NOT to Use Accept.js

Do not use Accept.js if:

You don’t want to handle validation logic

You want a fully hosted checkout

You don’t have strong frontend engineering controls

Use AcceptUI or Accept Hosted instead.

14. Production Readiness Checklist

 HTTPS enforced

 Sandbox/prod environments separated

 No raw payment logging

 Nonce single-use enforced

 Server-side amount validation

 Error messages user-safe

 Monitoring on transaction response codes

15. Final Guidance

Accept.js is powerful — but unforgiving.

If you want maximum control, use it correctly.
If you want maximum safety, use AcceptUI or Accept Hosted.

There is no middle ground.

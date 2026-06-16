Accept Customer — Complete Modern Technical Guide

Hosted customer profile and payment method management for Authorize.net

1. What Accept Customer Is (and Is Not)

Accept Customer is Authorize.net’s hosted customer profile management experience.
It lets customers add, edit, and manage stored payment methods and shipping addresses using Authorize.net–hosted pages, while your application continues to use the Customer Information Manager (CIM) APIs behind the scenes.

Accept Customer does:

Host secure UX for managing stored payment methods

Support cards and bank accounts (eCheck)

Work with Customer Profiles (CIM)

Keep sensitive data off your site

Commonly align with SAQ-A PCI posture

Accept Customer does NOT:

Process one-time checkout payments

Automatically create transactions

Replace CIM APIs

Eliminate the need for customer identity controls

Accept Customer is about profile management, not checkout.

2. Where Accept Customer Fits in the Ecosystem
Method	Primary Purpose	Who Hosts UI	Who Creates Transactions
Accept Hosted	One-time checkout	Authorize.net	Authorize.net
AcceptUI	Tokenized checkout	Hybrid	Merchant
Accept.js	Custom tokenization	Merchant	Merchant
Accept Customer	Profile management	Authorize.net	Merchant (via CIM)

Accept Customer is most often used for:

Subscription setups

Saved cards for future charges

Account portals (“My Wallet”, “Saved Payments”)

3. Security Model (Critical)
Identity is non-negotiable

Accept Customer is only safe if you correctly identify the customer.

Your system must:

Authenticate the user (login/session)

Reliably map that user to exactly one customerProfileId

Never allow profile IDs to be guessed or swapped

If this mapping is wrong, customers can see or edit other customers’ stored payment methods.

Credential separation
Credential	Where it lives
API Login ID	Server
Transaction Key	Server
Hosted Profile Token	Client (short-lived)
4. High-Level Flow
Merchant System
 ├─ Authenticate customer
 ├─ Create or retrieve customerProfileId (CIM)
 ├─ getHostedProfilePageRequest (token)
 └─ POST token to hosted profile page
        ↓
Authorize.net Hosted Profile Page
 ├─ Customer adds/edits payment or shipping info
 ├─ Data stored in CIM
 └─ Browser returns / iframe message
        ↓
Merchant System
 ├─ Call CIM APIs to read updated profiles
 └─ Persist paymentProfileId / shippingAddressId

5. Prerequisites

Before using Accept Customer, you must have:

An Authorize.net account

CIM enabled

A customer authentication system (login/session)

A data store for:

customerProfileId

customerPaymentProfileId

customerAddressId

6. Creating or Retrieving the Customer Profile (CIM)
First-time customer

Call:

createCustomerProfileRequest

Store:

customerProfileId

Returning customer

Load:

Existing customerProfileId from your database

Do not create a new customer profile every time. One customer = one profile.

7. Core API Call — getHostedProfilePageRequest

This call generates the token that launches the hosted profile page.

Minimal JSON Request
{
  "getHostedProfilePageRequest": {
    "merchantAuthentication": {
      "name": "{{API_LOGIN_ID}}",
      "transactionKey": "{{TRANSACTION_KEY}}"
    },
    "customerProfileId": "{{CUSTOMER_PROFILE_ID}}",
    "hostedProfileSettings": {
      "setting": [
        {
          "settingName": "hostedProfileReturnUrl",
          "settingValue": "https://example.com/profile/return"
        },
        {
          "settingName": "hostedProfileReturnUrlText",
          "settingValue": "Continue"
        }
      ]
    }
  }
}

Response (Shape)
{
  "token": "HOSTED_PROFILE_PAGE_TOKEN",
  "messages": {
    "resultCode": "Ok"
  }
}


Token lifetime: ~15 minutes
Token usage: single-use

8. Hosted Profile Page URLs
Production

Manage Profiles
https://accept.authorize.net/customer/manage

Add Payment
https://accept.authorize.net/customer/addPayment

Add Shipping
https://accept.authorize.net/customer/addShipping

Edit Payment
https://accept.authorize.net/customer/editPayment

Edit Shipping
https://accept.authorize.net/customer/editShipping

Sandbox

Replace accept.authorize.net with test.authorize.net.

9. Displaying the Hosted Profile Page
Manage Profiles (Default)
<form method="post" action="https://test.authorize.net/customer/manage">
  <input type="hidden" name="token" value="HOSTED_PROFILE_PAGE_TOKEN" />
  <button type="submit">Manage my payment methods</button>
</form>

Edit a Specific Payment Profile
<form method="post" action="https://test.authorize.net/customer/editPayment">
  <input type="hidden" name="token" value="HOSTED_PROFILE_PAGE_TOKEN" />
  <input type="hidden" name="paymentProfileId" value="PAYMENT_PROFILE_ID" />
  <button type="submit">Edit card</button>
</form>


Edit flows require the relevant profile ID.

10. iFrame / Lightbox Mode (Advanced)
When to use

Account portals

Embedded profile management

SPA applications

Required setting
{
  "settingName": "hostedProfileIFrameCommunicatorUrl",
  "settingValue": "https://example.com/iFrameCommunicator.html"
}

Communicator Page (Hosted on Your Domain)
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

Resize instructions

Changes saved

Cancelled

“Changes saved” is not data. You must fetch profiles via CIM.

11. Validation Mode (Biggest Gotcha)
hostedProfileValidationMode
Mode	What It Does	Impact
liveMode	Runs auth/void validation	Billing address required
testMode	Field validation only	No billing address required

If you:

Enable liveMode

Do not collect billing address

➡ Profile creation will fail.

12. After the Customer Saves Changes (Critical Step)

Accept Customer does not push profile data to you.

You must:

Detect completion (redirect or iframe message)

Call CIM APIs:

getCustomerProfile

getCustomerPaymentProfile

Persist:

paymentProfileId

shippingAddressId

This step is mandatory for future charges.

13. Common Failure Patterns (Hard Truths)
❌ “Customer added a card but we can’t charge it”

You never fetched the updated payment profile from CIM.

❌ “Edit Payment opens but errors”

Missing paymentProfileId in POST.

❌ “Works in sandbox, breaks in prod”

Wrong hosted URL or wrong credentials.

❌ “Profiles fail silently”

Validation mode mismatch (liveMode without billing address).

14. PCI & Compliance Reality

Accept Customer:

Keeps sensitive data off your site

Commonly aligns with SAQ-A

Still requires:

HTTPS

Secure session handling

Proper credential storage

Correct customer identity enforcement

PCI safety depends on your auth model, not just the hosted page.

15. When NOT to Use Accept Customer

Do not use Accept Customer if:

You need a one-time checkout (use Accept Hosted)

You want to fully control payment UI (use Accept.js / AcceptUI)

You don’t have user authentication

You don’t plan to store profile IDs

16. Production Readiness Checklist

 Customer login enforced

 customerProfileId stored and mapped correctly

 Correct hosted URL per flow

 Validation mode understood

 CIM read-back after save

 HTTPS everywhere

 No sensitive logging

 Profile IDs stored securely

17. Final Guidance

Accept Customer is not optional glue—it’s a CIM UX layer.

If:

You skip identity enforcement → security risk

You skip CIM read-back → broken billing

You treat it like checkout → wrong tool

Used correctly, Accept Customer is the cleanest way to manage stored payment methods on Authorize.net.
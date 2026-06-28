---
title: "Merchant Guide — Accept Hosted"
type: "merchant"
audience: ["merchant"]
method: "AcceptHosted"
tags: ["accepthosted", "saq-a", "hosted"]
draft: false
---

# Merchant Guide — Accept Hosted

Business-level overview of Accept Hosted: what it is, why it reduces PCI burden to SAQ A, how the payment flow works non-technically, card type support, and next steps for your team.


## What It Is

Accept Hosted is Authorize.net's fully managed checkout solution. Authorize.net handles the entire payment form — your customers enter card details on Authorize.net's servers, not yours. You never see raw card data.

## Why Use Accept Hosted

**Lowest PCI burden available.** Because card data is collected entirely on Authorize.net's servers, you qualify for SAQ A compliance — the simplest PCI assessment, with no requirement to scan your servers for card data.

**Fastest path to live.** Your developers request a session token, embed a form, and you're accepting payments. No custom card UI, no tokenization logic on your frontend.

**Authorize.net handles declines and retries.** Validation errors, card declines, and retry prompts appear inside the hosted form. Your customers can fix and re-submit without leaving checkout.

## How It Works (Non-Technical)

1. Customer clicks "Pay" on your checkout page.
2. Your server creates a secure checkout session with Authorize.net.
3. The customer enters their payment details on Authorize.net's hosted form — embedded in your page or as a full-page redirect.
4. Authorize.net processes the payment.
5. Your site receives a transaction confirmation and shows a receipt.

## What You Need to Get Started

- An Authorize.net merchant account (sandbox for testing, production for live)
- API Login ID and Transaction Key — generate in Merchant Interface under Account → API Credentials
- An HTTPS website (required for the embedded iframe option)
- A developer to set up the server-side token request and handle the response

## Operational Considerations

**Card types supported:** Visa, Mastercard, American Express, Discover, and eCheck (bank account) if enabled on your gateway.

**eCheck:** Requires eCheck.Net to be enabled on your Authorize.net account. Contact your account manager or enable in Merchant Interface.

**Recurring billing:** Accept Hosted can save customer payment methods to Customer Information Manager (CIM). Combine with Automated Recurring Billing (ARB) for subscriptions.

**Refunds and voids:** Handled through Merchant Interface or the API after the transaction is captured. Accept Hosted only handles the initial payment.

**Receipts:** Authorize.net can display a hosted receipt page, or you can redirect customers to your own confirmation page.

## Compliance Posture

Accept Hosted keeps you at **SAQ A** — the minimum PCI compliance burden — because:
- Card numbers, CVVs, and bank account details are entered directly on Authorize.net's servers
- Your site only receives a transaction ID and status after payment
- No card data flows through your servers at any point

> Always implement correctly: never log the session token or pass raw payment data through your servers.

## Frequently Asked Questions

**Do we ever see card numbers?**
No. Only a transaction ID and status are returned to your site.

**Can we customize the form's look?**
You can set a background/accent color and payment button text. For full UI control, consider Accept UI or Accept.js instead.

**What happens if a payment fails?**
The customer sees the error inside the hosted form and can retry without leaving checkout.

**Can customers save their card for next time?**
Yes — if you integrate with Customer Information Manager (CIM), customers can save a payment method during checkout for one-click payments later.

**What is the redirect option?**
Instead of embedding the form in an iframe, you can redirect the customer to a full-page checkout on Authorize.net. The customer returns to your site via a "Continue" link after payment.

## Next Steps for Your Team

1. Share API Login ID and Transaction Key with your developer (store securely — not in source code).
2. Decide: embedded iframe or full-page redirect?
3. Set your return URL and cancel URL in the Merchant Interface payment form settings.
4. Test in Sandbox before going live.

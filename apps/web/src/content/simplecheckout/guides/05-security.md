# Simple Checkout Security

## PCI Scope

Simple Checkout is a **SAQ A** integration. Card data is entered on Authorize.net's servers and never transmitted to or stored by your server. Your PCI scope is minimal — you are responsible for securing the page that hosts the button, not the payment form itself.

## API Login ID in Page Source

The generated snippet includes your API Login ID as a visible hidden field. This is by design. The API Login ID:
- Is not a secret credential on its own
- Cannot be used to initiate transactions without the Transaction Key or Signature Key
- Is required in the form for Authorize.net to identify the merchant

**Do not** add your Transaction Key, Signature Key, or any other API credentials to the button form.

## HTTPS for Your Pages

Your page that hosts the button should be served over **HTTPS**, even though the payment form itself is on Authorize.net's domain. Reasons:
- Mixed-content warnings in modern browsers if your page is HTTP but the form posts to HTTPS
- Browser security policies may block the form POST
- Your `x_receipt_link_url` redirect destination should also be HTTPS

## No Fingerprint Required

Unlike SIM and DPM, Simple Checkout does not require a server-generated HMAC fingerprint. Authorize.net validates the button configuration against the API Login ID on its side. There is nothing cryptographic for you to generate or verify.

## Post-Payment Confirmation

Simple Checkout does not send a machine-readable callback to your server. Confirmation is delivered via:
- Email to the merchant account's notification address
- Email to the customer (if configured)
- The Merchant Interface transaction record

To confirm a payment programmatically (e.g., to fulfill an order), poll the [Transaction Detail API](https://developer.authorize.net/api/reference/index.html#reporting-get-transaction-details) using the transaction ID from the merchant email, or set up a scheduled Reporting API query.

## Content Security Policy

If your page uses a `Content-Security-Policy` header, you must allow form submissions to Authorize.net:

```
Content-Security-Policy: form-action 'self' https://secure2.authorize.net https://test.authorize.net;
```

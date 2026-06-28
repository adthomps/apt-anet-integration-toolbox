---
title: "Merchant Guide — Accept Customer"
type: "merchant"
audience: ["merchant"]
method: "AcceptCustomer"
tags: ["acceptcustomer", "cim", "profiles", "recurring"]
draft: false
---

# Merchant Guide — Accept Customer (CIM)

Business-level overview of Accept Customer (CIM): what stored profiles enable, subscription and one-click checkout use cases, Account Updater, GDPR deletion, and compliance posture.


## What It Is

Accept Customer, powered by Authorize.net's Customer Information Manager (CIM), lets you securely store customer payment methods and addresses on Authorize.net's servers. Instead of customers re-entering card details on every purchase, you store a token and charge it whenever needed.

This is the foundation for subscriptions, one-click checkout, and recurring billing.

## Why Use Accept Customer

**Customers don't re-enter card data.** Once a customer saves a payment method, future checkouts are one click. Conversion rates improve significantly for returning customers.

**You never store card numbers.** Authorize.net holds the actual card data. You store a customer profile ID and payment profile ID — tokens that are meaningless to attackers.

**Subscriptions and recurring billing.** Combine stored profiles with Automated Recurring Billing (ARB) to charge customers on a schedule without requiring them to log in.

**Lowest PCI burden.** Card data is collected on Authorize.net's hosted profile pages (SAQ A). If you use Accept.js or Accept UI for tokenization before creating profiles, your servers remain out of scope.

## How It Works (Non-Technical)

1. The first time a customer checks out, they enter payment details on a secure Authorize.net-hosted form.
2. Authorize.net stores the card and returns a customer profile ID to your system.
3. On future purchases, your system charges the stored profile directly — no card entry needed.
4. Customers can manage their saved payment methods and addresses through a hosted profile management page.

## Key Capabilities

**Multiple payment methods per customer.** Customers can store multiple cards or bank accounts — useful for a primary card and a backup.

**Shipping address storage.** Store multiple shipping addresses alongside payment methods. Customers select at checkout rather than re-entering.

**Hosted profile management.** You can embed a secure Authorize.net-hosted page where customers add, edit, or remove their saved payment methods without you ever handling card data.

**Account Updater.** Authorize.net can automatically update stored cards when issuers push new card numbers or expiry dates (add-on feature).

## Compliance Posture

- Card data is stored on Authorize.net's servers — not yours
- Charges against stored profiles are server-to-server API calls — no card data in the browser
- SAQ A eligible when using the hosted profile page for card entry and management

## Common Use Cases

- **E-commerce returning customers** — one-click checkout for registered accounts
- **Subscription services** — monthly/annual billing without requiring customer login
- **Invoicing** — charge a stored card on invoice due date
- **In-person + online** — card stored from an in-person swipe, charged again online

## Frequently Asked Questions

**Can customers update their card when it expires?**
Yes — through the hosted profile management page. Alternatively, enable Account Updater to have Authorize.net handle updates automatically.

**What happens if a stored card is declined?**
Your system receives a decline response. You can prompt the customer to log in and update their payment method, or fall back to a secondary stored profile.

**Can we use this for free trials?**
Yes — create the profile during trial signup (with testMode validation), then switch to live charges when the trial ends.

**How many cards can a customer store?**
Up to 10 payment profiles per customer profile, and up to 100 shipping addresses.

**Is this GDPR-compliant?**
Deleting a customer profile (`deleteCustomerProfileRequest`) removes all stored data from Authorize.net. Include this in your account deletion workflow.

## Next Steps for Your Team

1. Decide which customer flows will use stored profiles (checkout, subscriptions, billing).
2. Share API Login ID and Transaction Key with your developer.
3. Choose whether customers will manage their payment methods themselves (hosted profile page) or your team will manage via API.
4. Test end-to-end in Sandbox before production.

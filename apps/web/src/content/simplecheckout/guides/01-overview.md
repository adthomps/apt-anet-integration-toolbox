# Simple Checkout Overview

Simple Checkout is Authorize.net's no-code hosted payment button. You create a button in the Merchant Interface — specifying the item name, amount, and display options — and Authorize.net generates an HTML snippet you paste into your site. When a customer clicks the button, they're redirected to a secure Authorize.net-hosted payment form. Your server never handles card data.

## What Is Simple Checkout?

Simple Checkout bridges the gap between a full API integration and a completely manual payment workflow. All configuration happens in the Merchant Interface dashboard — no server-side programming required.

**You handle:** pasting the button HTML into your website and receiving email receipts.
**Authorize.net handles:** the payment form, card collection, processing, receipts, and transaction recording.

## How It Compares to Other Hosted Methods

| Method | Requires Server-Side Code? | Configurable Per-Transaction? | PCI Scope | Modern Replacement |
|---|---|---|---|---|
| **Simple Checkout** | No | No — amount fixed in dashboard | SAQ A | Accept Hosted |
| **SIM** | Yes (fingerprint) | Yes — amount set per request | SAQ A | Accept Hosted |
| **Accept Hosted** | Yes (token request) | Yes — full settings per request | SAQ A | — (current) |

## When to Use Simple Checkout

Simple Checkout is a good fit if you:
- Sell a small number of fixed-price items
- Accept donations
- Need a payment button without building a checkout system
- Are on a no-code platform (WordPress, Wix, Squarespace, etc.)

It is **not** a good fit if you need dynamic amounts, cart support, order IDs injected at runtime, or programmatic confirmation callbacks.

## Deprecation Notice

Simple Checkout is a legacy integration. It remains supported and receives critical security updates, but Authorize.net will not add new features to it. For new integrations, use [Accept Hosted](/demo/accepthosted), which provides equivalent hosted payment functionality with a modern API and programmatic control.

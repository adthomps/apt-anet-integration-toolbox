---
title: "Merchant Guide — AcceptJS"
type: "merchant"
audience: ["merchant"]
method: "acceptjs"
framework: ""
tags: ["acceptjs","overview"]
draft: false
date: 2025-12-14
---

# AcceptJS — Merchant Guide

This guide provides high-level information about Accept.js targeted at product managers, merchants, and non-technical stakeholders.

## What Accept.js Is (and Isn’t)
**Accept.js** is a browser-side JavaScript library that:
- Sends card data **directly from the browser to Authorize.net**
- Returns a **single-use payment token** (`opaqueData`)
- Ensures raw card data never touches your backend

**Accept.js does NOT:**
- Process transactions by itself
- Store cards
- Reduce PCI scope to SAQ A (this flow is typically SAQ A-EP)

## High-Level Architecture
Customer Browser
  └─ Your Checkout UI
       └─ Accept.js (tokenization)
            └─ opaqueData (nonce)
                 └─ Your Backend API
                      └─ Authorize.net createTransactionRequest

### Core Rule
Only `opaqueData` is sent to your backend. PAN, expiration, and CVV never leave the browser.

## Credentials & Environment Separation
### Frontend (browser)
- `apiLoginID`
- `clientKey` (public client key)

### Backend (server)
- `apiLoginID`
- `transactionKey` (secret)

### Environment-specific Accept.js URLs
```html
<!-- Sandbox -->
<script src="https://jstest.authorize.net/v1/Accept.js"></script>

<!-- Production -->
<script src="https://js.authorize.net/v1/Accept.js"></script>
```

#### Hard Rule
- Sandbox keys + sandbox script
- Production keys + production script
- Never mix them.

## UX & Security Baseline (Non-Negotiable)
### UX
- Card number formatting + basic Luhn check
- Expiration validation (MM 01–12, not expired)
- CVV required (3–4 digits)
- Disable submit during tokenization/processing
- Clear error messaging (field-level + global)
- Visible “processing” state to prevent double submits

### Security
- TLS everywhere
- No logging of PAN, CVV, or tokens
- Strict Content Security Policy (CSP)
- Backend verifies amounts server-side
- Idempotency enforced on backend

## Final Notes for Merchants
Accept.js gives maximum UI control but increases PCI responsibilities. If you want lower PCI scope or faster delivery, consider AcceptUI or Accept Hosted (documented separately).

For teams using Accept.js:
- Ship the QA harness to support teams
- Capture real error codes for mappings
- Tighten mappings and monitoring over time

---
title: "Merchant Guide — AcceptUI"
type: "merchant"
audience: ["merchant"]
method: "AcceptUI"
framework: ""
tags: ["acceptui"]
draft: false
---

# Merchant Guide — AcceptUI

Short intro targeted at business/product teams and merchants. Keep technical details minimal.

## When to use
- Customer-facing checkout where you want card data to bypass your servers.
- Merchants who want reduced PCI scope (SAQ-A) and a fast launch.

## Benefits
- **Reduced PCI scope:** Card PANs never touch your infrastructure.
- **Faster time-to-market:** Hosted modal reduces integration effort.
- **Mobile friendly:** The hosted experience is optimized for mobile devices.
- **Lower operational risk:** Authorize.net handles the card entry and tokenization.

## How it works (non-technical)
- Customer clicks a Pay button.
- A hosted modal (AcceptUI) opens and Authorize.net collects card data.
- Authorize.net returns a token (`opaqueData`) to the browser.
- Your backend receives that token and completes the transaction server-side.

## Operational Considerations
- **PCI & compliance:** Aligns with SAQ-A when implemented correctly.
- **Keys & accounts:** You need a `Public Client Key` and an `API Login ID` from the merchant portal.
- **Environment:** Test in Sandbox, then swap to Production keys when ready.
- **Support:** Provide correlation IDs and sanitized logs for troubleshooting (never include tokens or PAN).

## Quick checklist for merchants
- Generate `Public Client Key` and confirm `API Login ID`.
- Share keys with your developer or payments platform.
- Test flows in Sandbox and verify error handling and receipts.
- Go live with Production keys after QA.

## When AcceptUI is not the right fit
- Need fully custom card UI, native mobile SDKs, or embedded card fields — consider Accept.js or Accept Hosted.

## Frequently asked questions
- **Do we ever see card numbers?** No — only tokens are returned to your site.
- **Can we use subscriptions?** Yes — handle on the backend via CIM/ARB.
- **What happens if a payment fails?** The user sees an error; no sensitive data is exposed.

## Support & next steps
- Share this guide with your developer or integration partner.
- Use Sandbox for testing and validate the full server-side flow before going live.
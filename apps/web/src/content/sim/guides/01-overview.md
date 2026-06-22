
# Server Integration Method (SIM) — Overview

This guide provides a high-level overview of the Authorize.net Server Integration Method (SIM), its legacy status, and how it fits into modern payment integration strategies.

> **Status:** Legacy / Maintenance Mode  
> **For new integrations:** ❌ Not recommended  
> **If used:** Webhook-first fulfillment is required

The Server Integration Method (SIM) is a legacy Authorize.net integration where
Authorize.net hosts the payment form and processes the transaction, while the
merchant initiates checkout via an HTML POST and handles post-payment logic.

SIM predates modern tokenization, hosted APIs, and webhooks. While still
supported for existing merchants, it should be treated as **frozen legacy**.

## Key Characteristics
- Hosted payment form
- Transaction processed by Authorize.net
- Security via server-generated fingerprint
- No JSON APIs
- No tokenization (`opaqueData` not used)

## Modern Positioning
SIM must behave like Accept Hosted from a fulfillment perspective:
- Browser redirects are UX-only
- Webhooks are authoritative
- Silent Post is deprecated for fulfillment

## Closest Modern Replacement
*Accept Hosted* https://apt-anet-integration-toolbox.pages.dev/overview/accepthosted

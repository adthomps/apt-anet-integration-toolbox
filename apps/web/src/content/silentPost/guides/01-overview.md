# Silent Post — Overview

Silent Post is a legacy server-to-server transaction notification mechanism used by the **Server Integration Method (SIM)** and **Direct Post Method (DPM)**. After Authorize.net processes a SIM or DPM transaction, it sends a form-encoded `POST` of the transaction result to a URL you configure in the Merchant Interface — independently of whatever the customer's browser does.

> **Status:** Legacy / Maintenance Mode
> **For new integrations:** ❌ Not recommended — use Accept Hosted or Accept.js with Authorize.net Webhooks instead
> **If used:** Treat Silent Post as a hint, not proof — see [Security & Verification](./04-security-and-verification.md)

## Key Characteristics

- Tied specifically to SIM/DPM — it is not a general-purpose notification service like Authorize.net Webhooks
- Form-encoded (`x_`-prefixed fields), not JSON
- **No signature header** — Authorize.net does not cryptographically sign Silent Post deliveries the way it signs Webhooks
- Delivered asynchronously, independent of the customer's browser session
- Same URL is configured for both Sandbox/CAS and Production Authorize.net accounts

## How This Differs From Authorize.net Webhooks

| | Silent Post | Authorize.net Webhooks |
|---|---|---|
| Tied to | SIM/DPM specifically | Any integration method |
| Format | Form-encoded (`x_` fields) | JSON |
| Signature | None | `X-Anet-Signature` (HMAC-SHA512) |
| Verifiable authenticity | No — inferred only | Yes — cryptographically verified |
| Retry behavior | Not guaranteed | Automatic retry with backoff |

## This Toolbox's Live Reference Implementation

This toolbox runs a working Silent Post receiver you can register directly: `POST /api/silent-post` on the deployed Worker. It upserts a `pending_payments` record and logs a lightweight activity summary (date, transaction ID, response code, and inferred credential set). See [Registering the URL](./02-registering-the-url.md) for setup and the live dashboard at `/reference/silent-post/activity`.

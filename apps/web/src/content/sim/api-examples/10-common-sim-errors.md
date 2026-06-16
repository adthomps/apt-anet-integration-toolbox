


# API Example – SIM: Common Errors (Practical)

This file lists the most common SIM failures and how to fix them. It also calls out the modern “customer saw Approved but merchant says Processing” scenario.

## Common mistakes

- Fingerprint / Hash mismatch:
	- Symptoms: SIM checkout rejects request, errors referencing fingerprint/hash validity
	- Likely causes: Wrong concatenation order or separator, amount formatting mismatch (`49.9` vs `49.90`), timestamp drift (server clock skew), wrong key for environment, sequence reused across attempts
	- Fix: Normalize amount format, ensure UTC epoch timestamp, ensure unique sequence per attempt, confirm sandbox/prod credentials + endpoints match

- Works in sandbox, fails in production:
	- Likely causes: Posting to `test.authorize.net` with production creds (or vice versa), using wrong Transaction Key/Signature Key
	- Fix: Explicit environment map (URLs + keys), never mix environments

- Customer sees Approved, merchant shows Processing:
	- Why: Browser return happened before webhook processing completed, or webhook delivery is delayed/retried
	- Correct behavior: Merchant return page should show “Confirming payment…” until webhook confirms, do not fulfill based on hosted receipt / redirect alone
	- Fix: Implement webhook-first fulfillment, optional status polling on return page

- Double fulfillment:
	- Likely causes: Webhook retries not deduplicated, multiple signals (relay + silent post + webhook) trigger fulfillment
	- Fix: Deduplicate by `notificationId`, ensure fulfillment is idempotent (order state machine), choose one authoritative trigger: webhooks

- Missing correlation (can’t match payment to order):
	- Likely causes: No invoice/order reference in SIM fields, inconsistent invoice formatting
	- Fix: Always include `x_invoice_num` (and/or a correlation id), map invoice → internal order id

## When to use

- When troubleshooting SIM integration failures
- When you see mismatches between customer and merchant status
- When debugging fulfillment or order reconciliation issues

# Security & Verification

## The core limitation: no signature

Unlike Authorize.net Webhooks (`X-Anet-Signature`, HMAC-SHA512), Silent Post carries **no cryptographic signature**. Any `POST` to your Silent Post URL with plausible-looking `x_` fields is indistinguishable, at the field level, from a genuine Authorize.net delivery.

**Treat Silent Post as a hint, not proof.** Do not use it alone to authorize a state change you can't reverse (e.g. releasing physical goods) without a secondary check.

## How environment is inferred (not verified)

Because there's no signature to check, this toolbox's receiver infers Sandbox/CAS vs Production by comparing the delivery's `x_login` field against your configured `ANET__API_LOGIN_ID_CAS` / `ANET__API_LOGIN_ID_PROD` values:

```
x_login matches ANET__API_LOGIN_ID_PROD  →  credential_set: PROD
x_login matches ANET__API_LOGIN_ID_CAS   →  credential_set: CAS
neither matches (or field missing)       →  credential_set: null
```

This is **inference**, not verification — `x_login` is plain text in the form body, not cryptographically bound to anything. It's useful for telling sandbox and production traffic apart in the activity feed, not for access-control decisions.

## Recommended mitigations

- **Cross-check with a direct status lookup.** Before treating a Silent Post delivery as authoritative, call `GET /api/payment-status?referenceId=...` (which reflects the same `pending_payments` table) or `getTransactionDetailsRequest` against Authorize.net's API directly.
- **Idempotency.** Correlate by `x_trans_id`/`x_invoice_num` and make fulfillment logic safe to run more than once — Silent Post delivery is not guaranteed exactly-once.
- **Prefer Webhooks for new integrations.** If you're not locked into SIM/DPM, Authorize.net Webhooks gives you the same server-to-server notification role with actual signature verification. See [Migrating to Webhooks](./05-migration-to-webhooks.md).
- **Don't log sensitive fields.** Even though Silent Post doesn't carry full card data, avoid logging the masked account number or auth code in shared/observable logs beyond what's needed for support.

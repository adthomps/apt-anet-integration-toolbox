# Migrating From Silent Post To Webhooks

Silent Post is tied to SIM/DPM, both of which Authorize.net has deprecated in favor of the Accept Suite (Accept.js, Accept Hosted, Accept Customer). If you're modernizing, the recommended replacement notification path is **Authorize.net Webhooks**.

## Direct mapping

| Silent Post | Authorize.net Webhooks |
|---|---|
| Form POST with `x_`-prefixed fields | Signed JSON payload |
| No signature validation | HMAC-SHA512 `X-Anet-Signature` header |
| Delivery not guaranteed | Automatic retry with backoff over ~24h |
| `x_trans_id`, `x_response_code` | `payload.transId`, `payload.responseCode` |
| Environment inferred from `x_login` | Environment verified by which signature key matched |

## Migration steps

1. Move the payment collection UI from SIM/DPM's hosted form to **Accept Hosted** (closest like-for-like replacement — Authorize.net still hosts the payment page).
2. Register the Authorize.net Webhooks URL (`POST /api/webhooks/authorize-net` in this toolbox) instead of a Silent Post URL, subscribing to `net.authorize.payment.authcapture.created` at minimum.
3. Update fulfillment logic to key off `notificationId` for idempotency instead of `x_trans_id`.
4. Keep the browser-side redirect (`transactResponse` / receipt page) as **UX only** — never as the authoritative fulfillment signal, exactly as you should have been treating SIM/DPM's relay response already.

## If you can't migrate yet

If you're maintaining an existing SIM/DPM integration and can't move off Silent Post immediately, apply the mitigations in [Security & Verification](./04-security-and-verification.md) — inferred environment tagging and idempotent, cross-checked fulfillment — rather than trusting the delivery outright.

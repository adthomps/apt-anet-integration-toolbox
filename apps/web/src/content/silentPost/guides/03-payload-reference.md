# Payload Field Reference

Silent Post deliveries are `application/x-www-form-urlencoded`, using the same classic `x_`-prefixed field names as legacy AIM/SIM.

## Fields this toolbox's receiver reads

| Field | Purpose | Fallback field names accepted |
|---|---|---|
| `x_invoice_num` | Order reference to correlate against `pending_payments.reference_id` | `invoiceNumber`, `referenceId`, `refId`, `x_po_num` |
| `x_trans_id` | Authorize.net transaction ID | `transId`, `transactionId` |
| `x_response_code` | `1` = approved, `2` = declined, `3` = error, `4` = held for review | `responseCode`, `x_response_reason_code` |
| `x_auth_code` | Authorization code | `authCode` |
| `x_account_number` | Masked account number (last 4 digits) | `accountNumber` |
| `x_account_type` | Card brand / account type | `accountType` |
| `x_login` | API Login ID used to process the transaction — the **only** field this receiver uses to infer Sandbox/CAS vs Production (see [Security & Verification](./04-security-and-verification.md)) | — |

## Correlation logic

The receiver tries, in order:

1. Update the `pending_payments` row matching `reference_id` (from `x_invoice_num` or a fallback field).
2. If no reference matched, update the row matching `gateway_transaction_id` (`x_trans_id`).
3. If neither matched, insert a new `pending_payments` row with a synthetic `orphan_<transId>` reference — so a delivery that arrives without an invoice number is never silently dropped.

## Response status mapping

```
x_response_code = 1  →  status: approved
x_response_code = 2  →  status: declined
x_response_code = 3  →  status: error
x_response_code = 4  →  status: held
(anything else)      →  status unchanged, or 'pending' if new
```

## What's NOT in the payload

Silent Post does not include card numbers, CVV, or other sensitive cardholder data — only the transaction result and a masked account number. It also does not include any signature or timestamp field you can use to independently verify the delivery originated from Authorize.net.

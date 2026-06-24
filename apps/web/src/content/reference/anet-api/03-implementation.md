# ANET API Implementation Guide

Use the ANET API from your backend or Worker. Browser code should collect safe inputs, receive hosted/tokenized payment references, and call your backend. Your backend then builds the Authorize.net request.

## Recommended Flow

1. Select the gateway environment and credential set.
2. Build the server-side Authorize.net request.
3. Send only redacted diagnostics to the UI when troubleshooting.
4. Normalize Worker JSON responses as `success/data` or `success/error`.
5. Store transaction identifiers needed for receipts, reconciliation, and support.

## Payment Action Pattern

For payment capture, the usual request is `createTransactionRequest` with:

- `merchantAuthentication`
- optional `refId`
- `transactionRequest.transactionType`
- `transactionRequest.amount`
- `transactionRequest.payment` or `transactionRequest.profile`
- optional order, customer, billing, shipping, and attribution metadata

## Solution Attribution

When a solution name or solution ID should be associated with a payment, document it as part of the payment action payload and reporting workflow. Keep it near `createTransactionRequest` examples so implementers understand it tags a transaction; it does not authorize the request.


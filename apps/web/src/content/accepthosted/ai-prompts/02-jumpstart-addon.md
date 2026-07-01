# Accept Hosted – Jumpstart Add-On

Use this prompt to add features on top of an existing Accept Hosted implementation.

---

```
I have a working Accept Hosted integration. My server generates formTokens and handles the iFrameCommunicator. Help me extend it with the following:

## Server-Side Checklist (verify before adding features)

Before extending, confirm:
- [ ] formToken generated fresh per checkout (not cached across sessions)
- [ ] Webhook endpoint registered for net.authorize.payment.authcapture.created
- [ ] X-ANET-Signature verified on every webhook using HMAC-SHA512 with Signature Key
- [ ] Webhook deduplication by transId (idempotency table or Redis set)
- [ ] Webhook responds HTTP 200 within 5 seconds; heavy work runs async

## Feature Requests

### 1. Customer Profile (Save Payment Method)

Add `createProfile: true` to `getHostedPaymentPageRequest` so customers can save their payment method:
- Add `customerProfileId` lookup: if returning customer, pass existing profile ID in the token request
- On webhook receipt, extract `customerProfileId` from the payload and persist it in my DB
- Show a UI checkbox for "Save payment method" that controls whether I include the profile request

### 2. Tokenized Re-order (Charge Saved Profile)

Generate a `createTransactionRequest` that charges a saved `customerPaymentProfileId` without showing Accept Hosted:
- Use existing `customerProfileId` and `customerPaymentProfileId`
- Include CVV re-entry prompt if required by my account settings
- Still receives webhook confirmation — wire the same webhook handler

### 3. Line Items and Order Metadata

Add line items to `getHostedPaymentPageRequest`:
- Array of `lineItem` objects (itemId, name, description, quantity, unitPrice)
- Set `hostedPaymentOrderOptions.show: true` so items display on the hosted page
- Map these line items from my cart/order model

### 4. Shipping Address Collection

Enable address collection on the hosted page:
- Add `hostedPaymentShippingAddressOptions: { show: true, required: false }` to the settings
- Parse the shipping address from `transactResponse` payload
- Also extract it from the webhook payload for permanent storage

### 5. Webhook Retry Resilience

My webhook endpoint sometimes goes down. Add:
- Idempotency table schema (transId, processedAt, status) to track processed events
- Startup reconciliation: on server start, query the Reporting API for recent unsettled transactions and process any missed webhooks
- Alert if a transaction appears in Reporting API but not in the idempotency table

## Guardrails

- Never log raw card data or formToken values
- Deduplication is required — Authorize.net may retry webhooks up to 5 times
- Customer profile creation requires explicit customer consent — surface this in the UI
- All Signature Key verification must use HMAC-SHA512, not HMAC-SHA256
```

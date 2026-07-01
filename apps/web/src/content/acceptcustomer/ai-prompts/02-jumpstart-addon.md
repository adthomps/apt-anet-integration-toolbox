# Accept Customer – Jumpstart Add-On

Use this prompt to extend an existing Accept Customer integration with additional features.

---

```
I have a working Accept Customer integration. My server generates profile tokens and handles
iFrameCommunicator events. Help me extend it with the following:

## Server-Side Checklist (verify before adding features)

- [ ] Profile token generated only for authenticated users
- [ ] formToken generated fresh per session (not cached)
- [ ] Webhook endpoint registered for paymentProfile.created, updated, deleted
- [ ] X-ANET-Signature verified using HMAC-SHA512 with Signature Key
- [ ] paymentProfile.deleted handler invalidates stale IDs in my DB
- [ ] Webhook responds HTTP 200 within 5 seconds

## Feature Requests

### 1. Charge a Saved Profile (One-Click Purchase)

Generate a `createTransactionRequest` that charges a stored `customerPaymentProfileId`:
- Use customerProfileId + customerPaymentProfileId from my DB
- Sandbox endpoint: https://apitest.authorize.net/xml/v1/request.api
- Include transactionType: authCaptureTransaction
- Also receives net.authorize.payment.authcapture.created webhook — wire same handler

### 2. Let Customers Choose a Default Payment Method

- After paymentProfile.created webhook, store the new profileId
- Add a UI endpoint that returns the customer's saved profiles (via getCustomerPaymentProfileListRequest)
- Add a "Make Default" action that stores the preferred profileId in my DB
- Use the preferred profileId automatically for one-click purchases

### 3. Card Expiry Detection

Generate code that:
- Periodically queries getCustomerPaymentProfileRequest for each stored profile
- Detects profiles where expirationDate is within 30 days
- Sends a "card expiring soon" email to the customer with a link to update their profile

### 4. Shipping Address Sync

After the customer saves a shipping address via Accept Customer:
- Subscribe to net.authorize.customer.shippingAddress.created and updated
- Extract address from webhook payload and sync to my DB shipping_addresses table
- Map Authorize.net's addressId to my internal address record

### 5. Profile Deletion on Account Close

When a customer closes their account:
- Call deleteCustomerProfileRequest with their customerProfileId
- Authorize.net fires net.authorize.customer.deleted — handle to remove all references from DB
- Remove all associated customerPaymentProfileIds from any checkout flows

## Guardrails

- Never log raw card data or profile tokens
- Deduplication required — Authorize.net may retry webhooks up to 5 times
- Always verify customer owns the profileId before charging (authorization check in your DB)
- Signature Key verification is required on every webhook — never skip it
```

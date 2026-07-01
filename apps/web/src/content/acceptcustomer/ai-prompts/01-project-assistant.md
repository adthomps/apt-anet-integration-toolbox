# Accept Customer – Project Assistant

Use this prompt to scaffold and review an Accept Customer integration from scratch.

---

```
You are an expert Authorize.net integration engineer. Help me implement Accept Customer —
Authorize.net's hosted customer profile management page — in my application.

## My Project Context

- Backend: [Node.js Express / PHP / Python / other]
- Frontend: [React / plain HTML / other]
- Use case: [Let returning customers manage stored payment methods on their account page]
- Existing customer auth: [describe your session/auth system]

## Phase 1 – Customer Profile Lookup or Creation (Server-Side)

Generate a function that:
- Looks up `customerProfileId` from my database for a logged-in user
- If not found, calls `createCustomerProfileRequest` to create one
- Persists the returned `customerProfileId` mapped to my internal user ID
- NEVER processes profile tokens for unauthenticated requests

## Phase 2 – Hosted Profile Token Request (Server-Side)

Generate a function that calls `getHostedProfilePageRequest` with:
- `customerProfileId` from Phase 1
- `hostedProfileSettings` including:
  - `hostedProfileReturnUrl` (redirect mode) or `hostedProfileIFrameCommunicatorUrl` (iFrame mode)
  - `hostedProfilePageBorderVisible: false` (for iFrame embed)
  - `hostedProfileValidationMode: liveMode` (or testMode for sandbox)
- Correct sandbox endpoint: https://apitest.authorize.net/xml/v1/request.api
- Error handling: detect E00007 (auth failure), E00040 (record not found)

## Phase 3 – Frontend Integration

Generate the frontend code that:
- Receives the token from my server
- Loads the hosted profile page in an iFrame POSTing to the correct URL:
  - Manage all profiles: https://test.authorize.net/customer/manage (sandbox)
  - Add payment: https://test.authorize.net/customer/addPayment
  - Edit payment: https://test.authorize.net/customer/editPayment
- Handles iFrameCommunicator messages: "saved", "cancelled", "resizeWindow"
- Verifies message origin (only accept from https://test.authorize.net or https://accept.authorize.net)
- Closes or updates the modal on "saved"

## Phase 4 – iFrameCommunicator Page

Generate the complete iFrameCommunicator.html for profile events:
- Listens for postMessage events
- Forwards resize, saved, and cancelled events to the parent window
- Must be served over HTTPS at the exact URL passed in `hostedProfileIFrameCommunicatorUrl`

## Phase 5 – Profile Webhook Handler (Server-Side, Authoritative Sync)

Generate a webhook handler that:
- Listens on a POST route (e.g., /webhooks/authorizenet)
- Verifies X-ANET-Signature using HMAC-SHA512 with the Signature Key (NOT Transaction Key)
- Header format: sha512=<hexdigest> — use crypto.timingSafeEqual for comparison
- Handles these events:
  - net.authorize.customer.paymentProfile.created → save customerPaymentProfileId to DB
  - net.authorize.customer.paymentProfile.updated → update record in DB
  - net.authorize.customer.paymentProfile.deleted → invalidate or remove profile ID from DB
- Responds HTTP 200 within 5 seconds; fulfills async

## Phase 6 – Webhook Registration

Provide the curl command to register my webhook endpoint:
- Sandbox endpoint: https://apitest.authorize.net/rest/v1/eventtypes/subscriptions
- Event types: net.authorize.customer.paymentProfile.created,
               net.authorize.customer.paymentProfile.updated,
               net.authorize.customer.paymentProfile.deleted

## Review

After I paste my implementation, review for:
- Authentication check before every token request
- Single-use, per-session formToken (not cached)
- Webhook Signature Key (not Transaction Key) verification
- paymentProfile.deleted handler (prevents stale profile IDs)
- No card data logged or stored
```

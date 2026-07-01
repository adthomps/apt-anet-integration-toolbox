# Accept Customer – Overview

Accept Customer is Authorize.net's hosted profile management page — a PCI-compliant UX for customers to add, edit, and manage stored payment methods and shipping addresses. Card data never touches your server (SAQ A).

## When to Use Accept Customer

- Let returning customers manage stored payment methods from their account dashboard
- Capture a new customer's card for future charges without touching card data on your server
- Provide a CIM (Customer Information Manager) profile management UI without building one yourself

## Core Flow

```
1. Authenticate the customer — identify them reliably before any profile action
2. Create or retrieve their customerProfileId (createCustomerProfileRequest or your DB)
3. Server calls getHostedProfilePageRequest with customerProfileId → receives a short-lived token
4. Client POSTs token to Accept Customer hosted URL (manage/add/edit action)
5. Customer adds/updates payment or shipping profile on the hosted page
6. iFrameCommunicator fires "saved" or "cancelled" event
7. Server fetches updated profiles via Customer Profiles API and persists payment profile IDs
8. Webhook fires net.authorize.customer.paymentProfile.created (or updated/deleted)
9. Server verifies X-ANET-Signature and syncs profile changes to DB
```

## Event Feedback: Two Signals

| Signal | Timing | Use For |
|---|---|---|
| `iFrameCommunicator` `saved` / `cancelled` | Synchronous, in-browser | Close modal, refresh UI |
| **Webhook** `paymentProfile.created/updated/deleted` | Async, server-side | Authoritative sync of profile IDs to your DB |

The iFrameCommunicator tells you the customer finished interacting. The webhook tells you exactly what changed on Authorize.net's side. Use both: the browser signal for UX, the webhook for persistent data sync.

## Webhooks for Accept Customer

Accept Customer fires profile-specific webhook events — not payment events. Register for:

| Event | When it fires |
|---|---|
| `net.authorize.customer.created` | New customer profile created |
| `net.authorize.customer.paymentProfile.created` | Customer adds a new payment method |
| `net.authorize.customer.paymentProfile.updated` | Customer updates an existing payment method |
| `net.authorize.customer.paymentProfile.deleted` | Customer removes a payment method |
| `net.authorize.customer.shippingAddress.created` | Customer adds a shipping address |
| `net.authorize.customer.shippingAddress.updated` | Customer updates a shipping address |

**When charging a saved profile**, the resulting transaction fires `net.authorize.payment.authcapture.created` — that's a payment event, not a profile event.

## Non-Negotiable: Identify the Customer

You must reliably authenticate customers (via login) before requesting a hosted profile token. A `customerProfileId` from a logged-out or misidentified user exposes one customer's payment data to another.

## Accept Customer vs Accept Hosted

| | Accept Customer | Accept Hosted |
|---|---|---|
| **Purpose** | Manage stored profiles | One-time payment |
| **Fires payment webhook** | No (profile webhooks only) | Yes |
| **Token request** | `getHostedProfilePageRequest` | `getHostedPaymentPageRequest` |
| **PCI scope** | SAQ A | SAQ A |
| **Charges card** | No (manages stored data) | Yes |

## Common Mistakes

- Not verifying `X-ANET-Signature` on profile webhooks
- Using the "saved" iFrameCommunicator event alone to sync profile IDs (not durable — can miss if browser closes)
- Misidentifying users — always authenticate before requesting a profile token
- Not handling `paymentProfile.deleted` webhooks — can leave stale profile IDs in your DB

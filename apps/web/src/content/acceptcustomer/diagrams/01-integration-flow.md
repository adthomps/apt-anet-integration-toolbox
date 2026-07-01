# Accept Customer Integration Flow

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Page as Your Page
    participant Server as Your Server
    participant Anet as Authorize.net

    Customer->>Page: Click "Manage Payment Methods"
    Page->>Server: Request profile token (authenticated)
    Server->>Anet: getHostedProfilePageRequest (customerProfileId)
    Anet-->>Server: formToken (15 min TTL, single-use)
    Server-->>Page: Return formToken
    Page->>Anet: Load hosted profile page (iframe or redirect)
    Customer->>Anet: Add/edit/delete payment or shipping profile
    Anet-->>Page: iFrameCommunicator "saved" or "cancelled" event
    Page->>Page: Close modal / refresh profile list in UI
    Anet-->>Server: Webhook — net.authorize.customer.paymentProfile.created/updated/deleted
    Server->>Server: Verify X-ANET-Signature
    Server->>Server: Sync profile IDs to database
```

## Two Confirmation Signals

| Step | Signal | Use For |
|---|---|---|
| Step 8 | `iFrameCommunicator` `saved` / `cancelled` | Close modal, update UI |
| Step 10–12 | Webhook `paymentProfile.created` / `updated` / `deleted` | Authoritative DB sync of profile IDs |

The iFrameCommunicator fires immediately in the browser — use it to give the customer feedback. The webhook fires on Authorize.net's side regardless of browser state — use it to durably sync your database.

## Charging a Saved Profile (Separate Flow)

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Page as Your Page
    participant Server as Your Server
    participant Anet as Authorize.net

    Customer->>Page: Click "Buy Now" (using saved card)
    Page->>Server: Charge request with customerPaymentProfileId
    Server->>Anet: createTransactionRequest (customerProfileId + customerPaymentProfileId)
    Anet-->>Server: Sync response (approved/declined)
    Server-->>Page: Show customer result
    Anet-->>Server: Webhook — net.authorize.payment.authcapture.created
    Server->>Server: Verify signature, fulfill order
```

When charging a saved profile, `net.authorize.payment.authcapture.created` fires just like any other payment — wire the same webhook handler used for Accept Hosted.

## Key Points

- Authenticate the customer before every profile token request
- `formToken` is single-use and expires in 15 minutes — generate fresh per session
- iFrameCommunicator requires HTTPS on your domain
- Profile webhooks use the same Signature Key and HMAC-SHA512 pattern as payment webhooks
- Handle `paymentProfile.deleted` to remove stale profile IDs from your database

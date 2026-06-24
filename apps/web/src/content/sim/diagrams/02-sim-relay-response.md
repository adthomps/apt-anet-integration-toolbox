
# SIM Relay Response and Webhook Flow

A step-by-step sequence showing how Authorize.net SIM processes payments using a server-generated fingerprint, legacy relay response (UX only), and modern webhook fulfillment (authoritative).

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Browser
    participant Merchant as Merchant Server/Site
    participant Anet as Authorize.net SIM (Hosted UI)
    participant Webhook as Authorize.net Webhooks

    Customer->>Browser: Start checkout
    Browser->>Merchant: Request checkout page
    Merchant->>Merchant: Generate fingerprint (HMAC-SHA512)
    Merchant-->>Browser: Render SIM HTML form (x_login, x_amount, x_fp_hash, etc.)
    Browser->>Anet: POST SIM form to transact.dll

    Anet-->>Browser: Display hosted payment page
    Customer->>Anet: Enter payment details (hosted page)
    Anet->>Anet: Process transaction

    Anet-->>Browser: Display result/receipt page (Approved/Declined/Error)
    Customer->>Browser: Review result and click Continue/Return (if configured)

    %% Relay Response (Legacy Path) — browser-mediated
    Note over Anet,Merchant: Relay Response (Legacy): informational / UX only
    Anet-->>Browser: Relay Response HTML/redirect payload
    Browser->>Merchant: Load relay URL (browser-mediated)
    Merchant-->>Browser: Show merchant confirmation/pending page (UX only)

    %% Webhooks (Modern Path) — authoritative
    Note over Anet,Webhook: Webhooks (Modern): authoritative confirmation
    Anet-->>Webhook: Emit payment event (authcapture/authorization/etc.)
    Webhook->>Merchant: Deliver webhook event (JSON, retryable)
    Merchant->>Merchant: Verify signature + dedupe (notificationId)
    Merchant->>Merchant: Reconcile + fulfill order (authoritative)

    Merchant-->>Browser: Update receipt/status page (Confirmed/Failed/Processing)
    Browser-->>Customer: Display final merchant status
```

## Key Points

- Payment data is collected only on Authorize.net–hosted pages; sensitive fields never touch your site.
- A server-generated fingerprint (HMAC-SHA512 using your Signature Key) is required for each transaction.
- Relay Response is browser-mediated and for UX/navigation only—not for fulfillment.
- Webhooks are the authoritative source for transaction status and order fulfillment.
- Always use HTTPS for all payment, return, and webhook endpoints.

## When to Use

- Maintaining a legacy SIM integration
- PCI scope must be minimized with a hosted payment page
- You need receipt/return navigation (Link, GET, or POST)
- You want to support legacy relay response for UX, but use webhooks for fulfillment

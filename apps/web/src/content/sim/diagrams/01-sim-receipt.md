# SIM Receipt Return Flow

A step-by-step sequence showing how Authorize.net SIM processes payments using a server-generated fingerprint and receipt/return navigation (Link, GET, or POST).

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Browser
    participant Merchant as Merchant Site
    participant Anet as Authorize.net

    Customer->>Browser: Enter payment details in HTML form
    Browser->>Merchant: Submit form (includes x_login, x_amount, x_fp_hash, etc.)
    Merchant->>Merchant: Generate fingerprint (HMAC-SHA512) server-side
    Browser->>Anet: POST form to Authorize.net SIM endpoint
    Anet-->>Browser: Display hosted payment page
    Customer->>Anet: Enter card details (on hosted page)
    Anet->>Anet: Process payment
    Customer-->>Browser: Show payment result (approved/declined)
    Anet-->>Browser: Show receipt page with receiptId/transactionId
    Browser->>Merchant: (Optional) Request receipt using Link, Get, or Post method
    Merchant->>Merchant: Lookup receipt and display result
```

## Key Points

- Payment data is collected only on Authorize.net–hosted pages; sensitive fields never touch your site.
- A server-generated fingerprint (HMAC-SHA512 using your Signature Key) is required for each transaction.
- After payment, the customer can return to your site using a receipt method (Link, GET, or POST).
- Use webhooks for fulfillment; receipt returns are for navigation only.
- Always use HTTPS for all payment and return pages.

## When to Use

- Maintaining a legacy SIM integration
- PCI scope must be minimized with a hosted payment page
- You
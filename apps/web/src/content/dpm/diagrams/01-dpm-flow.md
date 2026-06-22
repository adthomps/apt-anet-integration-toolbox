# DPM Payment Flow Diagram

A step-by-step sequence showing how Authorize.net DPM processes payments using a merchant-hosted form, fingerprint, and relay response.

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Browser
    participant Merchant as Merchant Site
    participant Anet as Authorize.net

    Customer->>Browser: Enter payment details in HTML form
    Browser->>Merchant: Submit form (includes x_login, x_amount, x_fp_hash, etc.)
    Merchant->>Merchant: Generate fingerprint (HMAC-MD5/SHA-512) server-side
    Browser->>Anet: POST form to Authorize.net DPM endpoint
    Anet-->>Browser: Display hosted payment page
    Customer->>Anet: Enter card details (on hosted page)
    Anet->>Anet: Process payment
    Anet-->>Browser: Show payment result (approved/declined)
    Anet-->>Merchant: Relay response to merchant site
    Merchant->>Merchant: Display custom receipt/confirmation
```

---

# Migration from SIM to Accept Hosted

A step-by-step sequence showing the transition from legacy SIM to Accept Hosted, highlighting key changes in payment initiation, fulfillment, and navigation.

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Browser
    participant Merchant as Merchant Site
    participant AnetSIM as Authorize.net SIM
    participant AnetAH as Authorize.net Accept Hosted

    %% Legacy SIM Flow
    Customer->>Browser: Enter payment details in HTML form
    Browser->>Merchant: Submit form (x_login, x_amount, x_fp_hash, etc.)
    Merchant->>Merchant: Generate fingerprint (HMAC-MD5/SHA-512)
    Browser->>AnetSIM: POST form to SIM endpoint
    AnetSIM-->>Browser: Display hosted payment page
    Customer->>AnetSIM: Enter card details
    AnetSIM->>AnetSIM: Process payment
    AnetSIM-->>Browser: Show receipt page
    Browser->>Merchant: (Optional) Return via Link/GET/POST
    Merchant->>Merchant: Fulfillment via Silent Post

    %% Accept Hosted Flow
    Customer->>Browser: Initiate checkout
    Browser->>Merchant: Request payment
    Merchant->>Merchant: Call getHostedPaymentPageRequest (token)
    Merchant->>AnetAH: Redirect with token
    AnetAH-->>Browser: Display hosted payment page
    Customer->>AnetAH: Enter card details
    AnetAH->>AnetAH: Process payment
    AnetAH-->>Browser: Show payment result
    AnetAH-->>Merchant: Webhook (fulfillment)
    AnetAH-->>Browser: Redirect via Return URL
```

## Key Points
- Fingerprint replaced by Payment Token (getHostedPaymentPageRequest)
- Silent Post replaced by Webhooks for fulfillment
- Receipt Return (Link/GET/POST) replaced by Return URL navigation
- PCI scope further reduced; sensitive data never touches merchant site
- Accept Hosted supports modern security and compliance standards

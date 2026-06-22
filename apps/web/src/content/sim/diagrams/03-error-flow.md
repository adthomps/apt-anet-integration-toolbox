# SIM Error Flow Diagram

A diagram showing how errors are handled in Authorize.net SIM integrations.

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Browser
    participant Merchant as Merchant Site
    participant Anet as Authorize.net

    Customer->>Browser: Submit payment form
    Browser->>Merchant: Generate fingerprint
    Browser->>Anet: POST form to SIM endpoint
    Anet-->>Browser: Display error (invalid fingerprint, declined, etc.)
    Browser->>Merchant: (Optional) Retry or show error message
```

---

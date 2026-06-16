# DPM Relay Response Diagram

A diagram showing how the relay response mechanism works in Authorize.Net DPM, allowing merchants to display a custom receipt after payment.

```mermaid
sequenceDiagram
    autonumber
    participant Anet as Authorize.Net
    participant Merchant as Merchant Site
    participant Browser

    Anet->>Merchant: POST relay response (transaction result)
    Merchant->>Merchant: Parse transaction details
    Merchant-->>Browser: Display custom receipt/confirmation
```

---

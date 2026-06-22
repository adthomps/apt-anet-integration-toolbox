# Simple Checkout Payment Flow Diagram

A step-by-step sequence showing how Authorize.net Simple Checkout processes payments using a hosted button and payment form.

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Browser
    participant Merchant as Merchant Site
    participant Anet as Authorize.net

    Customer->>Browser: Click Simple Checkout button
    Browser->>Anet: Redirect to hosted payment form
    Customer->>Anet: Enter payment details
    Anet->>Anet: Process payment
    Anet-->>Customer: Show payment confirmation
    Anet-->>Merchant: Send email receipt/notification
```

---

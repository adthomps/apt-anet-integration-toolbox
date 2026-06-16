# Simple Checkout Error Flow Diagram

A diagram showing how errors are handled in Authorize.Net Simple Checkout integrations.

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Browser
    participant Anet as Authorize.Net

    Customer->>Browser: Click Simple Checkout button
    Browser->>Anet: Redirect to hosted payment form
    Customer->>Anet: Enter payment details
    Anet-->>Customer: Display error (declined, invalid, etc.)
    Customer->>Browser: Retry or exit
```

---

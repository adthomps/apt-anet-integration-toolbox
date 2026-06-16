# Invoicing Error Flow Diagram

A diagram showing how errors are handled in Authorize.Net Invoicing integrations.

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Browser
    participant Anet as Authorize.Net
    participant Merchant as Merchant Site

    Customer->>Browser: Click invoice payment link
    Browser->>Anet: Open hosted payment page
    Customer->>Anet: Enter payment details
    Anet-->>Customer: Display error (declined, invalid, etc.)
    Anet-->>Merchant: Notify of failed payment
    Customer->>Browser: Retry or exit
```

## Key Points
- Errors can occur due to declined cards, invalid details, or network issues.
- Customers are notified immediately on the hosted payment page.
- Merchants receive notifications of failed payments for follow-up.

## When to Use
- Testing error handling and user experience.
- Training support staff on common payment issues.
- Monitoring and improving payment reliability.

---

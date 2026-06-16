# Invoicing Payment Flow Diagram

A step-by-step sequence showing how Authorize.Net Invoicing processes payments from invoice creation to customer payment and confirmation.

```mermaid
sequenceDiagram
    autonumber
    participant Merchant as Merchant Site
    participant Anet as Authorize.Net
    participant Customer
    participant Browser

    Merchant->>Anet: Create and send invoice
    Anet-->>Customer: Email invoice with payment link
    Customer->>Browser: Click payment link
    Browser->>Anet: Open hosted payment page
    Customer->>Anet: Enter payment details
    Anet->>Anet: Process payment
    Anet-->>Customer: Show payment confirmation
    Anet-->>Merchant: Update invoice status
```

## Key Points
- Invoices are created and managed in the Merchant Interface.
- Customers pay securely via a hosted payment page.
- Payment status and confirmations are tracked automatically.
- No sensitive data is handled by your website.

## When to Use
- You need to bill customers for products or services.
- Want to automate payment reminders and tracking.
- Prefer a no-code, managed invoicing and payment solution.

---

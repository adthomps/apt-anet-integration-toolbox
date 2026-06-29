# Invoice Payment Flow

```mermaid
sequenceDiagram
    autonumber
    participant M as Merchant (MI Dashboard)
    participant A as Authorize.net
    participant C as Customer
    participant S as Your Server (optional)

    M->>A: Create invoice (line items, due date, customer email)
    A->>C: Email with unique Pay Now link
    C->>A: Clicks Pay Now → opens hosted payment page
    C->>A: Enters card or bank account data
    A->>A: Processes payment
    A-->>C: Payment confirmation email
    A-->>M: Payment confirmation email + transaction record
    A-->>S: Webhook — net.authorize.payment.authcapture.created
    S->>A: getTransactionDetailsRequest (transId from webhook)
    A-->>S: Full transaction details (amount, masked card, invoice number)
```

**Key points:**
- Your server never receives card data — PCI scope is SAQ A
- Webhook integration is optional but recommended for real-time order fulfillment
- Transaction ID links the webhook payload to the full transaction details

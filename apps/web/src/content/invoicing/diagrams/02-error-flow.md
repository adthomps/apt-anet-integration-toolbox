# Invoice Error and Retry Flow

```mermaid
sequenceDiagram
    autonumber
    participant C as Customer
    participant A as Authorize.net
    participant M as Merchant (MI Dashboard)

    C->>A: Opens invoice payment link
    C->>A: Enters payment details
    A-->>C: Error displayed (card declined, invalid data, etc.)
    note over C,A: Customer can retry on the same hosted form
    C->>A: Retries with corrected details
    A->>A: Payment approved
    A-->>C: Confirmation email
    A-->>M: Notification email

    note over M: Invoice status updates to Paid
    note over M: Declined attempts are visible in<br/>Search & Reports → Transaction Search
```

**Note:** Your server receives no notification of failed payment attempts. Monitor for overdue invoices by checking for invoices still in **Sent** status past their due date.

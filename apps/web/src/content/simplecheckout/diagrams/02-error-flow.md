# Simple Checkout Error Flow

```mermaid
sequenceDiagram
    autonumber
    participant C as Customer
    participant B as Browser
    participant A as Authorize.net

    C->>B: Clicks Simple Checkout button
    B->>A: Browser POSTs to Authorize.net hosted form
    C->>A: Enters payment details
    A-->>C: Displays error on hosted form<br/>(declined, invalid card, etc.)
    C->>A: Retries with corrected details (or abandons)
    note over C,A: Your server receives no notification<br/>of the failed attempt
```

**Note:** Unlike DPM or SIM, Simple Checkout has no relay response or error callback. If the customer abandons after a decline, you receive no notification. Use the [Transaction Reporting API](https://developer.authorize.net/api/reference/index.html#reporting) to audit transaction outcomes.

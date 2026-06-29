# Simple Checkout Payment Flow

```mermaid
sequenceDiagram
    autonumber
    participant C as Customer
    participant B as Browser
    participant M as Merchant Website
    participant A as Authorize.net

    C->>M: Views page with Simple Checkout button
    C->>B: Clicks payment button
    B->>A: Browser POSTs to secure2.authorize.net/order/simple<br/>(x_login, x_amount, x_description, x_show_form)
    A-->>C: Renders hosted payment form
    C->>A: Enters card details on Authorize.net form
    A->>A: Processes transaction
    A-->>C: Receipt page (or redirect to x_receipt_link_url)
    A-->>C: Customer confirmation email
    A-->>M: Merchant confirmation email
```

**Key points:**
- Your server is never involved in the payment flow
- Card data goes directly from browser to Authorize.net
- PCI scope: SAQ A (no card data touches your server)

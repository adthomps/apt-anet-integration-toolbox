# DPM Webhook Flow Diagram

A diagram showing how fulfillment can be handled using webhooks instead of relay response in Authorize.net DPM integrations.

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Browser
    participant Merchant as Merchant Site
    participant Anet as Authorize.net

    Customer->>Browser: Submit payment form
    Browser->>Merchant: Generate fingerprint
    Browser->>Anet: POST form to DPM endpoint
    Anet->>Anet: Process payment
    Anet-->>Merchant: POST webhook (transaction result)
    Merchant->>Merchant: Fulfillment logic (update order, send email, etc.)
    Merchant-->>Browser: Display custom receipt/confirmation
```

## Key Points
- Webhooks provide real-time transaction notifications for fulfillment.
- Reduces reliance on relay response for post-payment logic.
- Enables asynchronous order updates, emails, and inventory management.
- Improves reliability and scalability for modern integrations.

## When to Use
- You want to decouple fulfillment from the payment flow.
- Need real-time updates for order status, shipping, or notifications.
- Migrating away from relay response or legacy receipt handling.
- Building scalable, event-driven payment integrations.

---

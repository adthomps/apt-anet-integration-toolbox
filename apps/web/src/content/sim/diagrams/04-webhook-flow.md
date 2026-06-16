# SIM Webhook Flow Diagram

A diagram showing how fulfillment can be handled using webhooks in Authorize.Net SIM integrations (modernized approach).

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Browser
    participant Merchant as Merchant Site
    participant Anet as Authorize.Net

    Customer->>Browser: Submit payment form
    Browser->>Merchant: Generate fingerprint
    Browser->>Anet: POST form to SIM endpoint
    Anet->>Anet: Process payment
    Anet-->>Merchant: POST webhook (transaction result)
    Merchant->>Merchant: Fulfillment logic (update order, send email, etc.)
    Merchant-->>Browser: Display custom receipt/confirmation
```

## Key Points
- Webhooks allow for real-time, server-to-server fulfillment after payment.
- Avoids legacy Silent Post and relay response limitations.
- Supports modern event-driven workflows and integrations.
- Improves reliability and reduces PCI scope for merchants.

## When to Use
- You want to modernize SIM fulfillment logic.
- Need instant updates for order status, shipping, or notifications.
- Migrating away from Silent Post or relay response.
- Integrating with external systems or automation tools.

---

# DPM to Accept Hosted Migration Diagram

A diagram showing the migration flow from Authorize.Net DPM to Accept Hosted, highlighting key changes in payment initiation and fulfillment.

```mermaid
sequenceDiagram
    autonumber
    participant Merchant as Merchant Site
    participant DPM as DPM Integration
    participant AH as Accept Hosted
    participant Anet as Authorize.Net

    Merchant->>DPM: Review current DPM implementation
    DPM->>Merchant: Identify fingerprint, relay response, and custom logic
    Merchant->>AH: Implement getHostedPaymentPageRequest (token)
    AH->>Anet: Redirect user to hosted payment page
    Anet-->>Merchant: Webhook for fulfillment
    Merchant->>Merchant: Remove fingerprint and relay response logic
    Merchant->>Merchant: Test end-to-end payment flow
```

## Key Points
- Payment token replaces fingerprint for secure session initiation.
- Webhooks replace relay response for fulfillment and notifications.
- Hosted payment page managed by Authorize.Net reduces PCI scope.
- Migration involves removing legacy DPM logic and implementing Accept Hosted flows.
- Enables modern, secure, and scalable payment integration.

---

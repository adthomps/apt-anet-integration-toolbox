# Accept Hosted Integration Flow

A visual workflow showing how Accept Hosted provides a fully hosted payment page via iframe or redirect.

## Diagram

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Page as Your Page
    participant Server as Your Server
    participant Anet as Authorize.net
    participant Hosted as Hosted Payment Page

    Customer->>Page: Initiate checkout
    Page->>Server: Request payment session
    Server->>Anet: getHostedPaymentPageRequest
    Anet-->>Server: formToken (short-lived)
    Server-->>Page: Return formToken
    Page->>Hosted: Load iframe/redirect with token
    Customer->>Hosted: Enter payment details
    Hosted->>Anet: Process transaction
    Anet-->>Hosted: Transaction result
    Hosted-->>Page: iFrameCommunicator message
    Page->>Server: Verify transaction status
    Server-->>Page: Display confirmation
```

## Key Points

- **Fully Hosted**: Entire payment form on Authorize.net servers
- **PCI DSS SAQ A**: Lowest compliance burden
- **Token-Based**: Short-lived formToken for session security
- **Flexible Display**: iframe embed or full-page redirect

## When to Use

- Minimal PCI compliance requirements
- Quick integration without custom UI needs
- Recurring billing setups
- When you want Authorize.net to handle the entire payment UI

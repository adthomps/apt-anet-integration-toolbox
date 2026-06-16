# Accept.js UI Integration Flow

A visual workflow showing how Accept.js UI provides a pre-built payment form modal.

## Diagram

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Page as Your Page
    participant Modal as Accept.js Modal
    participant Anet as Authorize.net
    participant Server as Your Server

    Customer->>Page: Click "Pay Now" button
    Page->>Modal: Open secure payment modal
    Customer->>Modal: Enter card details
    Modal->>Anet: Tokenize payment data (HTTPS)
    Anet-->>Modal: Payment nonce + descriptor
    Modal-->>Page: responseHandler callback
    Page->>Server: Send nonce via form POST
    Server->>Anet: createTransactionRequest with nonce
    Anet-->>Server: Transaction result
    Server-->>Page: Redirect to confirmation
```

## Key Points

- **Pre-Built Modal**: No custom form styling needed
- **PCI DSS SAQ A**: Lowest compliance scope
- **Authorize.net Hosted**: Payment form served from Authorize.net
- **Button Integration**: Simple data attributes on payment button

## When to Use

- Quick integration with minimal development
- Standard checkout flows
- When PCI SAQ A compliance is required

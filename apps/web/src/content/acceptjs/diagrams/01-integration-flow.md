# Accept.js Integration Flow

A visual workflow showing how Accept.js tokenizes payment data client-side before server processing.

## Diagram

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Browser
    participant AcceptJS as Accept.js Library
    participant Anet as Authorize.net
    participant Server as Your Server

    Customer->>Browser: Enter payment details
    Browser->>AcceptJS: dispatchData(secureData)
    AcceptJS->>Anet: Tokenize card/bank data (HTTPS)
    Anet-->>AcceptJS: Payment nonce + descriptor
    AcceptJS-->>Browser: responseHandler callback
    Browser->>Server: Send nonce (not raw card data)
    Server->>Anet: createTransactionRequest with nonce
    Anet-->>Server: Transaction result
    Server-->>Browser: Display result to customer
```

## Key Points

- **Client-Side Tokenization**: Card data never touches your server
- **PCI DSS SAQ A-EP**: Reduced compliance scope
- **Nonce Security**: One-time use tokens expire in 15 minutes
- **HTTPS Required**: All communication is encrypted

## When to Use

- Custom payment forms with full UI control
- Single-page applications (React, Vue, Angular)
- Mobile web payment flows

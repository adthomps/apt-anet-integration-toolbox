# Accept Hosted – iFrame vs Redirect Flow

Side-by-side view of both display modes: iFrame (recommended) and full-page redirect.

## iFrame / Lightbox Mode

```mermaid
sequenceDiagram
    autonumber
    participant C as Customer
    participant B as Browser
    participant S as Merchant Server
    participant A as Authorize.net

    C->>B: Initiate checkout
    B->>S: Request form token
    S->>A: getHostedPaymentPageRequest<br/>(amount, transactionType, hostedPaymentSettings)
    A-->>S: formToken (15-min TTL)
    S-->>B: Checkout page with formToken

    B->>A: POST token to accept.authorize.net<br/>(target=anetFrame)
    A-->>B: Render hosted payment form in iFrame
    C->>B: Enter payment info in hosted form
    B->>A: Submit payment
    A->>A: Process transaction
    A-->>B: iFrameCommunicator message<br/>(action=transactResponse, response JSON)
    B->>S: POST transId + responseCode for verification
    S->>A: getTransactionDetailsRequest (verify)
    A-->>S: Transaction details
    S-->>C: Show receipt / confirmation
```

## Full-Page Redirect Mode

```mermaid
sequenceDiagram
    autonumber
    participant C as Customer
    participant B as Browser
    participant S as Merchant Server
    participant A as Authorize.net

    C->>B: Initiate checkout
    B->>S: Request form token
    S->>A: getHostedPaymentPageRequest
    A-->>S: formToken (15-min TTL)
    S-->>B: Page with hidden form (auto-submits)

    B->>A: Full-page POST to accept.authorize.net
    A-->>B: Render full-page hosted checkout
    C->>B: Enter payment info
    B->>A: Submit payment
    A->>A: Process transaction
    A-->>B: Authorize.net-hosted receipt page
    C->>B: Click "Continue" button
    B->>S: GET continue URL (with order ref)
    S->>A: getTransactionDetailsRequest (reconcile)
    A-->>S: Transaction details
    S-->>C: Show merchant receipt
```

## Key Differences

| | iFrame Mode | Redirect Mode |
|---|---|---|
| Customer stays on your domain | Yes | No |
| Transaction JSON in browser | Yes (`transactResponse`) | No |
| Receipt page | Yours to build | Authorize.net hosted (optional) |
| Requires iFrameCommunicator | Yes (HTTPS, same domain) | No |
| Reconciliation | Real-time via postMessage | After redirect via API/webhooks |
| Best for | Checkout with real-time confirmation | Simplest integration |

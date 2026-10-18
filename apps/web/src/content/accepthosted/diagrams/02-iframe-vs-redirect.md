# Accept Hosted – iFrame vs Redirect Flow

Both display modes share session creation. These diagrams describe the toolbox result path, which reads recorded status rather than reconciling fresh gateway state.

## iFrame / Lightbox Mode

```mermaid
sequenceDiagram
    autonumber
    participant C as Customer
    participant B as Merchant Browser
    participant S as Toolbox Worker
    participant A as Authorize.net
    C->>B: Initiate checkout
    B->>S: POST /api/accept-hosted-token
    S->>A: getHostedPaymentPageRequest
    A-->>S: Form token
    S-->>B: Token, gatewayUrl, referenceId
    B->>A: Form POST into hosted iframe
    C->>A: Enter and submit payment in hosted form
    A-->>B: iFrameCommunicator transactResponse
    B->>B: Check sender, close form, open pending result
    B->>S: GET /api/payment-status with identifiers
    S->>S: Read recorded D1/KV status
    S-->>B: Recorded outcome or unresolved result
```

Cancel before submission sends `action=cancel`; the toolbox closes the form and clears its token. It does not issue a refund or void.

## Full-Page Redirect Mode

```mermaid
sequenceDiagram
    autonumber
    participant C as Customer
    participant B as Merchant Browser
    participant S as Toolbox Worker
    participant A as Authorize.net
    C->>B: Initiate checkout
    B->>S: POST /api/accept-hosted-token
    S->>A: getHostedPaymentPageRequest
    A-->>S: Form token
    S-->>B: Token, gatewayUrl, referenceId
    B->>A: Full-page form POST
    C->>A: Enter and submit payment
    A-->>C: Hosted receipt page
    C->>B: Continue to configured result URL
    B->>B: Start result as pending
    B->>S: GET /api/payment-status with referenceId
    S->>S: Read recorded D1/KV status
    S-->>B: Recorded outcome or unresolved result
```

Cancel before submission follows the configured `/policies/cancel-policy` URL. Continue and Cancel navigation do not prove a transaction outcome or update a payment record.

## Key Differences

| Characteristic | iFrame Mode | Redirect Mode |
|---|---|---|
| Hosted checkout placement | Embedded in merchant page | Full-page provider navigation |
| Browser completion signal | Communicator transaction message | Continue URL navigation |
| Requires iFrameCommunicator | Yes, HTTPS on the merchant domain | No |
| Result page | Pending until recorded status is read | Pending until recorded status is read |
| Fresh gateway reconciliation by result page | Not implemented | Not implemented |

## Independent Notifications

When configured, Authorize.net sends webhook events independently to the receiver. This toolbox verifies and logs them; it does not implement order fulfillment or guarantee that result-page storage is updated by those events. Notifications can arrive independently of browser navigation.

## Evidence

Runtime sources: `AcceptHostedForm.tsx`, `PaymentResult.tsx`, `apps/worker/src/routes/acceptHosted.js`, `paymentStatus.js`, and `webhookEvents.js`.

Provider reference: [Authorize.net Accept Hosted](https://developer.authorize.net/api/reference/features/accept-hosted.html).

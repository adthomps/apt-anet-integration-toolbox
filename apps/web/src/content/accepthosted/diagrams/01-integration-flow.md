# Accept Hosted Integration Flow

Toolbox browser flow (sandbox/reference). Browser completion and recorded server status are separate. This diagram does not represent an order fulfillment implementation.

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Page as Merchant Browser
    participant Server as Toolbox Worker
    participant Anet as Authorize.net API
    participant Hosted as Hosted Payment Form

    Customer->>Page: Initiate checkout
    Page->>Server: POST /api/accept-hosted-token
    Server->>Anet: getHostedPaymentPageRequest
    Anet-->>Server: Form token
    Server-->>Page: Token, gatewayUrl, referenceId
    Page->>Hosted: Form POST with token
    Customer->>Hosted: Submit payment details
    Hosted->>Anet: Process payment
    Anet-->>Hosted: Transaction outcome
    alt Embedded form
        Hosted-->>Page: iFrameCommunicator transactResponse
    else Redirect
        Hosted-->>Customer: Hosted receipt
        Customer->>Page: Continue to merchant result URL
    end
    Page->>Page: Start result as pending
    Page->>Server: GET /api/payment-status
    Server->>Server: Read recorded D1/KV status
    Server-->>Page: Recorded outcome, pending, or lookup error
```

## Separate Signals

| Signal | What this toolbox does |
|---|---|
| Embedded `transactResponse` | Checks sender and action, closes the form, opens a pending result page |
| Redirect Continue URL | Returns the browser to the result page with a reference ID; navigation alone proves no outcome |
| `GET /api/payment-status` | Reads stored D1/KV status; it does not perform a fresh gateway lookup |
| Authorize.net Webhooks | Independently verifies signatures and logs received events; it does not fulfill orders |

A final status record may be unavailable. The result page can remain pending; review the merchant system before another payment attempt. The separate `GET /api/transaction-details` route is not called by this result-page flow.

## Key Points

- Payment details are entered in the provider-hosted form.
- Open the form within the token validity window; request a fresh session when needed.
- Embedded mode uses an HTTPS communicator on the merchant domain; redirect mode does not.
- Webhook notifications are independent of browser completion and are not ordered by this diagram.
- This reference does not certify production readiness or implement settlement and fulfillment.

## Evidence

See the toolbox implementation guide and API examples for configuration. Runtime sources: `AcceptHostedForm.tsx`, `PaymentResult.tsx`, `acceptHosted.js`, and `paymentStatus.js`.

Provider reference: [Authorize.net Accept Hosted](https://developer.authorize.net/api/reference/features/accept-hosted.html).

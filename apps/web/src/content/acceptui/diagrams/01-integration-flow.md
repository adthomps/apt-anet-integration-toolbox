# AcceptUI Integration Flow

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Page as Your Page
    participant Modal as AcceptUI Modal<br/>(Authorize.net hosted)
    participant Server as Your Server
    participant Anet as Authorize.net

    Customer->>Page: Click Pay Now button
    Page->>Modal: Open Authorize.net hosted modal
    Customer->>Modal: Enter card or bank details
    Modal->>Anet: Tokenize payment data (HTTPS)
    Anet-->>Modal: opaqueData nonce (~15 min TTL)
    Modal-->>Page: responseHandler callback (opaqueData)
    Page->>Server: POST opaqueData (never raw card data)
    Server->>Anet: createTransactionRequest with opaqueData
    Anet-->>Server: Synchronous transaction result
    Server-->>Page: Show customer success or error
    Anet-->>Server: Webhook — net.authorize.payment.authcapture.created
    Server->>Server: Verify X-ANET-Signature, fulfill order
```

## Three Confirmation Signals

| Step | Signal | Use For |
|---|---|---|
| Step 6 | `responseHandler` callback | Close modal, show loading state |
| Step 9 | `createTransactionRequest` response | Immediate checkout UI feedback |
| Step 11 | Webhook `authcapture.created` | Authoritative order fulfillment |

The webhook fires even if the customer closes the browser at step 10. Use it for fulfillment, not the browser-side signals.

## Key Points

- Card data never reaches your server — tokenized inside the hosted modal (step 3–4)
- PCI scope: SAQ A (Authorize.net hosts the card fields)
- Verify `X-ANET-Signature` on every webhook before processing
- Enforce nonce single-use server-side
- Use `jstest.authorize.net/v3/AcceptUI.js` for sandbox, `js.authorize.net/v3/AcceptUI.js` for production

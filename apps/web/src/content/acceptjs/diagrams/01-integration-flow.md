# Accept.js Integration Flow

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Browser
    participant AcceptJS as Accept.js Library
    participant Server as Your Server
    participant Anet as Authorize.net

    Customer->>Browser: Enter payment details (custom form)
    Browser->>AcceptJS: Accept.dispatchData(secureData)
    AcceptJS->>Anet: Tokenize card/bank data (HTTPS)
    Anet-->>AcceptJS: opaqueData (nonce, ~15 min TTL)
    AcceptJS-->>Browser: responseHandler callback
    Browser->>Server: POST opaqueData (never raw card data)
    Server->>Anet: createTransactionRequest with opaqueData
    Anet-->>Server: Synchronous transaction result
    Server-->>Browser: Show customer success or error page
    Anet-->>Server: Webhook — net.authorize.payment.authcapture.created
    Server->>Server: Verify X-ANET-Signature, fulfill order
```

## Two Confirmation Signals

| Step | Signal | Use For |
|---|---|---|
| Step 8 | `createTransactionRequest` response | Immediate checkout UI feedback |
| Step 10 | Webhook `authcapture.created` | Authoritative order fulfillment |

Use both. The synchronous response is for UX. The webhook is the durable, signed confirmation — it fires even if the browser closes before your response arrives.

## Key Points

- Card data never reaches your server — tokenized at step 2–3
- PCI scope: SAQ A-EP (your page loads and controls the form)
- Nonce is single-use; enforce this server-side
- Verify `X-ANET-Signature` on every incoming webhook before processing
- Use `jstest.authorize.net/v1/Accept.js` for sandbox, `js.authorize.net/v1/Accept.js` for production

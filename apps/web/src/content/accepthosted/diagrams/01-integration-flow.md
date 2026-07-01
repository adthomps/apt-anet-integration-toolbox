# Accept Hosted Integration Flow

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
    Anet-->>Server: formToken (15 min TTL, single-use)
    Server-->>Page: Return formToken
    Page->>Hosted: Load iframe or redirect with token
    Customer->>Hosted: Enter payment details
    Hosted->>Anet: Process transaction
    Anet-->>Hosted: Transaction result
    Hosted-->>Page: iFrameCommunicator transactResponse
    Page->>Page: Show customer confirmation UI
    Anet-->>Server: Webhook — net.authorize.payment.authcapture.created
    Server->>Server: Verify X-ANET-Signature, fulfill order
```

## Three Confirmation Signals

| Step | Signal | Use For |
|---|---|---|
| Step 10 | `iFrameCommunicator` `transactResponse` | Close iFrame, show customer success/error |
| Step 11 | Continue URL redirect (redirect mode) | Customer navigation |
| Step 12 | Webhook `authcapture.created` | Authoritative order fulfillment |

The webhook fires even if the customer closes the browser at step 10. Always use it for fulfillment — never rely solely on the browser-side signals.

## Key Points

- Card data never reaches your server (SAQ A)
- `formToken` is single-use and expires after 15 minutes — generate a new one per checkout
- iFrame mode requires an `iFrameCommunicator.html` page served over HTTPS on your domain
- Verify `X-ANET-Signature` on every webhook before processing
- Use `apitest.authorize.net` for sandbox, `api2.authorize.net` for production

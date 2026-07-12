# REST Webhook Event Delivery Flow

```mermaid
sequenceDiagram
    autonumber
    participant Server as Merchant Server
    participant Anet as Authorize.net
    participant Endpoint as Registered Webhook URL

    Server->>Anet: POST /rest/v1/webhooks (url, eventTypes, status=active)
    Anet-->>Server: webhookId (subscription created)
    Note over Anet: Later — a payment/customer/fraud event occurs
    Anet->>Endpoint: POST event (HMAC-SHA512 signed, X-ANET-Signature header)
    Endpoint->>Endpoint: Recompute HMAC-SHA512 of raw body with Signature Key
    alt Signature valid
        Endpoint->>Endpoint: Process event (idempotent, keyed by notificationId)
        Endpoint-->>Anet: HTTP 200
    else Signature invalid
        Endpoint-->>Anet: HTTP 401/403 (do not process)
    end
    Note over Anet,Endpoint: Non-200 response triggers Authorize.net retry
```

## Key Points

- `X-ANET-Signature` is signed with the **Signature Key**, a separate secret from the Transaction Key — rotate independently.
- Always verify the signature before processing; never trust the payload on receipt alone.
- Return HTTP 200 quickly and do fulfillment work asynchronously — any other status triggers retries.
- Use `notificationId` as an idempotency key since the same event may be delivered more than once.
- Card data never appears in webhook payloads — fetch full details with `getTransactionDetailsRequest` (XML/JSON API) if needed.

## When To Use

- Any integration that needs an authoritative, durable payment/customer/fraud event signal instead of relying solely on a synchronous API response or browser-mediated relay/postMessage flow.
- ISV/partner platforms also pairing this with OAuth (`/oauth/v1/token`) for merchant-authorized API access.

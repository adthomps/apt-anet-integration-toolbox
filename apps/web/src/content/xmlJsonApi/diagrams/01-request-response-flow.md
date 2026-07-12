# XML/JSON API Request/Response Flow

```mermaid
sequenceDiagram
    autonumber
    participant Server as Merchant Server
    participant Anet as api2.authorize.net/xml/v1/request.api

    Server->>Server: Build createTransactionRequest (or CIM/ARB request)
    Server->>Server: Attach merchantAuthentication (API Login ID + Transaction Key)
    Server->>Anet: POST JSON or XML request
    Anet-->>Server: JSON/XML response (messages.resultCode)
    alt resultCode is Ok
        Server->>Server: Read transactionResponse.transId, authCode, responseCode
        Server->>Server: Persist transId for reconciliation
    else resultCode is Error
        Server->>Server: Read messages.message[].code/text, surface safe error
    end
    Anet-->>Server: REST Webhook (async, authoritative confirmation)
```

## Key Points

- Every request carries `merchantAuthentication` — API Login ID + Transaction Key must stay server-side.
- Always check `messages.resultCode` before trusting `transactionResponse` fields.
- The synchronous response is good enough for checkout UI feedback; treat the paired REST Webhook event as the authoritative, durable confirmation.
- Use `opaqueData` nonces (from Accept.js/AcceptUI) instead of raw card fields to keep this call at SAQ A-EP rather than SAQ D.

## When To Use

- Any direct server-to-Authorize.net integration: payments, CIM profiles, ARB subscriptions, reporting.
- Whenever you need the modern JSON request/response shape instead of legacy NVP or SOAP.

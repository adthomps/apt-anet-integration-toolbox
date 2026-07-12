# NVP (AIM) Request/Response Flow

```mermaid
sequenceDiagram
    autonumber
    participant Server as Merchant Server
    participant Anet as secure.authorize.net/gateway/transact.dll

    Server->>Server: Build x_login, x_tran_key, x_type, x_card_num, x_exp_date, x_amount
    Server->>Server: Set x_version=3.1, x_delim_data=TRUE, x_delim_char=|
    Server->>Anet: POST key=value form body
    Anet-->>Server: Pipe-delimited response string
    Server->>Server: Split on "|" — position 1 = response code (1=Approved, 2=Declined, 3=Error)
    Server->>Server: Log transaction ID (position 7) for reconciliation
```

## Key Points

- Raw card data is posted directly from your server — this is the highest PCI scope tier (SAQ D).
- The response is a pipe-delimited string, not JSON — parsing by field position is required.
- `x_login` and `x_tran_key` must be stored as encrypted server-side secrets, never logged or exposed to the client.
- Every AIM operation (`AUTH_CAPTURE`, `AUTH_ONLY`, `CREDIT`, `VOID`) has a direct equivalent in the XML/JSON API's `createTransactionRequest`.

## When To Use

- Maintaining an existing AIM server-to-server integration.
- Understanding the legacy NVP flow before migrating to the XML/JSON API with `opaqueData` nonces (which reduces PCI scope significantly).

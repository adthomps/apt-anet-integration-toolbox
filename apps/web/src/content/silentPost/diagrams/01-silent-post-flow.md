# Silent Post Flow Diagram

A diagram showing the full path of a SIM/DPM transaction result through Silent Post to this toolbox's Worker receiver.

```mermaid
sequenceDiagram
    autonumber
    participant Customer
    participant Anet as Authorize.net
    participant Worker as Worker Receiver (/api/silent-post)
    participant DB as D1 (pending_payments + silent_post_events)

    Customer->>Anet: Submit SIM/DPM payment form
    Anet->>Anet: Process transaction
    Anet-->>Worker: POST form-encoded result (no signature)
    Worker->>Worker: Match x_login against configured API login IDs
    Worker->>DB: Upsert pending_payments (by reference_id, then trans_id, else orphan insert)
    Worker->>DB: Append summary row to silent_post_events (credential_set, response, date)
    Worker-->>Anet: 200 OK (always, regardless of persistence outcome)
    Anet-->>Customer: Redirect / relay response (UX only, not authoritative)
```

## Key Points

- The customer's browser redirect and the Silent Post delivery are independent — one can succeed while the other fails.
- There's no signature to verify, so environment (Sandbox/CAS vs Production) is inferred from `x_login`, not cryptographically confirmed.
- The Worker always returns `200 OK`, mirroring the always-200 contract used by the Authorize.net Webhooks receiver, so persistence hiccups don't cause indefinite retries.

## When to Use

- Understanding why a Silent Post delivery might arrive even if the customer never sees a confirmation page (or vice versa).
- Debugging why a `pending_payments` row wasn't created — check the correlation order (reference_id → trans_id → orphan insert).

# Silent Post → Webhooks Migration Diagram

Comparing the legacy Silent Post notification path against the modern Authorize.net Webhooks path.

```mermaid
flowchart LR
    subgraph Legacy["Legacy: SIM/DPM + Silent Post"]
        A1[Customer submits SIM/DPM form] --> A2[Authorize.net processes transaction]
        A2 --> A3["POST form-encoded result\n(no signature)"]
        A3 --> A4[Merchant infers environment\nfrom x_login]
        A4 --> A5["Fulfillment\n(should cross-check status)"]
    end

    subgraph Modern["Modern: Accept Hosted + Webhooks"]
        B1[Customer submits Accept Hosted form] --> B2[Authorize.net processes transaction]
        B2 --> B3["POST signed JSON event\n(X-Anet-Signature)"]
        B3 --> B4[Merchant verifies HMAC-SHA512\nsignature]
        B4 --> B5["Fulfillment\n(signature-verified, safe to trust)"]
    end
```

## Key Points

- Both paths deliver a server-to-server result independent of the customer's browser.
- The modern path adds cryptographic proof of authenticity (`X-Anet-Signature`) that the legacy path never had.
- Fulfillment logic in the legacy path should still cross-check status via a direct API lookup before trusting the delivery — the modern path removes that necessity.

## When to Use

- Making the case internally for migrating off SIM/DPM.
- Scoping what changes (UI layer, notification verification, field mapping) when planning the migration.

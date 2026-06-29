# SIM Relay Response Flow

SIM's relay response is a browser-mediated callback used for UX navigation after payment. Authorize.net POSTs the transaction result to your `x_relay_url`, and your handler must respond with HTML that redirects the customer. This is **not** suitable for order fulfillment — use webhooks for that.

```mermaid
sequenceDiagram
    autonumber
    participant C as Customer
    participant B as Browser
    participant M as Merchant Server
    participant A as Authorize.net

    C->>M: Loads checkout page
    M->>M: Generate fingerprint (HMAC-SHA512)
    M-->>B: SIM HTML form (x_login, x_fp_hash, x_relay_url, etc.)
    B->>A: POST form to transact.dll
    A-->>B: Hosted payment page
    C->>A: Enters card data
    A->>A: Processes transaction
    A->>M: POST relay response to x_relay_url<br/>(transaction result fields)
    M-->>A: HTML redirect response<br/>(&lt;html&gt;&lt;script&gt;window.location='...';&lt;/script&gt;&lt;/html&gt;)
    A-->>B: Renders redirect HTML in browser
    B->>M: Customer lands on receipt/error page
```

## Key Points

- The relay POST goes from Authorize.net **to your server** — not from the browser directly
- Your handler must respond with HTML containing a JavaScript redirect (not HTTP 302)
- Must respond within **10 seconds** or Authorize.net shows an error page
- Validate `x_SHA2_Hash` in the relay POST before trusting any field values
- The relay response is for **UX navigation only** — use webhooks for authoritative order fulfillment

## Relay Response vs. Webhooks

| | Relay Response | Webhooks |
|---|---|---|
| Initiated by | Authorize.net → your server (sync, during transaction) | Authorize.net → your server (async, after authorization) |
| Response required | Yes — HTML redirect within 10s | HTTP 200 within 5s |
| Signed | `x_SHA2_Hash` (HMAC-SHA512 over field list) | `X-ANET-Signature` header |
| Retry on failure | No | Yes — automatic retry |
| Use for fulfillment | No — unreliable | Yes — authoritative |

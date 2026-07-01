# Accept.js – Overview

Accept.js is Authorize.net's **client-side tokenization library** that converts payment data into a one-time-use token (`opaqueData`) so your server can create transactions **without receiving raw card or bank account data**.

Accept.js supports two primary UI approaches:
- **Custom form fields** on your site + `Accept.dispatchData(...)` — your page collects the fields
- **AcceptUI** — hosted lightbox form built on Accept.js, documented separately

## When to Use Accept.js (Custom Fields)

Use Accept.js when you want:
- A fully custom checkout UI with your own form fields and styling
- Client-side tokenization to reduce PCI scope (SAQ A-EP)
- Client-side validation and clear error handling in your UX

## Core Flow

```
1. Load Accept.js (sandbox or production CDN)
2. Collect payment data in the browser (card or bank fields)
3. Call Accept.dispatchData(secureData, responseHandler)
4. Receive opaqueData.dataDescriptor + opaqueData.dataValue (~15 min validity)
5. POST opaqueData to your server (never raw card data)
6. Server calls createTransactionRequest using opaqueData
7. Authorize.net fires a webhook → your server confirms the transaction authoritative result
```

## What You Still Must Do (Server-Side)

Accept.js only produces a nonce. Your server is responsible for:
- Calling `createTransactionRequest` with `opaqueData` to charge the card
- Validating the amount and order details server-side
- Registering a **webhook endpoint** to receive the authoritative payment result
- Verifying `X-ANET-Signature` on all incoming webhook events
- Enforcing nonce single-use (store hash briefly to prevent replay)

## Event Feedback: Sync + Webhook

| Signal | Timing | Use For |
|---|---|---|
| `createTransactionRequest` response | Synchronous, immediate | Checkout UI feedback (show success/error to customer) |
| Webhook `authcapture.created` | Async, after authorization | Authoritative order fulfillment, audit log |

Use both. The synchronous response gives the customer immediate feedback. The webhook is the durable, signed record you fulfill against.

## Accept.js vs AcceptUI vs Accept Hosted

| | Accept.js | AcceptUI | Accept Hosted |
|---|---|---|---|
| **Card form location** | Your page (custom fields) | Authorize.net hosted modal | Authorize.net hosted page |
| **PCI scope** | SAQ A-EP | SAQ A | SAQ A |
| **Server notification** | Webhook | Webhook | Webhook (+ iFrameCommunicator) |
| **UI control** | Full | Partial (button + modal) | Minimal |

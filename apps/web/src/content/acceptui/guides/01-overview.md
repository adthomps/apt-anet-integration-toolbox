# AcceptUI – Overview

AcceptUI is Authorize.net's **hosted payment information form** workflow. Instead of collecting card fields in your own form, you embed an Authorize.net-hosted, mobile-optimized payment lightbox that returns a one-time-use nonce (`opaqueData`). Card data never touches your server.

## When to Use AcceptUI

Use AcceptUI when you want:
- **SAQ A** PCI scope — Authorize.net hosts the card fields, not your page
- A simple "Pay" button that launches a polished hosted form
- Minimal front-end work — no custom field styling or validation required

## Core Flow

```
1. Load AcceptUI.js (sandbox or production CDN)
2. Render an AcceptUI button with required data-* attributes
3. Customer enters payment info in the Authorize.net hosted modal
4. Your responseHandler receives opaqueData.dataDescriptor + opaqueData.dataValue
5. POST opaqueData to your server (never raw card data)
6. Server calls createTransactionRequest using opaqueData
7. Authorize.net fires a webhook → your server confirms the authoritative result
```

## What You Still Must Do (Server-Side)

AcceptUI only tokenizes payment data. Your server is responsible for:
- Calling `createTransactionRequest` with `opaqueData` to charge the card
- Validating the amount and order details server-side
- Registering a **webhook endpoint** to receive the authoritative payment result
- Verifying `X-ANET-Signature` on all incoming webhook events

## Event Feedback: Sync + Webhook

| Signal | Timing | Use For |
|---|---|---|
| `responseHandler` callback | In-browser, after tokenization | Hand off to server, show loading state |
| `createTransactionRequest` response | Synchronous from your server | Checkout UI feedback (success/error) |
| Webhook `authcapture.created` | Async, after authorization | Authoritative order fulfillment |

Use all three in sequence. The webhook is the durable, signed confirmation you fulfill against.

## AcceptUI vs Accept.js vs Accept Hosted

| | AcceptUI | Accept.js (custom) | Accept Hosted |
|---|---|---|---|
| **Card form location** | Authorize.net modal (on your page) | Your page (custom fields) | Authorize.net hosted page |
| **PCI scope** | SAQ A | SAQ A-EP | SAQ A |
| **UI control** | Partial (button + modal) | Full | Minimal |
| **Server notification** | Webhook | Webhook | Webhook + iFrameCommunicator |

# Accept Hosted – Overview

Accept Hosted is Authorize.net's fully hosted payment page — a mobile-optimized checkout served from Authorize.net's infrastructure that achieves **SAQ A PCI compliance** because card data never touches your server.

## When to Use Accept Hosted

- Fastest path to production — minimal server-side code
- Lowest PCI scope (SAQ A) — Authorize.net handles the entire payment form
- Support for cards, eCheck, and stored customer profiles
- Works as an iFrame embed or a full-page redirect

## Core Flow

```
1. Server calls getHostedPaymentPageRequest → receives a short-lived formToken
2. Client POSTs formToken to Authorize.net's hosted payment URL (iframe or redirect)
3. Customer enters payment details on Authorize.net's hosted page
4. Authorize.net processes the transaction
5. iFrameCommunicator fires transactResponse → update checkout UI
6. Authorize.net fires a webhook → server confirms authoritative result and fulfills order
```

## Event Feedback: Three Signals

| Signal | Timing | Use For |
|---|---|---|
| `iFrameCommunicator` `transactResponse` | Synchronous, in-browser | Show customer success/error, close iFrame |
| Continue URL redirect | Synchronous, after payment | Customer navigation (redirect mode) |
| **Webhook** `authcapture.created` | Async, after authorization | Authoritative order fulfillment |

**Do not use the iFrameCommunicator message or the continue URL alone for order fulfillment.** Both can be missed if the customer closes the browser mid-flow. The webhook always fires and is the reliable server-side signal.

## What You Still Must Do

- Generate a fresh `formToken` for each checkout session (tokens expire in 15 minutes, single-use)
- Host an `iFrameCommunicator.html` page for iFrame mode
- Register a webhook endpoint for `net.authorize.payment.authcapture.created`
- Verify `X-ANET-Signature` on every incoming webhook before processing

## Accept Hosted vs Other Methods

| | Accept Hosted | AcceptUI | Accept.js |
|---|---|---|---|
| **Hosts payment form** | Authorize.net | Authorize.net (modal) | Your page |
| **PCI scope** | SAQ A | SAQ A | SAQ A-EP |
| **Server notification** | Webhook + iFrameCommunicator | Webhook | Webhook |
| **UI control** | Minimal | Partial | Full |

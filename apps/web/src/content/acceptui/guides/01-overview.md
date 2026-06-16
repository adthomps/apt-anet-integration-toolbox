# AcceptUI – Overview

AcceptUI is the **hosted payment information form** workflow of Accept.js. Instead of you collecting card/bank fields in your own form, you embed an **Authorize.net-hosted, mobile-optimized payment information lightbox/iframe** that returns a **one-time-use payment nonce** (`opaqueData`). fileciteturn2file0

## When to use AcceptUI
Use AcceptUI when you want:
- **SAQ A** posture for payment-data collection (hosted fields) fileciteturn2file0
- Control of your checkout page, but you don’t want to handle card number/exp/cvv fields yourself
- A simple “Pay” button that launches the hosted payment form

## What you still have to do (server-side)
AcceptUI only tokenizes payment data. You must still:
- Send `createTransactionRequest` (or other API calls) from your server using `opaqueData` in place of raw payment data fileciteturn2file0

## Core flow
1. Load AcceptUI.js (sandbox vs production CDN) fileciteturn2file0
2. Render an **AcceptUI button** with required `data-*` attributes fileciteturn2file0
3. Customer enters payment info in the hosted form
4. Your `responseHandler` receives `opaqueData.dataDescriptor` + `opaqueData.dataValue` (nonce, valid ~15 minutes) fileciteturn2file0
5. Send opaqueData to your server → server calls `createTransactionRequest`

## AcceptUI vs Accept Hosted
- AcceptUI is a **hosted payment info form** embedded in your page (lightbox), then you create the transaction via API.
- Accept Hosted is a **fully hosted checkout/receipt experience** driven by a `getHostedPaymentPageRequest` token.

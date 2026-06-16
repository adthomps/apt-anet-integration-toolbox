# Accept.js – Overview

Accept.js is Authorize.net’s **client-side tokenization library** that converts payment data into a one-time-use token (`opaqueData`) so your server can create transactions **without receiving raw card/bank account data**.

Accept.js supports two primary UI approaches:
- **Custom form fields** on your site + `Accept.dispatchData(...)` (your page collects the fields)
- **AcceptUI** (hosted lightbox form). AcceptUI is built on Accept.js but is documented separately.

## When to use Accept.js (custom fields)
Use Accept.js when you want:
- A fully custom checkout UI (your own form fields and styling)
- Tokenization to reduce PCI scope (still follow your compliance guidance)
- Client-side validation and clear error handling in your UX

## What you still must do (server-side)
Accept.js only produces a nonce (`opaqueData`). You must still:
- Call `createTransactionRequest` (and/or CIM/ARB flows) from your server using `opaqueData`.

## Core flow
1. Load the Accept.js library (sandbox vs production)
2. Collect payment data in the browser (card or bank)
3. Call `Accept.dispatchData(...)` with auth + payment data
4. Receive `opaqueData.dataDescriptor` + `opaqueData.dataValue` (~15 min validity)
5. Send opaqueData to your server
6. Server calls Authorize.net transaction APIs using opaqueData

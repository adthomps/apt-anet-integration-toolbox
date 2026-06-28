# Accept.js – Quickstart

Get Accept.js running end-to-end in under 15 minutes: load the library, collect card or bank data, call `dispatchData`, and process the returned `opaqueData` nonce from your server.


## Prereqs
- API Login ID (used client-side for tokenization auth)
- Public Client Key (used client-side)
- Transaction Key (server-side only)

## Step 1: Load Accept.js
Sandbox:
```html
<script src="https://jstest.authorize.net/v1/Accept.js"></script>
```
Production:
```html
<script src="https://js.authorize.net/v1/Accept.js"></script>
```

## Step 2: Create a payment form (card example)
Collect card number, expiration, and CVV (do not log these fields).

## Step 3: Dispatch tokenization request
Call `Accept.dispatchData(...)` with:
- authData: apiLoginID + clientKey
- cardData or bankData

## Step 4: Handle response
- If OK: capture `opaqueData` and submit to server
- If Error: display messages to user (don’t expose internals)

## Step 5: Server calls createTransactionRequest
Use `payment.opaqueData` in the API request, never raw PAN/bank data.

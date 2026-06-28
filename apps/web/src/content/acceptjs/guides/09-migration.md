---
type: "technical"
---

# Migrating to Accept.js

Step-by-step migration paths from AIM, DPM, and SIM to Accept.js, plus the one-line CDN change needed to upgrade from Accept.js v1 to v2.


## Who This Guide Is For

Developers migrating from:
- **AIM** (Advanced Integration Method) — card data POSTed through your server
- **DPM** (Direct Post Method) — card data POSTed directly from browser to Authorize.net
- **SIM** (Server Integration Method) — hosted redirect, now wanting merchant-hosted fields
- **AcceptJS v1** → v2 upgrade (minor API change)

## AIM → Accept.js

AIM sent raw card data from browser → your server → Authorize.net. Your server was in the card data path, raising PCI scope to SAQ D.

Accept.js replaces the card field values with a one-time nonce (`opaqueData`) before form submission — your server never sees card numbers.

### What Changes

| | AIM | Accept.js |
|---|---|---|
| Card fields | Your page (merchant-hosted) | Your page (merchant-hosted) |
| Card data path | Browser → your server → Authorize.net | Browser → Authorize.net (tokenize) → your server (nonce only) |
| Server receives | `cardNumber`, `expDate`, `cardCode` | `dataDescriptor` + `dataValue` (nonce) |
| PCI scope | SAQ D | SAQ A-EP |

### Migration Steps

**1. Add Accept.js to your checkout page:**

```html
<!-- Sandbox -->
<script src="https://jstest.authorize.net/v1/Accept.js" charset="utf-8"></script>
<!-- Production: https://js.authorize.net/v1/Accept.js -->
```

**2. Add `id` attributes to your existing card fields (or keep your field structure — just reference them in `cardData`):**

```html
<input type="text" id="cardNumber" autocomplete="off" />
<input type="text" id="expMonth" />
<input type="text" id="expYear" />
<input type="text" id="cardCode" autocomplete="off" />
```

**3. Prevent default form submit — tokenize first:**

```javascript
document.getElementById("payForm").addEventListener("submit", function(e) {
  e.preventDefault(); // stop the form from submitting card data

  var authData = {
    clientKey: "YOUR_PUBLIC_CLIENT_KEY",
    apiLoginID: "YOUR_API_LOGIN_ID"
  };
  var cardData = {
    cardNumber: document.getElementById("cardNumber").value,
    month: document.getElementById("expMonth").value,
    year: document.getElementById("expYear").value,
    cardCode: document.getElementById("cardCode").value
  };

  Accept.dispatchData({ authData: authData, cardData: cardData }, function(response) {
    if (response.messages.resultCode === "Error") {
      // show error to user
      return;
    }
    // Clear card fields immediately after tokenization
    document.getElementById("cardNumber").value = "";
    document.getElementById("cardCode").value = "";

    // Submit nonce to your server
    document.getElementById("dataDescriptor").value = response.opaqueData.dataDescriptor;
    document.getElementById("dataValue").value = response.opaqueData.dataValue;
    document.getElementById("payForm").submit();
  });
});
```

**4. On your server: replace card fields with `opaqueData` in `createTransactionRequest`:**

```json
// Before (AIM — remove this)
"payment": {
  "creditCard": {
    "cardNumber": "4111111111111111",
    "expirationDate": "2026-12",
    "cardCode": "123"
  }
}

// After (Accept.js — use this)
"payment": {
  "opaqueData": {
    "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
    "dataValue": "<NONCE_FROM_BROWSER>"
  }
}
```

**5. Add hidden fields to your form for the nonce:**

```html
<input type="hidden" id="dataDescriptor" name="dataDescriptor" />
<input type="hidden" id="dataValue" name="dataValue" />
```

## DPM → Accept.js

DPM posted card data directly from the browser to Authorize.net via a hidden iframe. Accept.js is cleaner: it tokenizes inline and returns a nonce to your page.

Key difference: DPM's relay URL server-side post-back is replaced by a standard form submit to your server carrying only the nonce.

**Remove:**
- `x_relay_url` hidden field and relay URL server endpoint
- `x_login`, `x_amount` fields in the DPM form

**Add:** Accept.js + `dispatchData` + nonce form submit (same as AIM migration above).

## SIM → Accept.js

SIM redirected customers away to Authorize.net. Accept.js keeps them on your page with merchant-hosted card fields.

If you want customers to **stay on your page** but prefer **not to host card fields yourself**, use Accept UI instead (SAQ A scope, no card fields on your page).

Accept.js is right for SIM migrations where you want full control over the form layout.

**Remove:** fingerprint generation (`x_fp_hash`, `x_fp_sequence`, `x_fp_timestamp`) and the SIM form POST to `secure2.authorize.net`.

**Add:** Accept.js + your own card field form + `dispatchData` + server-side `createTransactionRequest` with `opaqueData`.

## AcceptJS v1 → v2

The v2 CDN adds `Accept.showForm()` support (the underlying AcceptUI). If you only use `dispatchData`, the upgrade is a one-line CDN change:

```html
<!-- v1 -->
<script src="https://jstest.authorize.net/v1/Accept.js"></script>

<!-- v2 -->
<script src="https://jstest.authorize.net/v2/Accept.js"></script>
```

`Accept.dispatchData()` works identically in v2. The new `Accept.showForm()` method is optional — use it if you want to offer the AcceptUI modal without switching to `AcceptUI.js`.

## Testing After Migration

1. Confirm card fields are cleared from the DOM immediately after `dispatchData` callback
2. Verify `dataDescriptor` = `"COMMON.ACCEPT.INAPP.PAYMENT"` in the nonce
3. Submit the nonce to your server and confirm `createTransactionRequest` returns `responseCode = 1`
4. Test a decline: use card `4111111111111112`
5. Test an error: pass an invalid `clientKey` — confirm `E_WC_05` is handled gracefully

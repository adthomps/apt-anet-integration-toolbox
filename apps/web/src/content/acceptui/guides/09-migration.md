---
type: "technical"
---

# Migrating to Accept UI

Migration paths to AcceptUI v3 from SIM, AIM/DPM, and legacy AcceptUI implementations — with side-by-side code comparisons showing what changes and what stays the same.


## Who This Guide Is For

Developers migrating from:
- **SIM** (Server Integration Method) to Accept UI
- **Accept.js v1 / legacy AcceptUI** (older AcceptUI versions) to the current v3 `data-*` button pattern
- **AIM/DPM** (merchant-hosted card forms) who want SAQ A scope

## Version History

| Version | Pattern | Status |
|---|---|---|
| AcceptJS v1 | `Accept.dispatchData()` from your own form | Supported |
| AcceptJS v2 | `Accept.dispatchData()` + optional `Accept.showForm()` | Legacy (not supported in this toolbox) |
| AcceptUI v2 | `Accept.showForm(buttonEl, options, callback)` — Angular/jQuery/Bootstrap modal | Legacy (not supported in this toolbox) |
| **AcceptUI v3** | `class="AcceptUI"` button + `data-*` attributes + hosted iframe | **Current — use this** |

## SIM → Accept UI

SIM redirected customers to a hosted Authorize.net page. Accept UI replaces the redirect with a modal popup that stays on your domain.

### What Changes

| | SIM | Accept UI |
|---|---|---|
| Customer experience | Full-page redirect to Authorize.net | Modal popup on your page |
| Session auth | HMAC-MD5 fingerprint (deprecated) | Public Client Key + API Login ID |
| Card data handling | Hosted by Authorize.net | Hosted by Authorize.net (inside iframe) |
| You receive | Form POST to relay URL | `opaqueData` nonce via JS callback |
| You charge | Authorize.net processes inline | You call `createTransactionRequest` with nonce |
| PCI scope | SAQ A | SAQ A |

### Migration Steps

1. **Remove fingerprint generation** — delete all HMAC-MD5 / `x_fp_hash` code
2. **Generate Public Client Key** — Merchant Interface → Account → Settings → Security Settings → Manage Public Client Key
3. **Replace SIM form** with AcceptUI button:

```html
<!-- SIM (old) -->
<form method="POST" action="https://secure2.authorize.net/gateway/transact.dll">
  <input type="hidden" name="x_fp_hash" value="{{fingerprint}}" />
  <input type="hidden" name="x_amount" value="49.99" />
  ...
  <button type="submit">Pay</button>
</form>

<!-- Accept UI v3 (new) -->
<script src="https://jstest.authorize.net/v3/AcceptUI.js" charset="utf-8"></script>
<button
  class="AcceptUI"
  data-apiLoginID="YOUR_API_LOGIN_ID"
  data-clientKey="YOUR_PUBLIC_CLIENT_KEY"
  data-responseHandler="responseHandler"
  type="button"
>
  Pay Now
</button>
```

4. **Add responseHandler** and server-side charge (see Quickstart guide)
5. **Remove SIM-specific fields** from your code:
   - `x_fp_hash`, `x_fp_sequence`, `x_fp_timestamp`
   - `x_relay_url`, `x_relay_response`, `x_login`

## Legacy AcceptUI v2 → AcceptUI v3

The old v2 used `Accept.showForm()` with programmatic options and an Angular/jQuery/Bootstrap modal dependency stack. v3 replaces this with a hosted iframe and `data-*` attributes — no jQuery or Angular needed. This section is for legacy migration only.

### What Changes

| | AcceptUI v2 | AcceptUI v3 |
|---|---|---|
| Script | `AcceptJSv2.js` + `AcceptUIv2.js` | `AcceptUI.js` (single script) |
| Dependencies | jQuery, Bootstrap, Angular | None |
| Configuration | `Accept.showForm(buttonEl, options, callback)` | `data-*` attributes on button |
| Card form | In-page Angular modal | Authorize.net hosted iframe (separate origin) |
| Callback | `merchantCallBack(response)` | Named function in `data-responseHandler` |
| Origin validation | None | Strict postMessage origin checking |

### Code Comparison

```html
<!-- AcceptUI v2 (old) -->
<script src="AcceptJSv2.js"></script>
<script src="AcceptUIv2.js"></script>
<button id="openPayment" type="button">Pay</button>
<script>
  document.getElementById("openPayment").addEventListener("click", function() {
    Accept.showForm(this, {
      apiLoginID: "YOUR_LOGIN",
      clientKey: "YOUR_KEY",
      showBilling: true
    }, function(response) {
      // merchantCallBack
      submitOpaqueData(response.opaqueData);
    });
  });
</script>

<!-- AcceptUI v3 (new) -->
<script src="https://jstest.authorize.net/v3/AcceptUI.js" charset="utf-8"></script>
<button
  class="AcceptUI"
  data-apiLoginID="YOUR_LOGIN"
  data-clientKey="YOUR_KEY"
  data-billingAddressOptions='{"show":true}'
  data-responseHandler="myResponseHandler"
  type="button"
>
  Pay
</button>
<script>
  function myResponseHandler(response) {
    if (response.messages.resultCode !== "Error") {
      submitOpaqueData(response.opaqueData);
    }
  }
</script>
```

### Migration Steps for v2 → v3

1. **Remove old scripts** — delete `AcceptJSv2.js`, `AcceptUIv2.js` imports
2. **Add single AcceptUI.js script** from the v3 CDN
3. **Replace button's click listener** with `class="AcceptUI"` + `data-*` attributes
4. **Rename callback** — use `data-responseHandler="yourFunctionName"` instead of passing a function reference to `showForm`
5. **Remove dependencies** — jQuery, Bootstrap, and Angular are no longer required for the payment form
6. **Test thoroughly** — the hosted iframe has slightly different field visibility than the v2 modal. Validate billing address fields behave as expected.

## AIM / DPM → Accept UI

Moving from AIM (card data POSTed through your server) or DPM (card data POSTed directly to Authorize.net) to Accept UI eliminates card data from your infrastructure entirely:

1. **Remove card input fields** from your checkout page
2. **Add AcceptUI button** — the hosted popup provides the card form
3. **Change server endpoint** — instead of receiving card data and calling `createTransactionRequest` with raw card fields, receive `opaqueData` and call `createTransactionRequest` with the `opaqueData` payment block
4. **PCI scope reduction** — from SAQ D (AIM) or SAQ A-EP (DPM) to SAQ A

## Testing After Migration

- Test approved transaction, declined transaction, and error (wrong key) flows
- Verify `responseHandler` is called and `opaqueData` reaches your server
- Verify server-side `createTransactionRequest` responds with `responseCode = 1` on approval
- Sandbox AVS test: pass `zip: "46282"` in `billTo` → expect general decline

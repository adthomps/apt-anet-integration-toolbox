---
type: "technical"
---

# Accept UI – Implementation Details

Full implementation reference for AcceptUI v3: `data-*` attribute contract, `responseHandler` shape, server-side `createTransactionRequest` with `opaqueData`, eCheck config, error codes, and CSP.


## How It Works

Accept UI v3 uses a hosted iframe popup triggered by a button with `class="AcceptUI"`. When clicked, AcceptUI.js launches a secure iframe hosted on Authorize.net's servers. The customer enters card data inside the hosted iframe — it never passes through your page's JavaScript. After tokenization, the configured `responseHandler` function receives `opaqueData` containing a one-time-use nonce.

**Key difference from Accept.js:** Accept.js has the merchant host card input fields and calls `Accept.dispatchData()`. Accept UI (v3) keeps card fields entirely inside Authorize.net's hosted iframe — lower PCI surface area, SAQ A eligible.

## Environment URLs

| Environment | Script URL |
|---|---|
| Sandbox | `https://jstest.authorize.net/v3/AcceptUI.js` |
| Production | `https://js.authorize.net/v3/AcceptUI.js` |

## Button Configuration: All `data-*` Attributes

```html
<button
  class="AcceptUI"
  type="button"
  data-apiLoginID="YOUR_API_LOGIN_ID"
  data-clientKey="YOUR_PUBLIC_CLIENT_KEY"
  data-responseHandler="responseHandler"
  data-billingAddressOptions='{"show":true, "required":false}'
  data-paymentOptions='{"showCreditCard":true, "showBankAccount":false}'
  data-acceptUIFormBtnTxt="Pay"
  data-acceptUIFormHeaderTxt="Payment Information"
>
  Open Secure Payment Form
</button>
```

### Attribute Reference

| Attribute | Required | Description |
|---|---|---|
| `class="AcceptUI"` | Yes | Identifies the button to AcceptUI.js |
| `data-apiLoginID` | Yes | Your API Login ID (public) |
| `data-clientKey` | Yes | Your Public Client Key (public) |
| `data-responseHandler` | Yes | Name of your global callback function |
| `data-billingAddressOptions` | No | JSON: `{"show": true, "required": false}` |
| `data-paymentOptions` | No | JSON: `{"showCreditCard": true, "showBankAccount": false}` |
| `data-acceptUIFormBtnTxt` | No | Submit button label inside the popup |
| `data-acceptUIFormHeaderTxt` | No | Header text inside the popup |

## Response Handler

The `responseHandler` function must be a global function (or accessible from the global scope):

```javascript
function responseHandler(response) {
  // Always check for errors first
  if (response.messages.resultCode === "Error") {
    var errors = response.messages.message.map(function(m) {
      return m.code + ": " + m.text;
    });
    // Show a generic message to the user; log full error server-side
    displayError("Payment could not be processed. Please try again.");
    console.error("AcceptUI error:", errors.join(", "));
    return;
  }

  // opaqueData contains the nonce — post to your server
  var opaqueData = response.opaqueData;
  // opaqueData.dataDescriptor = "COMMON.ACCEPT.INAPP.PAYMENT"
  // opaqueData.dataValue      = <one-time nonce, ~15 min TTL>

  submitToServer(opaqueData.dataDescriptor, opaqueData.dataValue);
}
```

### What's in the Response

| Field | Description |
|---|---|
| `response.messages.resultCode` | `"Ok"` or `"Error"` |
| `response.messages.message[].code` | Error code (e.g., `E_WC_05`) |
| `response.messages.message[].text` | Error description |
| `response.opaqueData.dataDescriptor` | Always `"COMMON.ACCEPT.INAPP.PAYMENT"` |
| `response.opaqueData.dataValue` | The tokenized nonce — single-use, ~15 min TTL |

## Server-Side: Charge with createTransactionRequest

```json
{
  "createTransactionRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANS_KEY"
    },
    "refId": "ORDER-56789",
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "45.00",
      "payment": {
        "opaqueData": {
          "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
          "dataValue": "<VALUE_FROM_BROWSER>"
        }
      },
      "billTo": {
        "firstName": "Jane",
        "lastName": "Doe",
        "zip": "10001"
      }
    }
  }
}
```

## AVS / ZIP Gotcha

If the customer enters ZIP inside the AcceptUI popup, it is embedded in the nonce. However, if you **also** pass `billTo.zip` in `createTransactionRequest`, the API call's ZIP takes precedence for AVS validation.

**Best practice:** always send ZIP explicitly in `billTo` on the server side for consistent AVS behavior.

## eCheck / Bank Account Support

Add `"showBankAccount": true` to `data-paymentOptions`:

```html
data-paymentOptions='{"showCreditCard": true, "showBankAccount": true}'
```

The popup will show a tab for bank account entry. The response format is the same — `opaqueData` nonce — processed identically server-side.

## Error Codes

| Code | Meaning | Fix |
|---|---|---|
| `E_WC_03` | AcceptUI.js failed to load or initialize | Check CDN URL (jstest vs js), check network/CSP |
| `E_WC_05` | `data-clientKey` is missing or invalid | Verify Public Client Key in Merchant Interface |
| `E_WC_14` | `data-apiLoginID` is missing or doesn't match key | Verify API Login ID matches the key environment |
| `E_WC_15` | Card number is invalid | User input issue — prompt retry |
| `E_WC_19` | Expiry date is invalid | User input issue — prompt retry |

## Common Pitfalls

| Problem | Cause | Fix |
|---|---|---|
| Button click does nothing | Script loaded before button DOM exists | Move `<script>` below button, or use `defer` |
| Popup opens but shows error | Wrong CDN (jstest vs js) or stale key | Confirm environment and key match |
| `responseHandler` never fires | Name mismatch between `data-responseHandler` and function name | Ensure function is global and names match exactly |
| `createTransactionRequest` fails with E00027 | Nonce already used or expired | Always use a fresh nonce — never re-submit |
| AVS mismatch | ZIP in popup differs from ZIP in API call | Pass ZIP explicitly in `billTo` on server side |

## Content Security Policy (CSP)

If your site uses a CSP header, add these origins:

```
script-src: https://jstest.authorize.net https://js.authorize.net
frame-src: https://jstest.authorize.net https://js.authorize.net
connect-src: https://jstest.authorize.net https://js.authorize.net
```

## Apple Pay / Google Pay

AcceptUI can surface Apple Pay and Google Pay buttons within the hosted iframe. Configuration is handled in the Merchant Interface — no additional code changes are required in `data-*` attributes.

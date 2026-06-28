---
type: "technical"
---

# Accept UI – Quickstart (5 Steps)

Accept UI opens a hosted payment popup on top of your page. Authorize.net collects and tokenizes card data — your page only receives a nonce (`opaqueData`) to charge on your server. PCI scope stays at **SAQ A**.

## Step 1: Get Your Credentials

- **API Login ID** — Merchant Interface → Account → API Credentials & Keys
- **Public Client Key** — Merchant Interface → Account → Settings → Security Settings → Manage Public Client Key

The Public Client Key is safe in frontend code. Never put your Transaction Key in the browser.

## Step 2: Load AcceptUI.js

```html
<!-- Sandbox -->
<script type="text/javascript" src="https://jstest.authorize.net/v3/AcceptUI.js" charset="utf-8"></script>

<!-- Production (swap before go-live) -->
<!-- <script type="text/javascript" src="https://js.authorize.net/v3/AcceptUI.js" charset="utf-8"></script> -->
```

> Load the script **after** your button exists in the DOM, or place at the bottom of `<body>`.

## Step 3: Add the Payment Button

```html
<button
  class="AcceptUI"
  data-apiLoginID="YOUR_API_LOGIN_ID"
  data-clientKey="YOUR_PUBLIC_CLIENT_KEY"
  data-billingAddressOptions='{"show":true, "required":false}'
  data-paymentOptions='{"showCreditCard": true, "showBankAccount": false}'
  data-acceptUIFormBtnTxt="Pay"
  data-acceptUIFormHeaderTxt="Payment Information"
  data-responseHandler="responseHandler"
  type="button"
>
  Pay Now
</button>
```

The `class="AcceptUI"` attribute is required — it's how AcceptUI.js identifies the button to wire up the hosted popup.

## Step 4: Handle the Token Response

```html
<script type="text/javascript">
function responseHandler(response) {
  if (response.messages.resultCode === "Error") {
    console.error(response.messages.message.map(function(m) {
      return m.code + ": " + m.text;
    }).join(" | "));
    return;
  }

  var opaqueData = response.opaqueData;

  // POST the nonce to your server — never put dataValue in a URL
  var form = document.createElement("form");
  form.method = "POST";
  form.action = "/charge";
  form.innerHTML =
    '<input type="hidden" name="dataDescriptor" value="' + opaqueData.dataDescriptor + '" />' +
    '<input type="hidden" name="dataValue" value="' + opaqueData.dataValue + '" />';
  document.body.appendChild(form);
  form.submit();
}
</script>
```

## Step 5: Charge the Token on Your Server

```json
POST https://apitest.authorize.net/xml/v1/request.api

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
          "dataValue": "VALUE_FROM_BROWSER"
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

Check `transactionResponse.responseCode`: `1` = Approved, `2` = Declined, `4` = Held for review.

## Sandbox Test Cards

| Card | Result |
|---|---|
| 4111111111111111 | Approved |
| 4111111111111112 | Declined |
| 370000000000002 | Approved (Amex) |

Use any future expiry date and CVV `123`.

## Go-Live Checklist

- [ ] Swap script URL: `jstest.authorize.net` → `js.authorize.net`
- [ ] Swap API URL: `apitest.authorize.net` → `api2.authorize.net`
- [ ] Rotate Public Client Key to production value
- [ ] `responseHandler` shows user-friendly errors only
- [ ] Transaction Key in server environment variables, never in browser code
- [ ] `opaqueData` treated as single-use — never re-submit on retry

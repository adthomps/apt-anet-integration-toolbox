---
title: "Developer Guide — Accept Hosted"
type: "developer"
audience: ["developer"]
method: "AcceptHosted"
tags: ["accepthosted", "saq-a", "iframe", "communicator"]
draft: false
---

# Developer Guide — Accept Hosted

Technical integration reference for Accept Hosted: architecture summary, environment URLs, token request with all `hostedPaymentSettings`, iFrameCommunicator code, message events, response verification, and common pitfalls.


## Architecture Summary

Accept Hosted uses a server-side token exchange to load a fully hosted payment form. Your server requests a `formToken` via `getHostedPaymentPageRequest`, passes it to the browser, and the browser POSTs it to Authorize.net's payment URL to render the form. Card data never touches your server.

**Key properties:**
- Token TTL: 15 minutes — always fetch immediately before rendering the form
- iFrame mode requires `iFrameCommunicator.html` on HTTPS, same domain as parent page
- Redirect mode returns no JSON — reconcile via `getTransactionDetailsRequest` or webhooks
- `transactResponse` JSON is delivered via `window.postMessage` through the iFrameCommunicator

## Environment URLs

| Purpose | Sandbox | Production |
|---|---|---|
| Token request (API) | `https://apitest.authorize.net/xml/v1/request.api` | `https://api2.authorize.net/xml/v1/request.api` |
| Payment form POST | `https://test.authorize.net/payment/payment` | `https://accept.authorize.net/payment/payment` |

## Token Request

```json
{
  "getHostedPaymentPageRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANS_KEY"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "49.99"
    },
    "hostedPaymentSettings": {
      "setting": [
        {
          "settingName": "hostedPaymentIFrameCommunicatorUrl",
          "settingValue": "{\"url\": \"https://yourdomain.com/iFrameCommunicator.html\"}"
        },
        {
          "settingName": "hostedPaymentReturnOptions",
          "settingValue": "{\"showReceipt\": false, \"url\": \"https://yourdomain.com/continue\", \"urlText\": \"Continue\", \"cancelUrl\": \"https://yourdomain.com/cancel\", \"cancelUrlText\": \"Cancel\"}"
        }
      ]
    }
  }
}
```

## iFrameCommunicator.html

Host at the URL passed in `hostedPaymentIFrameCommunicatorUrl`. Must be HTTPS, same domain as the parent page.

```html
<!DOCTYPE html>
<html>
<head>
  <script type="text/javascript">
    function callParentFunction(str) {
      if (typeof parent.AuthorizeNetIFrame !== 'undefined' &&
          typeof parent.AuthorizeNetIFrame.onReceiveCommunication === 'function') {
        parent.AuthorizeNetIFrame.onReceiveCommunication(str);
      }
    }
    function receiveMessage(event) {
      callParentFunction(event.data);
    }
    if (window.addEventListener) {
      window.addEventListener("message", receiveMessage, false);
    } else if (window.attachEvent) {
      window.attachEvent("onmessage", receiveMessage);
    }
  </script>
</head>
<body></body>
</html>
```

## Message Events

```javascript
window.addEventListener("message", function(e) {
  const data = (typeof e.data === "string") ? e.data : "";
  const params = new URLSearchParams(data);

  if (data.startsWith("action=resizeWindow")) {
    document.getElementById("anetFrame").style.height = params.get("height") + "px";
  }
  if (data.startsWith("action=cancel")) {
    window.location.href = "/cancel";
  }
  if (data.startsWith("action=transactResponse")) {
    const json = JSON.parse(params.get("response"));
    // json.transId, json.responseCode, json.authCode
    verifyOnServer(json.transId);
  }
}, false);
```

## Response Verification

Always verify server-side before fulfilling.

```json
{
  "getTransactionDetailsRequest": {
    "merchantAuthentication": { "name": "...", "transactionKey": "..." },
    "transId": "YOUR_TRANS_ID"
  }
}
```

Check `transaction.responseCode`: `1` = Approved, `2` = Declined, `3` = Error, `4` = Held for review.

## Hosted Payment Settings Reference

| settingName | Notes |
|---|---|
| `hostedPaymentReturnOptions` | `showReceipt`, `url`, `urlText`, `cancelUrl`, `cancelUrlText` |
| `hostedPaymentButtonOptions` | `text` — submit button label |
| `hostedPaymentStyleOptions` | `bgColor` — hex or CSS keyword |
| `hostedPaymentPaymentOptions` | `cardCodeRequired`, `showCreditCard`, `showBankAccount` |
| `hostedPaymentBillingAddressOptions` | `show`, `required` |
| `hostedPaymentShippingAddressOptions` | `show`, `required` |
| `hostedPaymentOrderOptions` | `show`, `merchantName` |
| `hostedPaymentCustomerOptions` | `showEmail`, `requiredEmail`, `addPaymentProfile` |
| `hostedPaymentIFrameCommunicatorUrl` | `url` — **required for iFrame mode** |

## Common Pitfalls

| Problem | Cause | Fix |
|---|---|---|
| `transactResponse` never fires | iFrameCommunicator not on HTTPS or wrong domain | Verify HTTPS + same domain |
| Blank iframe | Token expired (>15 min) | Request a fresh token per session |
| Required field validation errors | Mismatch between Merchant Interface settings and token request | Align both |
| Redirect returns no JSON | Expected `transactResponse` but used redirect mode | Use iFrame mode, or reconcile via `getTransactionDetailsRequest` |
| `cancelUrl` not working | Query parameters in URL | Remove query params from cancelUrl |

## Webhooks

Subscribe to `net.authorize.payment.authcapture.created` for server-to-server notification. Especially useful for redirect mode where no JSON is returned to the browser.

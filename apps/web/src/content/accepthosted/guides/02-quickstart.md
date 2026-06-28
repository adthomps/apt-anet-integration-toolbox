---
type: "technical"
---

# Accept Hosted – Quickstart (15-Minute Success)

Get Accept Hosted running in sandbox in 15 minutes: request a form token, host the iFrameCommunicator page, embed the form, handle `transactResponse`, and verify the transaction server-side.


## Prerequisites

- Authorize.net sandbox account
- API Login ID + Transaction Key (Merchant Interface → Account → API Credentials)
- HTTPS-enabled domain (required for iFrame Communicator)
- Server capable of making HTTPS API calls

## Step 1: Request a Form Token (Server Side)

Call `getHostedPaymentPageRequest` from your server. The token is valid for 15 minutes — always request it right before showing the form.

```json
POST https://apitest.authorize.net/xml/v1/request.api

{
  "getHostedPaymentPageRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "49.99"
    },
    "hostedPaymentSettings": {
      "setting": [
        {
          "settingName": "hostedPaymentReturnOptions",
          "settingValue": "{\"showReceipt\": true, \"url\": \"https://yourdomain.com/continue\", \"urlText\": \"Continue\", \"cancelUrl\": \"https://yourdomain.com/cancel\", \"cancelUrlText\": \"Cancel\"}"
        },
        {
          "settingName": "hostedPaymentIFrameCommunicatorUrl",
          "settingValue": "{\"url\": \"https://yourdomain.com/iFrameCommunicator.html\"}"
        }
      ]
    }
  }
}
```

The response contains `token`. Pass it to your frontend.

## Step 2: Host the iFrameCommunicator Page

Create and deploy this page at `https://yourdomain.com/iFrameCommunicator.html`. Must be HTTPS, same domain as parent page.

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
    function receiveMessage(event) { callParentFunction(event.data); }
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

Without this page on HTTPS, `transactResponse` messages will never reach your parent page.

## Step 3: Embed the Form (iFrame Mode)

```html
<iframe id="anetComm" src="https://yourdomain.com/iFrameCommunicator.html" style="display:none;"></iframe>

<form id="anetForm" method="POST" action="https://test.authorize.net/payment/payment" target="anetFrame">
  <input type="hidden" name="token" value="TOKEN_FROM_STEP_1" />
</form>

<iframe name="anetFrame" id="anetFrame" style="width:100%;height:700px;border:0;"></iframe>

<script>
  document.getElementById('anetForm').submit();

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
      // json has transId, responseCode, authCode
      verifyAndFulfill(json.transId, json.responseCode);
    }
  }, false);
</script>
```

Production: replace `test.authorize.net` with `accept.authorize.net` and `apitest.authorize.net` with `api2.authorize.net`.

## Step 4: Verify the Transaction on Your Server

Always verify before fulfilling. Check `transaction.responseCode`: 1 = Approved, 2 = Declined, 4 = Held for review.

```json
{
  "getTransactionDetailsRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "transId": "TRANS_ID_FROM_RESPONSE"
  }
}
```

## Step 5: Test with Sandbox Cards

| Card Number | Result |
|---|---|
| 4111111111111111 | Approved |
| 4111111111111112 | Declined |
| 370000000000002 | Approved (Amex) |

Use any future expiry date, CVV `123`. Sandbox AVS test: ZIP `46282` triggers a general decline.

## Go-Live Checklist

- [ ] API Login ID and Transaction Key in environment variables (never in frontend code)
- [ ] `iFrameCommunicator.html` deployed on HTTPS, same domain as checkout page
- [ ] Token requested server-side right before showing the form (never cached)
- [ ] `hostedPaymentIFrameCommunicatorUrl` included in token request settings
- [ ] `transactResponse` verified server-side before fulfillment
- [ ] Production endpoints: `accept.authorize.net` and `api2.authorize.net`
- [ ] Required fields in Merchant Interface match what your token request sends

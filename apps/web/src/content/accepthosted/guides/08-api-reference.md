# Accept Hosted — API Reference

Accept Hosted delegates card collection entirely to Authorize.net. Your server requests a one-time page token, embeds the hosted form in an iFrame, then listens for a cross-domain postMessage confirming the outcome. The only XML/JSON call you make before the customer pays is `getHostedPaymentPageRequest`.

---

## XML/JSON API — Server-Side Calls

**Endpoint:**
- Sandbox: `https://apitest.authorize.net/xml/v1/request.api`
- Production: `https://api2.authorize.net/xml/v1/request.api`

### Get the Hosted Page Token — `getHostedPaymentPageRequest`

```json
POST https://apitest.authorize.net/xml/v1/request.api
Content-Type: application/json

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
          "settingValue": "{\"showReceipt\": true, \"url\": \"https://yoursite.com/thank-you\", \"urlText\": \"Return to Site\", \"cancelUrl\": \"https://yoursite.com/cancel\", \"cancelUrlText\": \"Cancel\"}"
        },
        {
          "settingName": "hostedPaymentButtonOptions",
          "settingValue": "{\"text\": \"Pay Now\"}"
        },
        {
          "settingName": "hostedPaymentOrderOptions",
          "settingValue": "{\"show\": true, \"merchantName\": \"Your Store\"}"
        },
        {
          "settingName": "hostedPaymentIFrameCommunicatorUrl",
          "settingValue": "{\"url\": \"https://yoursite.com/iFrameCommunicator.html\"}"
        }
      ]
    }
  }
}
```

Response returns a `token` string. This token is single-use and expires in ~15 minutes.

### Token Response

```json
{
  "token": "Fp0na5Yg6+I73NJ...",
  "messages": {
    "resultCode": "Ok",
    "message": [{ "code": "I00001", "text": "Successful." }]
  }
}
```

Pass the token to the hosted payment form:

- **Sandbox:** `https://test.authorize.net/payment/payment?token=<TOKEN>`
- **Production:** `https://accept.authorize.net/payment/payment?token=<TOKEN>`

---

## Common `hostedPaymentSettings` Options

| `settingName` | Purpose |
|---|---|
| `hostedPaymentReturnOptions` | Post-payment redirect URL, receipt display, cancel URL |
| `hostedPaymentButtonOptions` | Customize the Pay button label |
| `hostedPaymentOrderOptions` | Show order summary, set merchant display name |
| `hostedPaymentBillingAddressOptions` | Show/require billing address fields |
| `hostedPaymentShippingAddressOptions` | Show/require shipping address fields |
| `hostedPaymentIFrameCommunicatorUrl` | URL of your `iFrameCommunicator.html` for cross-domain postMessage |
| `hostedPaymentStyleOptions` | CSS overrides for the hosted form appearance |
| `hostedPaymentPaymentOptions` | Enable/disable card save, ACH, PayPal options |

---

## iFrameCommunicator Pattern

When embedding Accept Hosted in an iFrame, Authorize.net sends cross-domain messages back to your page via a helper HTML file you host. This file must be served from your domain.

**Minimal `iFrameCommunicator.html`:**

```html
<!DOCTYPE html>
<html>
<head><title>iFrame Communicator</title></head>
<body>
<script>
  function callParentFunction(str) {
    if (str && window.parent && window.parent.parsePaymentFormResponse) {
      window.parent.parsePaymentFormResponse(str);
    }
  }
  function receiveMessage(event) {
    if (event && event.data) {
      callParentFunction(event.data);
    }
  }
  if (window.addEventListener) {
    window.addEventListener('message', receiveMessage, false);
  } else if (window.attachEvent) {
    window.attachEvent('onmessage', receiveMessage);
  }
</script>
</body>
</html>
```

Your parent page implements `parsePaymentFormResponse`:

```javascript
function parsePaymentFormResponse(str) {
  const data = JSON.parse(str);
  if (data.action === 'successfulSave') {
    // Payment profile saved
  } else if (data.action === 'cancel') {
    // User cancelled
  } else if (data.action === 'resizeWindow') {
    // Resize the iFrame: data.width, data.height
  } else if (data.action === 'transactResponse') {
    // Transaction complete — verify server-side, do not trust client alone
    const transResponse = JSON.parse(data.response);
    // transResponse.responseCode === "1" = approved
    // Verify via webhook or getTransactionDetailsRequest
  }
}
```

> **Always verify `transactResponse` server-side** via webhook or `getTransactionDetailsRequest`. The postMessage can be replayed or spoofed.

---

## SOAP API Equivalent (Legacy Reference)

Accept Hosted has no SOAP equivalent. The SOAP APIs do not support hosted payment page tokens or iFrame-based flows. If your integration uses SOAP for CIM and you want to migrate from SIM to Accept Hosted, all hosted page logic is XML/JSON only.

---

## REST API — Webhooks for Fulfillment

Subscribe to payment events to receive authoritative confirmation when the hosted form transaction completes — more reliable than the `transactResponse` postMessage.

```json
POST https://apitest.authorize.net/rest/v1/webhooks
Authorization: Basic <Base64(API_LOGIN_ID:TRANSACTION_KEY)>
Content-Type: application/json

{
  "name": "Accept Hosted Payment Events",
  "url": "https://yourserver.com/webhooks/anet",
  "eventTypes": [
    "net.authorize.payment.authcapture.created",
    "net.authorize.payment.authorization.created",
    "net.authorize.payment.fraud.held",
    "net.authorize.payment.fraud.approved",
    "net.authorize.payment.fraud.declined"
  ],
  "status": "active"
}
```

Verify the `X-ANET-Signature` header with HMAC-SHA512 using your **Signature Key** (not Transaction Key). Respond HTTP 200 immediately; process asynchronously.

### Webhook Payload

```json
{
  "notificationId": "abc123",
  "eventType": "net.authorize.payment.authcapture.created",
  "payload": {
    "responseCode": 1,
    "authCode": "UAUY4P",
    "authAmount": 49.99,
    "entityName": "transaction",
    "id": "40058791850"
  }
}
```

Use `payload.id` with `getTransactionDetailsRequest` to retrieve the full transaction for order fulfillment.

---

## Transaction Types Supported

| `transactionType` | Notes |
|---|---|
| `authCaptureTransaction` | Authorize and settle in one step (most common for hosted) |
| `authOnlyTransaction` | Authorize only; capture later via `priorAuthCaptureTransaction` |

---

## Authentication Reference

| Credential | Used where |
|---|---|
| API Login ID | `merchantAuthentication.name` in `getHostedPaymentPageRequest` |
| Transaction Key | `merchantAuthentication.transactionKey` — server-side only, never exposed to browser |
| Signature Key | Webhook `X-ANET-Signature` verification |

The hosted page form is served from Authorize.net's domain — your page never renders card fields, so the Public Client Key is not required for Accept Hosted.

---

## Related Guides

- [03-implementation.md](./03-implementation.md) — iFrame embed, token request, form lifecycle
- [04-iframe-communicator.md](./04-iframe-communicator.md) — iFrameCommunicator.html setup
- [05-security.md](./05-security.md) — token handling, postMessage verification
- [API Reference](https://developer.authorize.net/api/reference/) — full `getHostedPaymentPageRequest` field reference

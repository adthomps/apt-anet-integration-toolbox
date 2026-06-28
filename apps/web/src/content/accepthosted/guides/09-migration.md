---
type: "technical"
---

# Migrating to Accept Hosted

Migration paths to Accept Hosted from SIM (HMAC-MD5 fingerprint → token, relay URL → iFrameCommunicator), AIM, and DPM — with rollback guidance and post-migration testing steps.


## Who This Guide Is For

Merchants currently using SIM (Server Integration Method), AIM (Advanced Integration Method), or DPM (Direct Post Method) who want to modernize their payment integration and reduce PCI scope.

## Why Migrate

| Legacy Method | Accept Hosted | Improvement |
|---|---|---|
| SIM | Full replacement | Modern token-based flow; no HMAC-MD5 fingerprints |
| AIM (merchant-hosted form) | SAQ A upgrade | Move card collection off your servers entirely |
| DPM | Same benefit as AIM | Eliminate direct POST of card data to Authorize.net |

SIM is particularly close in concept to Accept Hosted — both redirect the customer to a hosted form. Accept Hosted replaces SIM's fingerprint-based authentication with a secure server-side token request, and adds iFrame embedding, real-time `transactResponse` messaging, and configurable payment options.

## SIM → Accept Hosted Migration

### What Changes

| | SIM | Accept Hosted |
|---|---|---|
| Session auth | HMAC-MD5 fingerprint (deprecated) | `getHostedPaymentPageRequest` token |
| Form URL | `https://secure2.authorize.net/gateway/transact.dll` | `https://accept.authorize.net/payment/payment` |
| Customer flow | Full-page redirect | iFrame (recommended) or full-page redirect |
| Response | Relay URL post-back | iFrameCommunicator `transactResponse` or continue URL |
| PCI scope | SAQ A (if using hosted form) | SAQ A |

### Step-by-Step

**1. Replace fingerprint generation with a token request**

Remove all HMAC-MD5 fingerprint generation code. Replace with a server-side call to `getHostedPaymentPageRequest`:

```json
{
  "getHostedPaymentPageRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANS_KEY"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "ORDER_AMOUNT"
    },
    "hostedPaymentSettings": {
      "setting": [
        {
          "settingName": "hostedPaymentReturnOptions",
          "settingValue": "{\"url\": \"https://yourdomain.com/continue\", \"urlText\": \"Continue\", \"cancelUrl\": \"https://yourdomain.com/cancel\", \"cancelUrlText\": \"Cancel\"}"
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

**2. Update the form POST target**

```html
<!-- SIM (old) -->
<form method="POST" action="https://secure2.authorize.net/gateway/transact.dll">
  <input type="hidden" name="x_fp_hash" value="{{fingerprint}}" />
  ...
</form>

<!-- Accept Hosted (new) -->
<form method="POST" action="https://accept.authorize.net/payment/payment" target="anetFrame">
  <input type="hidden" name="token" value="{{formToken}}" />
</form>
```

**3. Add the iFrameCommunicator**

SIM used a relay URL (server-side post-back). Accept Hosted in iFrame mode uses `iFrameCommunicator.html` instead.

Create and host `iFrameCommunicator.html` on your domain (HTTPS):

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
    }
  </script>
</head>
<body></body>
</html>
```

**4. Handle `transactResponse` instead of relay URL**

```javascript
// Replace SIM relay URL post-back with this client-side handler:
window.addEventListener("message", function(e) {
  const data = (typeof e.data === "string") ? e.data : "";
  if (data.startsWith("action=transactResponse")) {
    const json = JSON.parse(new URLSearchParams(data).get("response"));
    // Verify json.transId server-side, then fulfill
    verifyAndFulfill(json.transId, json.responseCode);
  }
}, false);
```

**5. Remove deprecated SIM fields**

Remove these fields — they are no longer used:
- `x_fp_hash`, `x_fp_sequence`, `x_fp_timestamp`
- `x_relay_url`, `x_relay_response`
- `x_login`, `x_amount` (replaced by token request)

## AIM / DPM → Accept Hosted Migration

AIM and DPM both involve card data flowing through or from your servers. Moving to Accept Hosted eliminates this:

1. **Remove card input fields** from your checkout page entirely — the hosted form provides them.
2. **Remove server-side `createTransactionRequest` on checkout** — Authorize.net processes the transaction inside the hosted form.
3. **Add token request** (`getHostedPaymentPageRequest`) and iframe embed.
4. **Handle `transactResponse`** for order confirmation instead of parsing `createTransactionResponse`.

> After migration, reconcile any open orders via `getTransactionDetailsRequest` or the Authorize.net Reporting API.

## Testing Migration

1. Run both integrations in parallel in sandbox — verify the same transactions appear in Merchant Interface from both paths.
2. Verify `transactResponse.responseCode` handling for approved, declined, and held transactions.
3. Confirm iFrameCommunicator loads (check browser Network tab — should return 200 on HTTPS).
4. Test token expiry: wait 16+ minutes after token request, confirm error handling.

## Rollback Plan

Keep the old integration code behind a feature flag during rollout. If issues arise, toggle back to the SIM/AIM path while investigating. Remove the flag after 2–4 weeks of clean production traffic.

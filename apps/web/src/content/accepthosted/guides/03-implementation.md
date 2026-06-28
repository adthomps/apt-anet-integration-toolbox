---
type: "technical"
---

# Accept Hosted – Implementation Details

Full implementation reference: all `hostedPaymentSettings` options, iFrame vs redirect display modes, message events, CIM integration, and token security rules.


## Token Generation

The form token is obtained via `getHostedPaymentPageRequest` and is valid for 15 minutes. Always request it immediately before displaying the form — do not cache tokens.

### Full Token Request with Common Settings

```json
{
  "getHostedPaymentPageRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANS_KEY"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "49.99",
      "billTo": { "firstName": "Ada", "lastName": "Lovelace", "zip": "94016" }
    },
    "hostedPaymentSettings": {
      "setting": [
        {
          "settingName": "hostedPaymentReturnOptions",
          "settingValue": "{\"showReceipt\": true, \"url\": \"https://merchant.example/continue\", \"urlText\": \"Continue\", \"cancelUrl\": \"https://merchant.example/cancel\", \"cancelUrlText\": \"Cancel\"}"
        },
        {
          "settingName": "hostedPaymentButtonOptions",
          "settingValue": "{\"text\": \"Pay\"}"
        },
        {
          "settingName": "hostedPaymentStyleOptions",
          "settingValue": "{\"bgColor\": \"#0a66c2\"}"
        },
        {
          "settingName": "hostedPaymentPaymentOptions",
          "settingValue": "{\"cardCodeRequired\": true, \"showCreditCard\": true, \"showBankAccount\": true}"
        },
        {
          "settingName": "hostedPaymentIFrameCommunicatorUrl",
          "settingValue": "{\"url\": \"https://merchant.example/iFrameCommunicator.html\"}"
        }
      ]
    }
  }
}
```

All `settingValue` entries are JSON-encoded strings. Escape inner quotes when embedding in JSON.

## Hosted Payment Settings Reference

| settingName | Description |
|---|---|
| `hostedPaymentReturnOptions` | `showReceipt`, `url`, `urlText`, `cancelUrl`, `cancelUrlText` |
| `hostedPaymentButtonOptions` | `text` — submit button label |
| `hostedPaymentStyleOptions` | `bgColor` — form accent color (hex or CSS keyword) |
| `hostedPaymentPaymentOptions` | `cardCodeRequired`, `showCreditCard`, `showBankAccount` |
| `hostedPaymentBillingAddressOptions` | `show`, `required` |
| `hostedPaymentShippingAddressOptions` | `show`, `required` |
| `hostedPaymentOrderOptions` | `show`, `merchantName` |
| `hostedPaymentCustomerOptions` | `showEmail`, `requiredEmail`, `addPaymentProfile` |
| `hostedPaymentIFrameCommunicatorUrl` | `url` — **required for iFrame mode** |

## iFrame vs Redirect — Choosing Your Display Mode

| | iFrame / Lightbox | Full-Page Redirect |
|---|---|---|
| Customer stays on your domain | Yes | No |
| Response you receive | `transactResponse` JSON via iFrameCommunicator | Only continue/cancel URL redirects (no JSON) |
| Receipt page | Yours to build | Authorize.net-hosted (if `showReceipt: true`) |
| Requires | iFrameCommunicator.html on HTTPS | Just a continue/cancel URL |
| Best for | Real-time UX, AJAX confirmation | Simplest integration, one-time purchases |

### iFrame Mode Response Events

The iFrameCommunicator relays these message actions from the hosted form:

| Message | Data | Action |
|---|---|---|
| `action=resizeWindow` | `height=NNN` | Resize the iframe to avoid scrollbars |
| `action=cancel` | — | Redirect to cancel URL |
| `action=transactResponse` | `response={JSON}` | Parse `transId`, `responseCode`, `authCode` — verify server-side |

### Redirect Mode

Redirect does **not** return transaction JSON inline. Plan to reconcile via your own order reference in the continue URL + `getTransactionDetailsRequest`, or via webhooks.

## Payment Options

- **Credit Cards** (`showCreditCard: true`) — Visa, MC, Amex, Discover
- **eCheck** (`showBankAccount: true`) — requires eCheck.Net enabled on your gateway
- **CVV** (`cardCodeRequired: true`) — strongly recommended

## Customer Profile Integration

Pass `customerProfileId` in `transactionRequest` to show the customer's saved payment methods. Set `addPaymentProfile: true` in `hostedPaymentCustomerOptions` to allow saving a new card during checkout.

## Required Fields Alignment

If you mark a field "required" in Merchant Interface (Account → Payment Form → Form Fields), that field must also be present in your token request. A mismatch causes confusing validation errors on the hosted form. Align both.

## Token Security

- Never expose the token in client-side code before passing it to the form POST
- Tokens expire after 15 minutes — request a fresh token per checkout session
- A token that expires before the customer submits will show an error on the hosted form

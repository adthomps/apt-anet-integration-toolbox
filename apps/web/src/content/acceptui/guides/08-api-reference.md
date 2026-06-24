# Accept UI — API Reference

Accept UI handles card tokenization through a hosted popup. Once the customer completes the popup, your page receives an `opaqueData` nonce via the `responseHandler` callback. Your server then charges the nonce using the XML/JSON API — the same call used by Accept.js.

---

## XML/JSON API — Server-Side Calls

**Endpoint:**
- Sandbox: `https://apitest.authorize.net/xml/v1/request.api`
- Production: `https://api2.authorize.net/xml/v1/request.api`

### Charge a Nonce — `createTransactionRequest`

```json
POST https://apitest.authorize.net/xml/v1/request.api
Content-Type: application/json

{
  "createTransactionRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "29.99",
      "payment": {
        "opaqueData": {
          "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
          "dataValue": "NONCE_FROM_ACCEPTUI_CALLBACK"
        }
      },
      "billTo": {
        "firstName": "John",
        "lastName": "Doe",
        "zip": "90210",
        "country": "US"
      }
    }
  }
}
```

The `opaqueData.dataValue` comes from `response.opaqueData.dataValue` in the AcceptUI `responseHandler` callback. The `dataDescriptor` is always `"COMMON.ACCEPT.INAPP.PAYMENT"` for card/bank nonces returned by AcceptUI.

### Transaction Types

| `transactionType` | Description |
|---|---|
| `authCaptureTransaction` | Authorize and settle in one step |
| `authOnlyTransaction` | Authorize only — capture separately |
| `priorAuthCaptureTransaction` | Capture a prior auth by `refTransId` |
| `voidTransaction` | Void an unsettled auth |
| `refundTransaction` | Refund a settled transaction |

### Save Card as Customer Profile

To store the card after Accept UI tokenizes it:

```json
{
  "createCustomerProfileRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "profile": {
      "merchantCustomerId": "YOUR_CUSTOMER_ID",
      "email": "customer@example.com",
      "paymentProfiles": {
        "customerType": "individual",
        "payment": {
          "opaqueData": {
            "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
            "dataValue": "NONCE_FROM_ACCEPTUI"
          }
        }
      }
    },
    "validationMode": "liveMode"
  }
}
```

Persist the returned `customerProfileId` and `customerPaymentProfileId` to charge the card again without the popup.

### Success Response

```json
{
  "transactionResponse": {
    "responseCode": "1",
    "authCode": "TK9342",
    "transId": "40012345678",
    "avsResultCode": "Y",
    "cvvResultCode": "M"
  },
  "messages": {
    "resultCode": "Ok"
  }
}
```

`responseCode` `"1"` = Approved, `"2"` = Declined, `"3"` = Error, `"4"` = Held for review.

---

## Key Difference from Accept.js

| | Accept UI | Accept.js |
|---|---|---|
| Where tokenization happens | Authorize.net-hosted popup | Authorize.net API, called from your form via JS library |
| Who builds the card input UI | Authorize.net | You |
| `responseHandler` source | AcceptUI.js v3 callback | Accept.js callback |
| `opaqueData` structure | Identical | Identical |
| Server-side `createTransactionRequest` | **Identical** | **Identical** |

The server-side charge call is exactly the same regardless of which Accept method collected the nonce.

---

## SOAP API Equivalent (Legacy Reference)

Accept UI has no SOAP equivalent — the SOAP APIs predate hosted tokenization. For SOAP-based legacy integrations, card data was submitted directly in the SOAP envelope (CIM SOAP `CreateCustomerProfileTransaction`). This is not recommended; migrate to XML/JSON.

---

## REST API — Webhooks for Fulfillment

Subscribe to payment events to confirm charges server-to-server after the AcceptUI popup closes.

```json
POST https://apitest.authorize.net/rest/v1/webhooks
Authorization: Basic <Base64(API_LOGIN_ID:TRANSACTION_KEY)>
Content-Type: application/json

{
  "name": "Accept UI Payment Events",
  "url": "https://yourserver.com/webhooks/anet",
  "eventTypes": [
    "net.authorize.payment.authcapture.created",
    "net.authorize.payment.fraud.held",
    "net.authorize.payment.fraud.approved",
    "net.authorize.payment.fraud.declined"
  ],
  "status": "active"
}
```

Verify the `X-ANET-Signature` header using HMAC-SHA512 with your Signature Key (not Transaction Key). Always respond HTTP 200 immediately and process the event asynchronously.

---

## Authentication Reference

| Credential | Used where |
|---|---|
| API Login ID | Server-side `merchantAuthentication.name` |
| Transaction Key | Server-side `merchantAuthentication.transactionKey` — never expose to browser |
| Public Client Key | AcceptUI.js `data-public-client-key` attribute on the button |
| Signature Key | Webhook signature verification (`X-ANET-Signature` header) |

---

## Related Guides

- [03-implementation.md](./03-implementation.md) — button markup, `responseHandler`, popup lifecycle
- [05-security.md](./05-security.md) — nonce expiry, credential handling
- [API Reference](https://developer.authorize.net/api/reference/) — full XML/JSON field reference

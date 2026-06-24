# Accept.js — API Reference

This guide covers the Authorize.net API calls that Accept.js integrations use on the server side, plus the SOAP equivalents for reference and REST webhook setup for event-driven fulfillment.

---

## XML/JSON API — Server-Side Calls

Accept.js handles card tokenization in the browser. Once you have an `opaqueData` nonce, your server submits it to the XML/JSON API to process the transaction.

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
      "amount": "49.95",
      "payment": {
        "opaqueData": {
          "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
          "dataValue": "NONCE_FROM_ACCEPTJS"
        }
      },
      "billTo": {
        "firstName": "Jane",
        "lastName": "Smith",
        "address": "123 Main St",
        "city": "San Francisco",
        "state": "CA",
        "zip": "94107",
        "country": "US"
      },
      "customerIP": "192.168.1.1"
    }
  }
}
```

**Key fields:**
- `dataDescriptor`: Always `"COMMON.ACCEPT.INAPP.PAYMENT"` for card/bank nonces from Accept.js. For Apple Pay/Google Pay use `"COMMON.GOOGLE.INAPP.PAYMENT"` or `"COMMON.APPLE.INAPP.PAYMENT"`.
- `dataValue`: The nonce returned by `responseHandler` → `response.opaqueData.dataValue`. Treat as sensitive; it expires after a short window.
- `zip` in `billTo`: If AVS ZIP is important, supply it here rather than in the Accept.js `cardData` — server-side ZIP takes precedence in AVS evaluation.

**Transaction types:**
| `transactionType` | When to use |
|---|---|
| `authCaptureTransaction` | Authorize and capture in one step (most common) |
| `authOnlyTransaction` | Authorize now, capture later |
| `priorAuthCaptureTransaction` | Capture a previously authorized transaction |
| `refundTransaction` | Refund a settled transaction |
| `voidTransaction` | Void an unsettled authorization |

### Authorize Only — Capture Later

```json
{
  "createTransactionRequest": {
    "merchantAuthentication": { ... },
    "transactionRequest": {
      "transactionType": "authOnlyTransaction",
      "amount": "49.95",
      "payment": {
        "opaqueData": {
          "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
          "dataValue": "NONCE_FROM_ACCEPTJS"
        }
      }
    }
  }
}
```

Capture later with `priorAuthCaptureTransaction` using the `refTransId` from this response.

### Save Card to a Customer Profile (CIM)

To store the card for future use, create a customer profile from the nonce:

```json
{
  "createCustomerProfileRequest": {
    "merchantAuthentication": { ... },
    "profile": {
      "merchantCustomerId": "CUSTOMER_ID_IN_YOUR_SYSTEM",
      "email": "customer@example.com",
      "paymentProfiles": {
        "customerType": "individual",
        "payment": {
          "opaqueData": {
            "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
            "dataValue": "NONCE_FROM_ACCEPTJS"
          }
        },
        "billTo": {
          "firstName": "Jane",
          "lastName": "Smith",
          "zip": "94107"
        }
      }
    },
    "validationMode": "liveMode"
  }
}
```

Response returns `customerProfileId` and `customerPaymentProfileId` — store both for future charges.

### Success Response

```json
{
  "transactionResponse": {
    "responseCode": "1",
    "authCode": "UAUY4P",
    "transId": "40058791850",
    "messages": {
      "message": [{ "code": "I00001", "description": "Successful." }]
    }
  },
  "messages": {
    "resultCode": "Ok",
    "message": [{ "code": "I00001", "text": "Successful." }]
  }
}
```

- `responseCode` `"1"` = Approved, `"2"` = Declined, `"3"` = Error, `"4"` = Held for review
- Always check `messages.resultCode` first, then `transactionResponse.responseCode`

---

## SOAP API Equivalent (Legacy Reference)

The CIM SOAP API provides the same customer profile management as the XML/JSON CIM calls above. For new code, always use XML/JSON. The SOAP endpoint is:

- `https://apitest.authorize.net/soap/v1/Service.asmx` (sandbox)
- `https://api.authorize.net/soap/v1/Service.asmx` (production)

The Accept.js flow itself has no SOAP equivalent — SOAP was never updated to support tokenized nonces. All SOAP calls to charge stored profiles use direct card data or profile IDs, not opaqueData.

---

## REST API — Webhooks for Fulfillment

Subscribe to payment events to receive real-time confirmation when a charge succeeds, fails, or is held for fraud review.

**Endpoint:** `https://apitest.authorize.net/rest/v1/webhooks`
**Auth:** HTTP Basic with Base64(`API_LOGIN_ID:TRANSACTION_KEY`)

### Create a Webhook Subscription

```json
POST https://apitest.authorize.net/rest/v1/webhooks
Authorization: Basic <Base64(API_LOGIN_ID:TRANSACTION_KEY)>
Content-Type: application/json

{
  "name": "Accept.js Payment Events",
  "url": "https://yourserver.com/webhooks/anet",
  "eventTypes": [
    "net.authorize.payment.authcapture.created",
    "net.authorize.payment.authorization.created",
    "net.authorize.payment.fraud.held",
    "net.authorize.payment.fraud.approved",
    "net.authorize.payment.fraud.declined",
    "net.authorize.payment.void.created",
    "net.authorize.payment.refund.created"
  ],
  "status": "active"
}
```

### Verify the Webhook Signature

Every notification includes `X-ANET-Signature` — HMAC-SHA512 of the raw request body using your **Signature Key** (not Transaction Key). Get your Signature Key from: Merchant Interface → Account → Settings → API Credentials and Keys.

```python
import hmac, hashlib

def verify_webhook(signature_key: str, raw_body: bytes, received_sig: str) -> bool:
    # signature_key is hex-encoded — convert to bytes
    key_bytes = bytes.fromhex(signature_key)
    expected = hmac.new(key_bytes, raw_body, hashlib.sha512).hexdigest().upper()
    received = received_sig.replace("sha512=", "").upper()
    return hmac.compare_digest(expected, received)
```

**Critical:** Hash the **raw request body bytes** — not parsed JSON. Re-serialized JSON may differ in whitespace or key order.

### Webhook Payload (authcapture event)

```json
{
  "notificationId": "abc123",
  "eventType": "net.authorize.payment.authcapture.created",
  "eventDate": "2024-01-15T12:34:56.789Z",
  "webhookId": "your-webhook-id",
  "payload": {
    "responseCode": 1,
    "authCode": "UAUY4P",
    "avsResponse": "Y",
    "authAmount": 49.95,
    "entityName": "transaction",
    "id": "40058791850"
  }
}
```

Use `payload.id` (the `transId`) with `getTransactionDetailsRequest` to retrieve full transaction data for order fulfillment.

---

## Authentication Reference

| Credential | Where used | Where to find |
|---|---|---|
| API Login ID | Server-side `merchantAuthentication.name` | Merchant Interface → Account → API Credentials |
| Transaction Key | Server-side `merchantAuthentication.transactionKey` | Same location — keep secret, never expose to browser |
| Public Client Key | Browser-side Accept.js `authData.clientKey` | Merchant Interface → Account → Manage Public Client Key |
| Signature Key | Webhook signature verification only | Merchant Interface → Account → API Credentials |

---

## Related Guides

- [03-implementation.md](./03-implementation.md) — `dispatchData` payload, `responseHandler`, AVS ZIP precedence
- [05-security.md](./05-security.md) — PCI scope, nonce handling, secrets management
- [API Reference](https://developer.authorize.net/api/reference/) — full XML/JSON field reference
- [Webhooks API Solution Guide](../../../../APIs/REST/02%20-%20Webhooks%20API%20Solution%20Guide.md) — full webhook setup and event type list

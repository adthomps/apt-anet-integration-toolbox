# Invoicing — API Reference

Authorize.net Invoicing is a Merchant Interface feature — there is no API to create or send invoices programmatically. Once a customer pays an invoice, the underlying transaction is a standard Authorize.net payment accessible via the XML/JSON Reporting API. REST webhooks provide real-time payment notification.

---

## No Create-Invoice API

Invoices are created exclusively in the Merchant Interface:

**Merchant Interface → Invoicing → Create Invoice**

There is no API call to create, send, update, or void invoices programmatically. If you need programmatic invoice/payment management, consider:
- XML/JSON `createTransactionRequest` — direct charge without an invoice UI
- ARB `createSubscriptionRequest` — recurring subscription charging
- Accept Hosted — hosted payment page with dynamic amounts

---

## XML/JSON API — Reporting (Post-Payment)

Once a customer pays an invoice, retrieve the transaction via the XML/JSON Reporting API.

**Endpoint:**
- Sandbox: `https://apitest.authorize.net/xml/v1/request.api`
- Production: `https://api2.authorize.net/xml/v1/request.api`

### Get Transaction Details

```json
POST https://apitest.authorize.net/xml/v1/request.api
Content-Type: application/json

{
  "getTransactionDetailsRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "transId": "TRANSACTION_ID_FROM_WEBHOOK_OR_MI"
  }
}
```

The transaction ID is visible on the paid invoice's detail page in the Merchant Interface, or obtained from a webhook payload.

### Response

```json
{
  "transaction": {
    "transId": "40058791850",
    "submitTimeUTC": "2024-01-15T12:34:56Z",
    "transactionType": "authCaptureTransaction",
    "transactionStatus": "settledSuccessfully",
    "responseCode": 1,
    "authCode": "UAUY4P",
    "settleAmount": 250.00,
    "order": {
      "invoiceNumber": "INV-001",
      "description": "Consulting Services - January"
    },
    "customer": {
      "email": "client@example.com"
    }
  },
  "messages": { "resultCode": "Ok" }
}
```

### Get Settled Batches (Bulk Reconciliation)

Invoice payments appear in settled batches alongside all other payments:

```json
{
  "getSettledBatchListRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "firstSettlementDate": "2024-01-01T00:00:00Z",
    "lastSettlementDate": "2024-01-31T23:59:59Z"
  }
}
```

### Get Transaction List from a Batch

```json
{
  "getTransactionListRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "batchId": "BATCH_ID_FROM_SETTLED_BATCH_LIST"
  }
}
```

---

## REST API — Webhooks for Payment Notification

Subscribe to payment events to receive real-time notification when an invoice is paid — the only programmatic notification available for Invoicing.

```json
POST https://apitest.authorize.net/rest/v1/webhooks
Authorization: Basic <Base64(API_LOGIN_ID:TRANSACTION_KEY)>
Content-Type: application/json

{
  "name": "Invoice Payment Events",
  "url": "https://yourserver.com/webhooks/anet",
  "eventTypes": [
    "net.authorize.payment.authcapture.created",
    "net.authorize.payment.capture.created",
    "net.authorize.payment.fraud.held",
    "net.authorize.payment.fraud.approved",
    "net.authorize.payment.fraud.declined"
  ],
  "status": "active"
}
```

Verify the `X-ANET-Signature` header using HMAC-SHA512 with your **Signature Key** (not Transaction Key). Respond HTTP 200 immediately and process asynchronously.

```python
import hmac, hashlib

def verify_webhook(signature_key: str, raw_body: bytes, received_sig: str) -> bool:
    key_bytes = bytes.fromhex(signature_key)
    expected = hmac.new(key_bytes, raw_body, hashlib.sha512).hexdigest().upper()
    received = received_sig.replace("sha512=", "").upper()
    return hmac.compare_digest(expected, received)
```

### Webhook Payload

```json
{
  "notificationId": "abc123",
  "eventType": "net.authorize.payment.authcapture.created",
  "payload": {
    "responseCode": 1,
    "authCode": "UAUY4P",
    "authAmount": 250.00,
    "entityName": "transaction",
    "id": "40058791850"
  }
}
```

Use `payload.id` with `getTransactionDetailsRequest` to retrieve the full transaction.

---

## Programmatic Alternatives

If you need capabilities beyond what Invoicing provides (such as creating invoices via API), these XML/JSON options fill the gap:

### Direct Charge (No Invoice UI)

```json
{
  "createTransactionRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "250.00",
      "profile": {
        "customerProfileId": "PROFILE_ID",
        "paymentProfile": {
          "paymentProfileId": "PAYMENT_PROFILE_ID"
        }
      },
      "order": {
        "invoiceNumber": "INV-001",
        "description": "Consulting Services - January"
      }
    }
  }
}
```

### Recurring Subscription (ARB)

```json
{
  "ARBCreateSubscriptionRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "subscription": {
      "name": "Monthly Retainer",
      "paymentSchedule": {
        "interval": { "length": "1", "unit": "months" },
        "startDate": "2024-02-01",
        "totalOccurrences": "12"
      },
      "amount": "250.00",
      "payment": {
        "creditCard": {
          "cardNumber": "4111111111111111",
          "expirationDate": "2026-12"
        }
      },
      "billTo": {
        "firstName": "John",
        "lastName": "Doe"
      }
    }
  }
}
```

---

## Authentication Reference

| Credential | Used where |
|---|---|
| API Login ID | XML/JSON `merchantAuthentication.name` |
| Transaction Key | XML/JSON `merchantAuthentication.transactionKey` — server-side only |
| Signature Key | Webhook `X-ANET-Signature` verification |

---

## Related Guides

- [08-troubleshooting.md](./08-troubleshooting.md) — invoice delivery, payment link, and webhook issues
- [Reporting API Reference](https://developer.authorize.net/api/reference/#transaction-reporting) — full field reference
- [ARB API Reference](https://developer.authorize.net/api/reference/#recurring-billing) — programmatic recurring billing

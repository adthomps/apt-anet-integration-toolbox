# Simple Checkout — API Reference

Simple Checkout is a no-code hosted button — there is no "create invoice" or "create transaction" API. All button configuration happens in the Merchant Interface. Once a customer pays, the underlying transaction is a standard Authorize.net payment accessible via the XML/JSON Reporting API and REST Webhooks.

---

## No Create-Button API

Simple Checkout buttons are created exclusively through the Merchant Interface:

**Merchant Interface → Account → Settings → Payment Form → Simple Checkout**

There is no API call to programmatically create, update, or delete Simple Checkout buttons. If you need programmatic control over payment amounts, line items, or transaction metadata, use:
- [Accept Hosted](../../accepthosted/) — hosted page with server-side token; set amount per request
- XML/JSON `createTransactionRequest` — direct charge without any hosted UI

---

## XML/JSON API — Reporting (Post-Payment)

Once a customer pays through a Simple Checkout button, the transaction appears in the Authorize.net reporting system as a standard payment. Retrieve it via the XML/JSON Reporting API.

**Endpoint:**
- Sandbox: `https://apitest.authorize.net/xml/v1/request.api`
- Production: `https://api2.authorize.net/xml/v1/request.api`

### Get Transaction Details

Use the `transId` from a webhook payload or the Merchant Interface to retrieve full transaction data:

```json
POST https://apitest.authorize.net/xml/v1/request.api
Content-Type: application/json

{
  "getTransactionDetailsRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "transId": "TRANSACTION_ID"
  }
}
```

### Response Structure

```json
{
  "transaction": {
    "transId": "40058791850",
    "submitTimeUTC": "2024-01-15T12:34:56Z",
    "transactionType": "authCaptureTransaction",
    "transactionStatus": "settledSuccessfully",
    "responseCode": 1,
    "authCode": "UAUY4P",
    "AVSResponse": "Y",
    "order": {
      "invoiceNumber": "your-invoice-num",
      "description": "Event Ticket"
    },
    "settleAmount": 25.00,
    "customer": {
      "email": "customer@example.com"
    }
  },
  "messages": { "resultCode": "Ok" }
}
```

### Get Settled Batches (Bulk Reconciliation)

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

Simple Checkout payments appear in settled batches alongside all other transaction types.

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

Subscribe to payment events to receive real-time notification when a Simple Checkout button payment completes — this is the only programmatic notification mechanism available for Simple Checkout.

```json
POST https://apitest.authorize.net/rest/v1/webhooks
Authorization: Basic <Base64(API_LOGIN_ID:TRANSACTION_KEY)>
Content-Type: application/json

{
  "name": "Simple Checkout Payment Events",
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

Verify the `X-ANET-Signature` header using HMAC-SHA512 with your **Signature Key**.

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
    "authCode": "TK9342",
    "authAmount": 25.00,
    "entityName": "transaction",
    "id": "40058791850"
  }
}
```

Use `payload.id` with `getTransactionDetailsRequest` to retrieve full transaction data.

---

## Authentication Reference

| Credential | Used where |
|---|---|
| API Login ID | Simple Checkout form `x_login` (in generated HTML snippet) + XML/JSON auth |
| Transaction Key | XML/JSON `merchantAuthentication.transactionKey` — server-side only |
| Signature Key | Webhook `X-ANET-Signature` verification |

> The API Login ID is exposed in the Simple Checkout HTML snippet by design. This is safe because the API Login ID is not secret on its own. The Transaction Key must never be added to the button HTML.

---

## Migration Reference

Simple Checkout is deprecated; the modern equivalent is **Accept Hosted**.

| Simple Checkout | Accept Hosted Equivalent |
|---|---|
| MI-configured button HTML | `getHostedPaymentPageRequest` returns a one-time token |
| Fixed amount from dashboard | Amount set per request via API |
| Email-only confirmation | Webhook + `getTransactionDetailsRequest` |
| API Login ID exposed in HTML | Token-based; no credentials in page HTML |

---

## Related Guides

- [08-troubleshooting.md](./08-troubleshooting.md) — common button/payment issues
- [Reporting API Reference](https://developer.authorize.net/api/reference/#transaction-reporting) — full field reference for `getTransactionDetailsRequest`
- [Accept Hosted Guide](../../accepthosted/) — modern replacement

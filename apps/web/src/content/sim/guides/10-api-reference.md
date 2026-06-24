# SIM — API Reference

SIM (Server Integration Method) is an NVP/POST-based legacy hosted payment method. Your server generates an HMAC-SHA512 fingerprint and submits a form to Authorize.net's hosted payment page. This reference covers the NVP field definitions, fingerprint generation, the XML/JSON API for reporting and migration, and REST webhooks for authoritative fulfillment.

---

## NVP Field Reference

SIM form fields are submitted as hidden HTML inputs to:
- **Sandbox:** `https://test.authorize.net/gateway/transact.dll`
- **Production:** `https://secure2.authorize.net/gateway/transact.dll`

### Required Fields

| Field | Description |
|---|---|
| `x_login` | API Login ID — identifies your merchant account |
| `x_fp_sequence` | Unique sequence number for this transaction (e.g., timestamp or random integer) |
| `x_fp_timestamp` | Unix timestamp when the fingerprint was generated (must be within 15 minutes) |
| `x_fp_hash` | HMAC-SHA512 fingerprint — see below |
| `x_amount` | Transaction amount (e.g., `"49.99"`) |
| `x_show_form` | `"PAYMENT_FORM"` — tells Authorize.net to display the hosted form |
| `x_relay_response` | `"TRUE"` to use Relay Response; `"FALSE"` to use Receipt Link |

### Common Optional Fields

| Field | Description |
|---|---|
| `x_description` | Order description shown on the payment form |
| `x_invoice_num` | Your internal order/invoice number |
| `x_first_name` / `x_last_name` | Pre-fills customer name on the form |
| `x_email` | Customer email (used for receipt) |
| `x_relay_url` | Your server URL to receive the Relay Response POST |
| `x_receipt_link_url` | URL to redirect the customer after payment (non-relay) |
| `x_cancel_url` | URL if customer cancels |
| `x_type` | `"AUTH_CAPTURE"` (default), `"AUTH_ONLY"`, `"CREDIT"` |
| `x_recurring_billing` | `"TRUE"` if this is a recurring charge |

---

## Fingerprint Generation (HMAC-SHA512)

> **Important:** SIM requires **HMAC-SHA512** using your **Signature Key** — not HMAC-MD5 and not the Transaction Key. The HMAC-MD5 fingerprint method has been deprecated by Authorize.net. Get your Signature Key from Merchant Interface → Account → Settings → API Credentials and Keys.

### Fingerprint Formula

```
HMAC-SHA512(
  key    = Signature Key (hex-decoded to bytes),
  message = API_LOGIN_ID ^ x_fp_sequence ^ x_fp_timestamp ^ x_amount
)
```

The `^` separator is a literal caret character `^`.

### Python Example

```python
import hmac
import hashlib
import time
import os

def generate_sim_fingerprint(
    api_login_id: str,
    signature_key: str,  # hex string from Merchant Interface
    amount: str,
    sequence: str = None,
    timestamp: str = None
) -> dict:
    sequence = sequence or str(int(time.time() * 1000) % 100000)
    timestamp = timestamp or str(int(time.time()))

    message = f"{api_login_id}^{sequence}^{timestamp}^{amount}^"
    key_bytes = bytes.fromhex(signature_key)
    fp_hash = hmac.new(key_bytes, message.encode('utf-8'), hashlib.sha512).hexdigest()

    return {
        'x_fp_sequence': sequence,
        'x_fp_timestamp': timestamp,
        'x_fp_hash': fp_hash,
    }
```

### Node.js Example

```javascript
const crypto = require('crypto');

function generateSimFingerprint(apiLoginId, signatureKey, amount) {
  const sequence = String(Date.now() % 100000);
  const timestamp = String(Math.floor(Date.now() / 1000));
  const message = `${apiLoginId}^${sequence}^${timestamp}^${amount}^`;
  const keyBuffer = Buffer.from(signatureKey, 'hex');
  const hash = crypto.createHmac('sha512', keyBuffer).update(message).digest('hex');
  return { x_fp_sequence: sequence, x_fp_timestamp: timestamp, x_fp_hash: hash };
}
```

---

## Relay Response Fields

When `x_relay_response=TRUE`, Authorize.net POSTs the transaction result to your `x_relay_url`. Key fields in the POST body:

| Field | Description |
|---|---|
| `x_response_code` | `1` = Approved, `2` = Declined, `3` = Error |
| `x_trans_id` | Transaction ID — use for lookups and refunds |
| `x_auth_code` | Authorization code from the card network |
| `x_amount` | Amount charged |
| `x_avs_code` | AVS result code |
| `x_cvv2_resp_code` | CVV result code |
| `x_invoice_num` | Invoice number you submitted |
| `x_MD5_Hash` | Legacy response hash — **do not use for verification** |

> **Verification:** The `x_MD5_Hash` in the relay response is unreliable for modern integrations. Use **webhooks** as the authoritative source for fulfillment — do not fulfill orders based on relay response alone.

---

## XML/JSON API — Reporting and Migration

The XML/JSON API is the migration target for SIM. You can also use it alongside SIM for post-payment reporting.

**Endpoint:**
- Sandbox: `https://apitest.authorize.net/xml/v1/request.api`
- Production: `https://api2.authorize.net/xml/v1/request.api`

### Get Transaction Details

```json
{
  "getTransactionDetailsRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "transId": "TRANSACTION_ID_FROM_RELAY_RESPONSE"
  }
}
```

Use the `x_trans_id` from the relay response to retrieve full transaction data for fulfillment.

### Get Settled Batches (Reconciliation)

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

### Migration Path

SIM is replaced by **Accept Hosted**, which provides equivalent hosted payment functionality through a modern API. In Accept Hosted, the fingerprint form POST is replaced by a server-side `getHostedPaymentPageRequest` that returns a single-use token — no fingerprint generation required.

See [08-upgrade-sim-to-accept-hosted.md](./08-upgrade-sim-to-accept-hosted.md) for the migration walkthrough.

---

## REST API — Webhooks for Fulfillment

Subscribe to payment events as the authoritative fulfillment signal — more reliable and secure than the relay response POST.

```json
POST https://apitest.authorize.net/rest/v1/webhooks
Authorization: Basic <Base64(API_LOGIN_ID:TRANSACTION_KEY)>
Content-Type: application/json

{
  "name": "SIM Payment Events",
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

Verify the `X-ANET-Signature` header using HMAC-SHA512 with your **Signature Key**. Always respond HTTP 200 immediately and process asynchronously.

### Python Webhook Verification

```python
import hmac
import hashlib

def verify_webhook(signature_key: str, raw_body: bytes, received_sig: str) -> bool:
    key_bytes = bytes.fromhex(signature_key)
    expected = hmac.new(key_bytes, raw_body, hashlib.sha512).hexdigest().upper()
    received = received_sig.replace("sha512=", "").upper()
    return hmac.compare_digest(expected, received)
```

---

## Authentication Reference

| Credential | Used where |
|---|---|
| API Login ID | SIM form `x_login` field; XML/JSON `merchantAuthentication.name` |
| Signature Key | HMAC-SHA512 fingerprint generation; webhook verification |
| Transaction Key | XML/JSON `merchantAuthentication.transactionKey` — server-side only, never in forms |

> Note: The Signature Key is used for both fingerprint generation and webhook verification. The Transaction Key is for XML/JSON API calls only and must never be included in the SIM form HTML.

---

## Related Guides

- [08-upgrade-sim-to-accept-hosted.md](./08-upgrade-sim-to-accept-hosted.md) — migration walkthrough
- [09-sim-troubleshooting.md](./09-sim-troubleshooting.md) — common errors and fixes
- [SIM Field Reference](https://developer.authorize.net/api/reference/features/SIM.html) — official NVP field documentation
- [Webhooks API Solution Guide](../../../../../APIs/REST/02%20-%20Webhooks%20API%20Solution%20Guide.md) — full webhook setup

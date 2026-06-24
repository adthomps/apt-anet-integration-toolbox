# DPM — API Reference

DPM (Direct Post Method) is an NVP-based legacy integration where your server renders a payment form but the form POSTs directly to Authorize.net — card data never touches your server. Your server generates an HMAC-SHA512 fingerprint and injects it into the form. This reference covers the NVP fields, fingerprint generation, the XML/JSON API for reporting and migration, and REST webhooks.

---

## NVP Field Reference

DPM form fields POST directly to:
- **Sandbox:** `https://test.authorize.net/gateway/transact.dll`
- **Production:** `https://secure2.authorize.net/gateway/transact.dll`

The form is rendered by your server — your page provides the card input fields (unlike SIM where Authorize.net renders the form). The key NVP fields are the same as SIM, but card data fields are also included because the customer fills them in on your page.

### Required Fields

| Field | Description |
|---|---|
| `x_login` | API Login ID |
| `x_fp_sequence` | Unique sequence number for this transaction |
| `x_fp_timestamp` | Unix timestamp when fingerprint was generated (within 15 minutes) |
| `x_fp_hash` | HMAC-SHA512 fingerprint |
| `x_amount` | Transaction amount (e.g., `"49.99"`) |
| `x_relay_response` | `"TRUE"` — DPM always uses Relay Response |
| `x_relay_url` | Your server URL to receive the Relay Response POST |

### Card Data Fields (Customer-Filled on Your Form)

| Field | Description |
|---|---|
| `x_card_num` | Card number — collected by your form, sent directly to Authorize.net |
| `x_exp_date` | Expiration date (MMYY or MM/YYYY) |
| `x_card_code` | CVV/CVC (optional but recommended) |

### Common Optional Fields

| Field | Description |
|---|---|
| `x_description` | Order description |
| `x_invoice_num` | Your internal order number |
| `x_first_name` / `x_last_name` | Customer name |
| `x_email` | Customer email (for receipt) |
| `x_address`, `x_city`, `x_state`, `x_zip`, `x_country` | Billing address |
| `x_type` | `"AUTH_CAPTURE"` (default), `"AUTH_ONLY"` |

---

## Fingerprint Generation (HMAC-SHA512)

> **Important:** DPM requires **HMAC-SHA512** using your **Signature Key** — not HMAC-MD5. The HMAC-MD5 fingerprint method has been deprecated. Get your Signature Key from Merchant Interface → Account → Settings → API Credentials and Keys.

### Fingerprint Formula

```
HMAC-SHA512(
  key     = Signature Key (hex-decoded to bytes),
  message = API_LOGIN_ID ^ x_fp_sequence ^ x_fp_timestamp ^ x_amount ^ currency
)
```

For USD transactions, the currency field is typically omitted, making the message: `API_LOGIN_ID^sequence^timestamp^amount^`

### Python Example

```python
import hmac
import hashlib
import time

def generate_dpm_fingerprint(
    api_login_id: str,
    signature_key: str,  # hex string from Merchant Interface
    amount: str,
) -> dict:
    sequence = str(int(time.time() * 1000) % 100000)
    timestamp = str(int(time.time()))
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

function generateDpmFingerprint(apiLoginId, signatureKey, amount) {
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

Authorize.net POSTs the transaction result to your `x_relay_url`. Your server must respond with an HTML page (the customer's browser is held waiting for this response).

| Field | Description |
|---|---|
| `x_response_code` | `1` = Approved, `2` = Declined, `3` = Error |
| `x_trans_id` | Transaction ID |
| `x_auth_code` | Authorization code |
| `x_amount` | Amount charged |
| `x_avs_code` | AVS result |
| `x_cvv2_resp_code` | CVV result |
| `x_invoice_num` | Your invoice number |

> **Fulfillment:** Use webhooks, not the relay response, as the authoritative fulfillment signal. The relay response is browser-mediated and can be interrupted or replayed.

---

## XML/JSON API — Reporting and Migration

The XML/JSON API is the migration target for DPM. DPM's replacement is **Accept.js** — not Accept Hosted. Both DPM and Accept.js are merchant-hosted forms; Accept.js is the modern equivalent.

**Endpoint:**
- Sandbox: `https://apitest.authorize.net/xml/v1/request.api`

### Get Transaction Details (Post-Payment Lookup)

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

### Charge a Stored Profile via XML/JSON

After migrating to Accept.js + CIM, charge stored profiles directly:

```json
{
  "createTransactionRequest": {
    "merchantAuthentication": {
      "name": "YOUR_API_LOGIN_ID",
      "transactionKey": "YOUR_TRANSACTION_KEY"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "49.99",
      "profile": {
        "customerProfileId": "PROFILE_ID",
        "paymentProfile": {
          "paymentProfileId": "PAYMENT_PROFILE_ID"
        }
      }
    }
  }
}
```

### Migration Path

DPM is replaced by **Accept.js** — the correct migration target is Accept.js, not Accept Hosted. Both DPM and Accept.js are merchant-rendered forms where you control the UI. Accept.js tokenizes the card in the browser (so card data never touches your server) without requiring fingerprint generation.

See [08-upgrade-dpm-to-accept-hosted.md](./08-upgrade-dpm-to-accept-hosted.md) for the migration walkthrough.

> **Migration note:** The guide title mentions "Accept Hosted" but Accept.js is the more accurate equivalent for DPM because both are merchant-rendered forms. Accept Hosted is the SIM replacement (fully hosted by Authorize.net).

---

## REST API — Webhooks for Fulfillment

```json
POST https://apitest.authorize.net/rest/v1/webhooks
Authorization: Basic <Base64(API_LOGIN_ID:TRANSACTION_KEY)>
Content-Type: application/json

{
  "name": "DPM Payment Events",
  "url": "https://yourserver.com/webhooks/anet",
  "eventTypes": [
    "net.authorize.payment.authcapture.created",
    "net.authorize.payment.fraud.held",
    "net.authorize.payment.fraud.approved",
    "net.authorize.payment.fraud.declined",
    "net.authorize.payment.void.created",
    "net.authorize.payment.refund.created"
  ],
  "status": "active"
}
```

Verify `X-ANET-Signature` using HMAC-SHA512 with your Signature Key. Respond HTTP 200 immediately.

```python
import hmac, hashlib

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
| API Login ID | DPM form `x_login` field; XML/JSON `merchantAuthentication.name` |
| Signature Key | HMAC-SHA512 fingerprint generation; webhook verification |
| Transaction Key | XML/JSON calls only — never include in form HTML |

---

## Related Guides

- [08-upgrade-dpm-to-accept-hosted.md](./08-upgrade-dpm-to-accept-hosted.md) — migration walkthrough (Accept.js is the equivalent target)
- [09-troubleshooting.md](./09-troubleshooting.md) — common DPM errors
- [DPM Field Reference](https://developer.authorize.net/api/reference/features/direct_post_method.html) — official NVP field documentation

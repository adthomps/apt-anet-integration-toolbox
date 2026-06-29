# Testing Simple Checkout Transactions

## Sandbox Setup

1. Create a sandbox account at [developer.authorize.net](https://developer.authorize.net/hello_world/sandbox/)
2. Log in to [sandbox.authorize.net](https://sandbox.authorize.net) and create a button under **Account → Settings → Payment Form → Simple Checkout**
3. Change the snippet's `action` to the sandbox URL:

```html
<form method="post" action="https://test.authorize.net/order/simple">
  ...
</form>
```

## Test Card Numbers

| Card Number | Type | Result |
|---|---|---|
| `4111111111111111` | Visa | Approved |
| `4007000000027` | Visa | Approved |
| `5424000000000015` | Mastercard | Approved |
| `6011000000000012` | Discover | Approved |
| `370000000000002` | Amex | Approved |
| `4222222222222` | Visa | Declined |

- Expiration: any future date (e.g., `12/30`)
- CVV: any 3 digits (4 digits for Amex)
- Billing address: any value passes AVS in sandbox

## Verifying Transactions

After submitting a test payment, check the sandbox Merchant Interface:

1. Log in to [sandbox.authorize.net](https://sandbox.authorize.net)
2. Go to **Search & Reports → Transaction Search**
3. Search by date or amount

Or use the Transaction Reporting API:

```bash
curl -X POST https://apitest.authorize.net/xml/v1/request.api \
  -H "Content-Type: application/json" \
  -d '{
    "getSettledBatchListRequest": {
      "merchantAuthentication": {
        "name": "YOUR_API_LOGIN_ID",
        "transactionKey": "YOUR_TRANSACTION_KEY"
      },
      "firstSettlementDate": "2024-01-01T00:00:00Z",
      "lastSettlementDate": "2024-12-31T23:59:59Z"
    }
  }'
```

## Full Test Page Example

```html
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Simple Checkout Test</title></head>
<body>
  <h1>Test Payment</h1>
  <p>Use card <code>4111111111111111</code> with any future expiry and CVV 900.</p>

  <form method="post" action="https://test.authorize.net/order/simple">
    <input type="hidden" name="x_login"            value="YOUR_SANDBOX_LOGIN_ID" />
    <input type="hidden" name="x_show_form"        value="PAYMENT_FORM" />
    <input type="hidden" name="x_amount"           value="1.00" />
    <input type="hidden" name="x_description"      value="Test Item" />
    <input type="hidden" name="x_receipt_link_url" value="http://localhost:3000/thank-you" />
    <input type="hidden" name="x_email_customer"   value="TRUE" />
    <button type="submit"
            style="padding:10px 20px;background:#1a73e8;color:white;border:none;border-radius:4px;cursor:pointer">
      Pay $1.00 (Test)
    </button>
  </form>
</body>
</html>
```

> **Note:** `x_receipt_link_url` can be `http://` for localhost testing, but must be `https://` in production.

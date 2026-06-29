# Create an Invoice

Invoices are created through the Merchant Interface — there is no API to create them programmatically. This guide shows the Merchant Interface workflow and the Reporting API calls you use after payment.

## Merchant Interface: Create Invoice

**Path:** Invoicing → Create Invoice

### Required Fields

| Field | Value |
|---|---|
| Customer email | `customer@example.com` |
| Customer name | `Jane Smith` |
| Line item — description | `Consulting Services — March 2024` |
| Line item — quantity | `1` |
| Line item — unit price | `350.00` |

### Optional Fields

| Field | Example Value |
|---|---|
| Invoice number | `INV-1042` (auto-generated if blank) |
| Due date | `2024-04-15` |
| Tax | `8.5%` |
| Shipping | `$0.00` |
| Notes | `Payment due within 30 days. Thank you for your business.` |

### Example Invoice Structure

```
Invoice #INV-1042
Due: April 15, 2024

Bill to: Jane Smith <customer@example.com>

Line Items:
  Consulting Services — March 2024   1 × $350.00   $350.00

  Subtotal:   $350.00
  Tax (8.5%): $29.75
  Total:      $379.75

Notes: Payment due within 30 days. Thank you for your business.
```

## After Payment: Retrieve Transaction via Reporting API

Once paid, the transaction ID appears on the invoice detail page. Use it with the Reporting API:

```bash
curl -X POST https://apitest.authorize.net/xml/v1/request.api \
  -H "Content-Type: application/json" \
  -d '{
    "getTransactionDetailsRequest": {
      "merchantAuthentication": {
        "name": "YOUR_API_LOGIN_ID",
        "transactionKey": "YOUR_TRANSACTION_KEY"
      },
      "transId": "60123456789"
    }
  }'
```

### Response (key fields)

```json
{
  "transaction": {
    "transId": "60123456789",
    "submitTimeUTC": "2024-03-28T14:32:00Z",
    "transactionType": "authCaptureTransaction",
    "transactionStatus": "settledSuccessfully",
    "authCode": "ABC123",
    "order": {
      "invoiceNumber": "INV-1042",
      "description": "Consulting Services — March 2024"
    },
    "settleAmount": 379.75,
    "payment": {
      "creditCard": {
        "cardNumber": "XXXX1111",
        "expirationDate": "XXXX",
        "cardType": "Visa"
      }
    },
    "customer": {
      "email": "customer@example.com"
    }
  }
}
```

## Production Endpoint

Change `apitest.authorize.net` to `api2.authorize.net` for production:

```bash
curl -X POST https://api2.authorize.net/xml/v1/request.api \
  -H "Content-Type: application/json" \
  -d '{ "getTransactionDetailsRequest": { ... } }'
```

# Track Invoice Payment Status

## Check Invoice Status in the Merchant Interface

The simplest way to check status is the Merchant Interface dashboard:

**Invoicing → Invoice List**

Filter by status: Draft, Sent, Viewed, Paid, Overdue, Void.

## Query Transactions via Reporting API

Once an invoice is paid, the transaction appears in the Reporting API. Retrieve a list of settled transactions for a date range:

```bash
curl -X POST https://apitest.authorize.net/xml/v1/request.api \
  -H "Content-Type: application/json" \
  -d '{
    "getSettledBatchListRequest": {
      "merchantAuthentication": {
        "name": "YOUR_API_LOGIN_ID",
        "transactionKey": "YOUR_TRANSACTION_KEY"
      },
      "firstSettlementDate": "2024-03-01T00:00:00Z",
      "lastSettlementDate": "2024-03-31T23:59:59Z",
      "includeStatistics": true
    }
  }'
```

This returns batch IDs. Then get transactions within a batch:

```bash
curl -X POST https://apitest.authorize.net/xml/v1/request.api \
  -H "Content-Type: application/json" \
  -d '{
    "getTransactionListRequest": {
      "merchantAuthentication": {
        "name": "YOUR_API_LOGIN_ID",
        "transactionKey": "YOUR_TRANSACTION_KEY"
      },
      "batchId": "123456",
      "sorting": {
        "orderBy": "id",
        "orderDescending": true
      },
      "paging": {
        "limit": "100",
        "offset": "1"
      }
    }
  }'
```

## Get a Single Transaction by ID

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

### Key Response Fields

```json
{
  "transaction": {
    "transId": "60123456789",
    "transactionStatus": "settledSuccessfully",
    "submitTimeUTC": "2024-03-28T14:32:00Z",
    "settleAmount": 379.75,
    "authCode": "ABC123",
    "order": {
      "invoiceNumber": "INV-1042"
    },
    "payment": {
      "creditCard": {
        "cardNumber": "XXXX1111",
        "cardType": "Visa"
      }
    },
    "customer": {
      "email": "customer@example.com"
    }
  }
}
```

## Node.js: Poll for Invoice Payment

If you're not using webhooks, poll the Reporting API to check whether an invoice has been paid:

```js
async function checkInvoicePaid(invoiceNumber, apiLogin, transactionKey) {
  // Get recent unsettled transactions
  const resp = await fetch('https://apitest.authorize.net/xml/v1/request.api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      getUnsettledTransactionListRequest: {
        merchantAuthentication: { name: apiLogin, transactionKey },
        sorting: { orderBy: 'submitTimeUTC', orderDescending: true },
        paging: { limit: '100', offset: '1' },
      },
    }),
  });

  const data = await resp.json();
  const transactions = data.transactions?.transaction ?? [];

  return transactions.find(
    t => t.invoiceNumber === invoiceNumber && t.transactionStatus !== 'declined'
  ) ?? null;
}
```

> **Prefer webhooks** over polling for real-time notification — polling adds latency and unnecessary API calls.

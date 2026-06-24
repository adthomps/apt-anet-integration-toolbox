# ANET API Examples

These examples are starter shapes for implementation guides. Replace placeholders with Worker secrets and sandbox test values.

## JSON Payment Action

```json
{
  "createTransactionRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANSACTION_KEY"
    },
    "refId": "ref_123456",
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "10.00",
      "payment": {
        "opaqueData": {
          "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
          "dataValue": "TOKEN_FROM_ACCEPT"
        }
      },
      "order": {
        "invoiceNumber": "INV-1001",
        "description": "Sandbox test payment"
      }
    }
  }
}
```

## Solution Attribution Callout

If your account or partner setup uses a solution name or solution ID, add it as transaction attribution metadata in the payment action guidance. Keep it documented with order/payment context, not in authentication.

```json
{
  "solutionAttribution": {
    "solutionName": "Example Solution",
    "solutionId": "SOLUTION_ID"
  }
}
```

Confirm the exact field placement with the active Authorize.net account and partner configuration before production use.


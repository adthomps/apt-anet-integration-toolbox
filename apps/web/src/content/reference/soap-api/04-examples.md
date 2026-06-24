# SOAP API Examples

These starter examples describe the request intent rather than prescribing a complete SDK shape.

## CIM Profile Lookup Intent

```json
{
  "getCustomerProfileRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANSACTION_KEY"
    },
    "customerProfileId": "123456789"
  }
}
```

## Profile-Backed Charge Intent

```json
{
  "createTransactionRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANSACTION_KEY"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "10.00",
      "profile": {
        "customerProfileId": "123456789",
        "paymentProfile": {
          "paymentProfileId": "987654321"
        }
      }
    }
  }
}
```


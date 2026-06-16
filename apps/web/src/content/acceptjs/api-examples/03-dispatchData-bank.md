
# API Example – Accept.js: Tokenize Bank Data (eCheck) with Accept.dispatchData

This example demonstrates how to tokenize bank account (eCheck) data in the browser using Accept.js and the Accept.dispatchData function. This enables secure, PCI-compliant payment processing by sending only a token to your server.

## When to use
- When building a custom payment form that accepts eCheck/ACH payments
- When you want to tokenize bank data in the browser and reduce PCI scope
- When using Accept.js for direct API integrations with eCheck support

## Common mistakes
- Not loading Accept.js before calling Accept.dispatchData
- Using incorrect or mismatched API Login ID and Client Key
- Logging or persisting routing/account numbers (never do this)
- Not handling errors in the response handler
- Sending raw bank data to your server (only send opaqueData)

## See also
- [Load Accept.js library example](./01-load-accept-js.md)
- [Tokenize card data example](./02-dispatchData-card.js.md)
- [Accept.js integration guide](../guides/overview.md)

## What this does
Tokenizes bank account (eCheck) data in the browser using Accept.js. The browser receives an opaqueData token, which you POST to your server for payment processing. Raw bank data never touches your server.

## Tips
- Never log or persist routing/account numbers in your code or server
- Always use HTTPS for your payment form
- Match your credentials (API Login ID, Client Key) to the environment (sandbox or production)
- Handle both success and error cases in your response handler
- POST both dataDescriptor and dataValue to your server for payment processing

## Endpoint
N/A (This is a client-side JavaScript function, not an API endpoint)

## Minimal Request
```js
function tokenizeBank() {
  const authData = {
    apiLoginID: "YOUR_API_LOGIN_ID",
    clientKey: "YOUR_PUBLIC_CLIENT_KEY"
  };

  const bankData = {
    accountType: "checking",          // checking|savings|businessChecking (varies by setup)
    routingNumber: "121042882",
    accountNumber: "123456789",
    nameOnAccount: "Jane Doe",
    echeckType: "WEB"                // WEB|PPD|CCD|TEL (depends on your flow)
  };

  const secureData = { authData, bankData };
  Accept.dispatchData(secureData, responseHandler);
}
```

## Optional/Advanced Request Additions
- Add additional fields to the form for account holder type, billing address, etc., as needed
- Customize the response handler to provide user feedback or retry logic

## Response (example)
On success, Accept.js will call your response handler with an opaqueData object:
```json
{
  "opaqueData": {
    "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT",
    "dataValue": "SomeOpaqueTokenValue"
  },
  "messages": {
    "resultCode": "Ok",
    "message": [
      {
        "code": "I00001",
        "text": "Successful."
      }
    ]
  }
}
```

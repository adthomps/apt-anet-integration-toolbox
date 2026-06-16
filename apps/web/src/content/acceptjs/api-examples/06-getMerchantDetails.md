
# API Example – Accept.js: Retrieve Public Client Key via getMerchantDetailsRequest (JSON)

This example demonstrates how to programmatically retrieve your Public Client Key from Authorize.net using the getMerchantDetailsRequest API call.

## When to use
- When you need to fetch your Public Client Key for Accept.js integrations
- When automating environment setup or credential management
- When verifying your merchant account configuration

## Common mistakes
- Using incorrect or expired API Login ID or Transaction Key
- Not checking the API response for errors
- Not storing the publicClientKey securely

## See also
- [Load Accept.js library example](./01-load-accept-js.md)
- [Accept.js integration guide](../guides/overview.md)

## What this does
Fetches your Public Client Key from Authorize.net, which is required for Accept.js tokenization in the browser.

## Tips
- Use this endpoint only on the server side; never expose your Transaction Key in client-side code
- Store the publicClientKey securely for use in your Accept.js integrations
- Test in sandbox before using in production

## Endpoint
POST https://apitest.authorize.net/xml/v1/request.api (sandbox)
POST https://api.authorize.net/xml/v1/request.api (production)

## Minimal Request
```json
{
  "getMerchantDetailsRequest": {
    "merchantAuthentication": {
      "name": "{{API_LOGIN_ID}}",
      "transactionKey": "{{TRANSACTION_KEY}}"
    }
  }
}
```

## Optional/Advanced Request Additions
- None typically needed; this is a simple credential lookup

## Response (example)
```json
{
  "merchantDetails": {
    "publicClientKey": "YOUR_PUBLIC_CLIENT_KEY"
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


# API Example – Accept.js: Tokenize Card Data with Accept.dispatchData

This example demonstrates how to tokenize card data in the browser using Accept.js and the Accept.dispatchData function. This enables secure, PCI-compliant payment processing by sending only a token to your server.

## When to use
- When building a custom payment form and want to tokenize card data in the browser
- When you want to reduce PCI scope by not handling raw card data on your server
- When using Accept.js for direct API integrations

## Common mistakes
- Not loading Accept.js before calling Accept.dispatchData
- Using incorrect or mismatched API Login ID and Client Key
- Logging or persisting raw card data (never do this)
- Not handling errors in the response handler
- Forgetting to POST both dataDescriptor and dataValue to your server

## See also
- [Load Accept.js library example](./01-load-accept-js.md)
- [Accept.js integration guide](../guides/overview.md)

## What this does
Tokenizes card data in the browser using Accept.js. The browser receives an opaqueData token, which you POST to your server for payment processing. Raw card data never touches your server.

## Tips
- Never log or persist card fields in your code or server
- Always use HTTPS for your payment form
- Match your credentials (API Login ID, Client Key) to the environment (sandbox or production)
- Handle both success and error cases in your response handler
- POST both dataDescriptor and dataValue to your server for payment processing

## Endpoint
N/A (This is a client-side JavaScript function, not an API endpoint)

## Minimal Request
```html
<form id="paymentForm" method="POST" action="/api/charge">
  <input type="text" id="cardNumber" placeholder="Card Number" autocomplete="cc-number" />
  <input type="text" id="expMonth" placeholder="MM" autocomplete="cc-exp-month" />
  <input type="text" id="expYear" placeholder="YYYY" autocomplete="cc-exp-year" />
  <input type="password" id="cardCode" placeholder="CVV" autocomplete="cc-csc" />

  <input type="hidden" name="dataDescriptor" id="dataDescriptor" />
  <input type="hidden" name="dataValue" id="dataValue" />

  <button type="button" onclick="tokenizeCard()">Pay</button>
</form>

<script>
function tokenizeCard() {
  const authData = {
    apiLoginID: "YOUR_API_LOGIN_ID",
    clientKey: "YOUR_PUBLIC_CLIENT_KEY"
  };

  const cardData = {
    cardNumber: document.getElementById("cardNumber").value,
    month: document.getElementById("expMonth").value,
    year: document.getElementById("expYear").value,
    cardCode: document.getElementById("cardCode").value
  };

  const secureData = { authData, cardData };

  // Accept.js will call responseHandler with OK or Error
  Accept.dispatchData(secureData, responseHandler);
}
</script>
```

## Optional/Advanced Request Additions
- Add additional fields to the form for billing address, zip code, etc., as needed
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

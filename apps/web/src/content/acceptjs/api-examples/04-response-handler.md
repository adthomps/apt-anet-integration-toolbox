
# API Example – Accept.js: responseHandler (OK vs Error)

This example demonstrates how to implement a response handler for Accept.js, handling both success and error cases when tokenizing card or bank data in the browser.

## When to use
- When using Accept.js to tokenize payment data in the browser
- When you need to handle both successful and failed tokenization attempts
- When you want to securely submit the opaqueData token to your server

## Common mistakes
- Not checking for errors in the response
- Logging or displaying sensitive data (never log dataValue or card/bank info)
- Not submitting both dataDescriptor and dataValue to your server
- Reusing the same dataValue (nonce) for multiple transactions (never do this)

## See also
- [Tokenize card data example](./02-dispatchData-card.js.md)
- [Tokenize bank data example](./03-dispatchData-bank.js.md)
- [Accept.js integration guide](../guides/overview.md)

## What this does
Implements a response handler for Accept.js that processes the response from Accept.dispatchData, handles errors, and submits the opaqueData token to your server for payment processing.

## Tips
- Treat dataValue as sensitive (short-lived nonce)
- Submit to your server quickly; do not reuse the nonce
- Log only error codes and messages, never sensitive data
- Always check for errors before submitting the form

## Endpoint
N/A (This is a client-side JavaScript function, not an API endpoint)

## Minimal Request
```html
<script>
function responseHandler(response) {
  if (response.messages.resultCode === "Error") {
    // Show a friendly message; log only code/text (no sensitive data)
    response.messages.message.forEach(m => {
      console.warn(m.code + ": " + m.text);
    });
    return;
  }

  // OK: capture opaqueData and submit to server
  document.getElementById("dataDescriptor").value = response.opaqueData.dataDescriptor;
  document.getElementById("dataValue").value = response.opaqueData.dataValue;

  document.getElementById("paymentForm").submit();
}
</script>
```

## Optional/Advanced Request Additions
- Customize error handling to provide user feedback or retry logic
- Add analytics or logging for error codes (never log sensitive data)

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
On error, the response will look like:
```json
{
  "messages": {
    "resultCode": "Error",
    "message": [
      {
        "code": "E_WC_14",
        "text": "Invalid card number."
      }
    ]
  }
}
```

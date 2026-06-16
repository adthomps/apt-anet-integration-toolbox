
# API Example – AcceptUI: responseHandler + Submit to Server

This example demonstrates how to implement a response handler for AcceptUI, handling both success and error cases when tokenizing payment data in the browser and submitting the opaqueData token to your server.

## When to use
- When using AcceptUI to tokenize payment data in the browser
- When you need to handle both successful and failed tokenization attempts
- When you want to securely submit the opaqueData token to your server

## Common mistakes
- Not checking for errors in the response
- Logging or displaying sensitive data (never log dataValue or card/bank info)
- Not submitting both dataDescriptor and dataValue to your server
- Reusing the same dataValue (nonce) for multiple transactions (never do this)

## See also
- [Button + Form example](./02-button-and-form.html.md)
- [AcceptUI integration guide](../guides/overview.md)

## What this does
Implements a response handler for AcceptUI that processes the response from the hosted payment form, handles errors, and submits the opaqueData token to your server for payment processing.

## Tips
- Treat dataValue as sensitive (short-lived nonce)
- Submit to your server quickly; do not reuse the nonce
- Log only error codes and messages, never sensitive data
- Always check for errors before submitting the form
- You may display masked card info from encryptedCardData if present (hosted form only)

## Endpoint
N/A (This is a client-side JavaScript function, not an API endpoint)

## Minimal Request
```html
<script>
function responseHandler(response) {
  if (response.messages.resultCode === "Error") {
    // Display or log errors (safe to show user-friendly message)
    var i = 0;
    while (i < response.messages.message.length) {
      console.log(response.messages.message[i].code + ": " + response.messages.message[i].text);
      i++;
    }
    return;
  }

  // Success: capture the nonce (valid ~15 minutes)
  document.getElementById("dataDescriptor").value = response.opaqueData.dataDescriptor;
  document.getElementById("dataValue").value = response.opaqueData.dataValue;

  // Submit non-sensitive form fields + nonce to your server
  document.getElementById("paymentForm").submit();
}
</script>
```

## Optional/Advanced Request Additions
- Display masked card info from `encryptedCardData` if present (hosted form only)

## Response (example)
On success, the response handler receives an opaqueData object:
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
  },
  "encryptedCardData": {
    "cardNumber": "XXXX1111",
    "expDate": "12/29",
    "bin": "411111"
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

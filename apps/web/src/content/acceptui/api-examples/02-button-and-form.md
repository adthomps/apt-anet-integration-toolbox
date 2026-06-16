
# API Example – AcceptUI: Button + Form (Hosted Payment Info Form)

This example demonstrates the canonical AcceptUI pattern: a button launches the hosted payment form in a lightbox/modal, and the response handler receives `opaqueData` (nonce) for secure payment processing.

## When to use
- When you want to collect payment info using a secure, hosted form in a lightbox/modal
- When you want to tokenize payment data in the browser and submit only a token to your server
- When building a custom checkout experience with minimal PCI scope

## Common mistakes
- Not loading the AcceptUI script after the button exists in the DOM
- Using the wrong API Login ID or Client Key for the environment
- Not handling the response handler to capture and submit opaqueData
- Omitting required data attributes on the AcceptUI button

## See also
- [Load AcceptUI library example](./01-load-acceptui-js.md)
- [AcceptUI integration guide](../guides/overview.md)

## What this does
Implements a form and AcceptUI button that launches the hosted payment form. On completion, the response handler receives an opaqueData token, which you POST to your server for payment processing. Raw card/bank data never touches your server.

## Tips
- Set `data-billingAddressOptions` to control whether name and postal code appear/are required
- Set `data-paymentOptions` to control card vs bank options
- Always use HTTPS for your payment form
- Match your credentials (API Login ID, Client Key) to the environment (sandbox or production)
- Load the AcceptUI script after the button is present in the DOM

## Endpoint
N/A (This is a client-side JavaScript integration, not an API endpoint)

## Minimal Request
```html
<form id="paymentForm" method="POST" action="https://yourserver.example/process-payment">
  <input type="hidden" name="dataValue" id="dataValue" />
  <input type="hidden" name="dataDescriptor" id="dataDescriptor" />

  <button type="button"
    class="AcceptUI"
    data-apiLoginID="YOUR_API_LOGIN_ID"
    data-clientKey="YOUR_PUBLIC_CLIENT_KEY"
    data-billingAddressOptions='{"show":true, "required":false}'
    data-paymentOptions='{"showCreditCard": true, "showBankAccount": true}'
    data-acceptUIFormBtnTxt="Submit"
    data-acceptUIFormHeaderTxt="Card Information"
    data-responseHandler="responseHandler">
    Pay
  </button>
</form>
```

## Optional/Advanced Request Additions
- Customize AcceptUI button text, header, and styling using data attributes
- Add additional data attributes for advanced AcceptUI configuration (see docs)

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
  }
}
```

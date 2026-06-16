
# API Example – Accept Hosted: getHostedPaymentPageRequest (JSON)

This example demonstrates how to request a form token for Accept Hosted, which is required to display the hosted payment form. The token is valid for 15 minutes.

## When to use
- When you need to display the Accept Hosted payment form (redirect, iframe, or lightbox)
- When you want to offload PCI compliance to Authorize.net
- When you need a secure, embeddable payment experience

## Common mistakes
- Not serializing `settingValue` as a JSON string (must escape quotes)
- Using an expired token (tokens are valid for 15 minutes only)
- Omitting required fields in `transactionRequest` (fields not sent will not appear on the form)
- Not matching required fields in the Merchant Interface (can cause transaction errors)
- Forgetting to set the correct `hostedPaymentReturnOptions` URLs

## See also
- [form POST redirect example](./form-post-redirect.html.md)
- [iframe/lightbox integration example](./iframe.html.md)
- Accept Hosted [integration guide](../guides/overview.md)

## What this does
Requests a form token from Authorize.net, which is then used to display the hosted payment form. The token is valid for 15 minutes and is required for all Accept Hosted flows.

## Tips
- Always serialize `settingValue` as a JSON string (escape quotes inside the value)
- Use a new token for each payment attempt; do not reuse tokens
- Only include fields in `transactionRequest` that you want to appear on the hosted form
- Configure required fields in the Merchant Interface to match your integration
- Test in sandbox before going live

## Endpoint
POST https://apitest.authorize.net/xml/v1/request.api (sandbox)
POST https://api.authorize.net/xml/v1/request.api (production)

## Minimal Request
```json
{
  "getHostedPaymentPageRequest": {
    "merchantAuthentication": {
      "name": "{{API_LOGIN_ID}}",
      "transactionKey": "{{TRANSACTION_KEY}}"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "20.00"
    },
    "hostedPaymentSettings": {
      "setting": [
        {
          "settingName": "hostedPaymentReturnOptions",
          "settingValue": "{\"showReceipt\": true, \"url\": \"https://mysite.com/receipt\", \"urlText\": \"Continue\", \"cancelUrl\": \"https://mysite.com/cancel\", \"cancelUrlText\": \"Cancel\"}"
        }
      ]
    }
  }
}
```

## Optional/Advanced Request Additions
- Add more settings to `hostedPaymentSettings.setting[]` for advanced customization (button, style, payment, security, address, customer, order, iframe communicator, etc.)
- Example advanced settings:
  - `hostedPaymentButtonOptions`, `hostedPaymentStyleOptions`, `hostedPaymentPaymentOptions`, `hostedPaymentSecurityOptions`, `hostedPaymentShippingAddressOptions`, `hostedPaymentBillingAddressOptions`, `hostedPaymentCustomerOptions`, `hostedPaymentOrderOptions`, `hostedPaymentIFrameCommunicatorUrl`
- Example advanced request:
```json
{
  "getHostedPaymentPageRequest": {
    "merchantAuthentication": {
      "name": "{{API_LOGIN_ID}}",
      "transactionKey": "{{TRANSACTION_KEY}}"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "20.00",
      "profile": {
        "customerProfileId": "123456789"
      },
      "customer": {
        "email": "ellen@mail.com"
      },
      "billTo": {
        "firstName": "Ellen",
        "lastName": "Johnson",
        "company": "Souveniropolis",
        "address": "14 Main Street",
        "city": "Pecan Springs",
        "state": "TX",
        "zip": "44628",
        "country": "USA"
      }
    },
    "hostedPaymentSettings": {
      "setting": [
        {
          "settingName": "hostedPaymentReturnOptions",
          "settingValue": "{\"showReceipt\": true, \"url\": \"https://mysite.com/receipt\", \"urlText\": \"Continue\", \"cancelUrl\": \"https://mysite.com/cancel\", \"cancelUrlText\": \"Cancel\"}"
        },
        {
          "settingName": "hostedPaymentButtonOptions",
          "settingValue": "{\"text\": \"Pay\"}"
        },
        {
          "settingName": "hostedPaymentStyleOptions",
          "settingValue": "{\"bgColor\": \"blue\"}"
        },
        {
          "settingName": "hostedPaymentPaymentOptions",
          "settingValue": "{\"cardCodeRequired\": false, \"showCreditCard\": true, \"showBankAccount\": true}"
        },
        {
          "settingName": "hostedPaymentSecurityOptions",
          "settingValue": "{\"captcha\": false}"
        },
        {
          "settingName": "hostedPaymentShippingAddressOptions",
          "settingValue": "{\"show\": false, \"required\": false}"
        },
        {
          "settingName": "hostedPaymentBillingAddressOptions",
          "settingValue": "{\"show\": true, \"required\": false}"
        },
        {
          "settingName": "hostedPaymentCustomerOptions",
          "settingValue": "{\"showEmail\": false, \"requiredEmail\": false, \"addPaymentProfile\": true}"
        },
        {
          "settingName": "hostedPaymentOrderOptions",
          "settingValue": "{\"show\": true, \"merchantName\": \"G and S Questions Inc.\"}"
        },
        {
          "settingName": "hostedPaymentIFrameCommunicatorUrl",
          "settingValue": "{\"url\": \"https://mysite.com/iFrameCommunicator.html\"}"
        }
      ]
    }
  }
}
```

## Response (example)
```json
{
  "token": "<FORM_TOKEN>",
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

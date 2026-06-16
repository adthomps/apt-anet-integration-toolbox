
# API Example – Accept Hosted: Redirect Form POST

This example demonstrates how to redirect a customer to the Accept Hosted payment form by POSTing the token to Authorize.net. Use this for full-page hosted payment flows.

## When to use
- When you want to redirect the customer to a full-page hosted payment form
- When you do not need to embed the payment form in an iframe or lightbox
- For simple integrations where the user leaves your site to complete payment

## Common mistakes
- Using the wrong endpoint URL for sandbox vs production
- Forgetting to POST the token (using GET or missing the token field)
- Expecting transaction details in the return/cancel redirect (none are provided)
- Not adding a unique tracking ID to the return/cancel URL for reconciliation
- Not handling the receipt page (always shown in redirect flows)

## See also
- [getHostedPaymentPageRequest API example](./getHostedPaymentPageRequest.json.md)
- [iframe/lightbox integration example](./iframe.html.md)
- Accept Hosted [integration guide](../guides/overview.md)

## What this does
Redirects the customer to the hosted payment form by POSTing the token to Authorize.net. The customer completes payment on the hosted page and is then redirected back to your site via the return/cancel URLs you provide.

## Tips
- Always POST the token using a hidden form field.
- Use the correct endpoint for your environment:
  - Sandbox: `https://test.authorize.net/payment/payment`
  - Production: `https://accept.authorize.net/payment/payment`
- Add a unique `trackingId` or `orderId` to your return/cancel URLs for server-side reconciliation.
- Do not expect transaction details in the redirect; use webhooks or reporting APIs to confirm payment.
- The receipt page is always shown in redirect flows; design your flow accordingly.

## Endpoint
POST https://test.authorize.net/payment/payment (sandbox)
POST https://accept.authorize.net/payment/payment (production)

## Minimal Request
```html
<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0">
    <title>Accept Hosted Redirect</title>
  </head>
  <body>
    <form method="post" action="https://test.authorize.net/payment/payment">
      <input type="hidden" name="token" value="REPLACE_WITH_FORM_TOKEN" />
      <button type="submit">Continue to payment</button>
    </form>
  </body>
</html>
```

## Optional/Advanced Request Additions
- Add custom query parameters (e.g., `trackingId`, `orderId`) to your return/cancel URLs for reconciliation
- Customize the form/button styling as needed for your brand

## Response (example)
N/A (The customer is redirected to the hosted payment form; no API response is returned to your server from this POST)

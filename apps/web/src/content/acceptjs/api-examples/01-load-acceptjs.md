
# API Example – Accept.js: Load the Library (CDN)

This example demonstrates how to load the Accept.js JavaScript library from the Authorize.net CDN for use in your payment integration.

## When to use
- When you want to tokenize payment data in the browser using Accept.js
- When building a custom payment form that does not use Accept Hosted
- When you need to reduce PCI scope by sending only a token to your server

## Common mistakes
- Using the sandbox script URL in production, or vice versa
- Loading Accept.js on a non-HTTPS page (required)
- Mixing sandbox credentials with the production script, or vice versa
- Forgetting to load the script before calling Accept.dispatchData

## See also
- [Accept.js integration guide](../guides/overview.md)
- [Accept.js API usage example](./02-dispatch-data.md)

## What this does
Loads the Accept.js JavaScript library from the Authorize.net CDN, enabling you to tokenize payment data in the browser and send only a secure token to your server.

## Tips
- Always use HTTPS for your checkout page
- Match your credentials (API Login ID, Client Key) to the environment (sandbox or production)
- Load the script before attempting to use Accept.js functions
- Use the correct script URL for your environment:
	- Sandbox: `https://jstest.authorize.net/v1/Accept.js`
	- Production: `https://js.authorize.net/v1/Accept.js`

## Endpoint
N/A (This is a client-side JavaScript library, not an API endpoint)

## Minimal Request
Sandbox:
```html
<script src="https://jstest.authorize.net/v1/Accept.js"></script>
```
Production:
```html
<script src="https://js.authorize.net/v1/Accept.js"></script>
```

## Optional/Advanced Request Additions
- You can load Accept.js asynchronously or defer loading until needed
- Use Subresource Integrity (SRI) if Authorize.net provides a hash for extra security

## Response (example)
N/A (This script loads the Accept.js library; there is no direct API response)

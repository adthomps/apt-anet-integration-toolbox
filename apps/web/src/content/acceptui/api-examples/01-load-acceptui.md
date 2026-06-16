# API Example – AcceptUI: Load the Library (CDN)

This example demonstrates how to load the AcceptUI JavaScript library from the Authorize.net CDN for use in your payment integration.

## When to use
- When you want to use AcceptUI for a secure, hosted payment form in a lightbox/modal
- When you need to tokenize payment data in the browser using AcceptUI
- When building a custom checkout experience with minimal PCI scope

## Common mistakes
- Loading the script before the AcceptUI button exists in the DOM (must load after)
- Using the sandbox script URL in production, or vice versa
- Loading AcceptUI on a non-HTTPS page (required)
- Mixing sandbox credentials with the production script, or vice versa

## See also
- [AcceptUI integration guide](../guides/overview.md)
- [AcceptUI API usage example](./02-acceptui-usage.md)

## What this does
Loads the AcceptUI JavaScript library from the Authorize.net CDN, enabling you to display a secure, hosted payment form in a lightbox/modal and tokenize payment data in the browser.

## Tips
- Always use HTTPS for your checkout page
- Match your credentials (API Login ID, Client Key) to the environment (sandbox or production)
- Load the script after the AcceptUI button is present in the DOM
- Use the correct script URL for your environment:
  - Sandbox: `https://jstest.authorize.net/v3/AcceptUI.js`
  - Production: `https://js.authorize.net/v3/AcceptUI.js`

## Endpoint
N/A (This is a client-side JavaScript library, not an API endpoint)

## Minimal Request
Sandbox:
```html
<script type="text/javascript"
  src="https://jstest.authorize.net/v3/AcceptUI.js"
  charset="utf-8"></script>
```
Production:
```html
<script type="text/javascript"
  src="https://js.authorize.net/v3/AcceptUI.js"
  charset="utf-8"></script>
```

## Optional/Advanced Request Additions
- You can load AcceptUI asynchronously or defer loading until needed
- Use Subresource Integrity (SRI) if Authorize.net provides a hash for extra security

## Response (example)
N/A (This script loads the AcceptUI library; there is no direct API response)

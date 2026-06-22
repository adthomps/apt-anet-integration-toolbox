# DPM Quickstart

A step-by-step guide to get started with Authorize.net DPM integration.

## Prerequisites
- Authorize.net merchant account
- API Login ID and Transaction Key
- HTTPS-enabled server

## Steps
1. Generate a server-side fingerprint for each transaction.
2. Build a payment form that posts directly to Authorize.net DPM endpoint.
3. Handle relay response to display receipt or confirmation.
4. Test the integration in sandbox mode.

## Example Payment Form
```html
<form method="POST" action="https://secure.authorize.net/gateway/transact.dll">
  <!-- Payment fields and fingerprint here -->
</form>
```

---

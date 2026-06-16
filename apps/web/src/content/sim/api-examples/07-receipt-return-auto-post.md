# API Example – SIM Receipt: Auto-POST Return (POST)

In **Auto-POST** mode, the hosted result/receipt page posts form-encoded fields to your return URL.

> Important: This is **still browser-mediated** and must be treated as **UX-only**.

## When to use
- You prefer POST to avoid query string parameters
- You want a familiar legacy return flow for existing systems

## Common mistakes
- Treating POST return as server-to-server confirmation
- Fulfilling based on the POST payload
- Not correlating the POST to an expected session/order
- Weak CSRF and request validation

## What this does
Shows the shape of a form-encoded POST your return endpoint might receive.

## Tips
- Use correlation: invoice/order ID + server session
- Treat posted fields as display-only; do not fulfill on them
- Your return endpoint should be resilient to missing/partial fields

## Request (browser POST)
```http
POST /payment/return HTTP/1.1
Host: merchant.example
Content-Type: application/x-www-form-urlencoded

x_invoice_num=INV-1001&x_amount=49.99&x_response_code=1
```

## Recommended merchant behavior
- Render a receipt/status page based on order system state
- If webhook not yet processed, show “Confirming payment…”

## Response (example)
```http
HTTP/1.1 200 OK
Content-Type: text/html

<html>...Payment status: Processing...</html>
```

# API Example – SIM: Relay Response (Legacy, UX-only)

Relay Response is a legacy SIM mechanism used to route the customer back to a merchant endpoint with transaction fields.

**Important:** Relay Response is typically **browser-mediated** and is not reliable or safe as an authoritative confirmation mechanism.

## When to use
- Only when you must support existing relay response behavior
- Only as a customer navigation mechanism (UX-only)

## Common mistakes
- Treating relay response as server-to-server confirmation
- Triggering fulfillment based on relay response
- Not correlating the request to a known order/session
- Exposing raw values to logs without scrubbing

## What this does
Shows the shape of a relay response POST to your relay URL.

## Tips
- Treat relay response exactly like other return methods:
  - UX-only
  - never authoritative
- Webhooks must be the only trigger for fulfillment.

## Request (browser-mediated relay)
```http
POST /relay HTTP/1.1
Host: merchant.example
Content-Type: application/x-www-form-urlencoded

x_invoice_num=INV-1001&x_trans_id=987654321&x_response_code=1
```

## Recommended merchant response
- Display a “Thanks / confirming payment” screen
- Show the order status from your system of record
- Optionally poll status until webhook processing completes

## Response (example)
```http
HTTP/1.1 200 OK
Content-Type: text/html

<html>...Confirming your payment...</html>
```

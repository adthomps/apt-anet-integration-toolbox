# API Example – SIM Receipt: Return Link (GET)

After payment processing, Authorize.net shows a hosted result/receipt page.
In **Link (GET)** mode, the customer manually clicks a return link to go back to your site.

## When to use
- You want the simplest customer return behavior
- You do not want auto-redirect/auto-post
- You want customers to review the hosted receipt before returning

## Common mistakes
- Treating the return navigation as authoritative confirmation
- Fulfilling orders on the return page (unsafe)
- Assuming customers always click the return link

## What this does
Documents the UX-only return request your merchant site may receive.

## Tips
- Your return page should be prepared to show:
  - **Confirmed** if webhook already processed
  - **Processing/Confirming payment** if webhook has not yet arrived
- If the customer never returns, your system still fulfills based on webhooks.

## Request (customer navigation)
```http
GET /payment/return?invoice=INV-1001 HTTP/1.1
Host: merchant.example
```

## Recommended merchant response (UX)
- Display a “Thanks” message
- Display status from your order system
- Optionally poll a status endpoint until webhook confirmation is recorded

## Response (example)
```http
HTTP/1.1 200 OK
Content-Type: text/html

<html>...Payment status: Processing...</html>
```

> Final payment state must be driven by webhook reconciliation.

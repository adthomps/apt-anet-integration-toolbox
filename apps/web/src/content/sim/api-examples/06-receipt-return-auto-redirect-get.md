# API Example – SIM Receipt: Auto-Redirect Return (GET)

In **Auto-redirect (GET)** mode, the hosted result/receipt page redirects the browser back to your return URL.

## When to use
- You want less customer friction than a manual link click
- Your UX can handle the case where redirect never occurs (tab close)

## Common mistakes
- Using the redirect as proof of payment
- Not handling “redirect did not happen”
- Showing “Approved” on your site based only on the redirect

## What this does
Documents the browser redirect request that hits your return URL.

## Tips
- Redirect is UX-only. Fulfill on webhooks.
- Consider showing “Confirming payment…” and updating when webhook is processed.

## Request (browser redirect)
```http
GET /payment/return?invoice=INV-1001 HTTP/1.1
Host: merchant.example
```

## Recommended response pattern
- If order marked paid (webhook processed): show receipt
- Else: show “Processing” + optional polling

## Response (example)
```http
HTTP/1.1 200 OK
Content-Type: text/html

<html>...Confirming your payment...</html>
```

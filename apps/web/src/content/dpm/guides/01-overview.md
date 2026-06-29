# DPM Overview

> **Deprecation Notice:** DPM is a legacy integration. Authorize.net recommends [Accept.js](/overview/acceptjs) for new merchant-hosted forms — it tokenizes card data in the browser without a postback and reduces relay complexity. Existing DPM integrations continue to function.

## What Is DPM?

DPM (Direct Post Method) is a hybrid integration where:

- **You host the payment form** — full control over UI, styling, and checkout flow.
- **The browser POSTs card data directly to Authorize.net** — card data never touches your server.
- **Authorize.net relays results to your server** — your relay page redirects the customer to a receipt.

The customer's browser URL stays on your domain throughout, making the experience seamless. Because card data bypasses your server, PCI DSS scope is reduced (SAQ A-EP rather than SAQ D), but you still bear responsibility for securing the form page.

## How It Works

```
Customer fills form → Browser POSTs to Authorize.net → Gateway processes payment
→ Authorize.net POSTs result to your relay URL → Your relay page redirects customer
```

**Four-step flow:**
1. Your server generates an HMAC-SHA512 fingerprint and renders the payment form.
2. Customer submits — browser sends card data directly to `https://secure2.authorize.net/gateway/transact.dll`.
3. Authorize.net processes the transaction and POSTs the result to your `x_relay_url`.
4. Your relay page validates the result and redirects the customer to your receipt page.

## DPM vs SIM

| | SIM | DPM |
|---|---|---|
| Who hosts the form? | Authorize.net | You |
| Card data on your server? | No | No |
| Customer stays on your domain? | No | Yes |
| `x_show_form` field | Required | **Not used** |
| `x_card_num` / `x_exp_date` | Not used | **Required on your form** |
| `x_relay_always` | Optional | **Should be `TRUE`** |
| Modern replacement | Accept Hosted | Accept.js |

## PCI Scope

DPM integrations fall under **SAQ A-EP**. While card data never touches your server, your server generates the page containing the card input fields, which keeps you in scope. This is higher than SAQ A (Accept Hosted / SIM) but lower than SAQ D (direct API integration).

## Prerequisites

- Authorize.net merchant account with Internet transaction support
- API Login ID and Transaction Key (Merchant Interface → Account → Settings → API Credentials & Keys)
- Signature Key for response validation
- HTTPS-enabled server with a publicly accessible relay URL
- Relay URL whitelisted in Merchant Interface → Settings → Response/Receipt URLs

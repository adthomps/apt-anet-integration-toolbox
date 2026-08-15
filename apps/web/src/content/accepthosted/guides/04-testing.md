# Accept Hosted – Testing

How to test Accept Hosted in sandbox — test cards, AVS/CVV triggers, iFrameCommunicator verification, webhook testing, and common configuration issues.

## Sandbox Endpoints

| Purpose | URL |
|---|---|
| API (token request) | `https://apitest.authorize.net/xml/v1/request.api` |
| Hosted payment page | `https://test.authorize.net/payment/payment` |
| Webhook subscriptions | `https://apitest.authorize.net/rest/v1/...` |

## Test Cards

| Card Number | Network | Use |
|---|---|---|
| 4111111111111111 | Visa | Approve |
| 5424000000000015 | Mastercard | Approve |
| 4007000000027 | Visa | Decline |
| 6011000000000012 | Discover | Approve |

Use any future expiry date, any CVV, and billing ZIP `46282` unless triggering AVS.

## Amount-Triggered Responses

| Amount | Result |
|---|---|
| Less than $100 | Approved |
| $100 exactly | Declined |
| $101–$199 | Held for review (responseCode 4) |
| Any amount with `4007000000027` | Declined |

## What to Test

Use the **CAPTCHA setting** selector under **Hosted Payment Page Customization → Security** to run each scenario with **CAPTCHA enabled** and **Non-CAPTCHA**. The selection controls `hostedPaymentSecurityOptions.captcha` in the token request without changing the selected gateway environment.

1. **Successful payment** — verify iFrameCommunicator fires `transactResponse` with `responseCode: 1` and webhook delivers `net.authorize.payment.authcapture.created`
2. **Decline** — verify `responseCode: 2` appears in the hosted form; customer can retry without re-generating a token
3. **Held for review** — use amount $101–$199; verify `responseCode: 4`; confirm order is NOT fulfilled on hold
4. **Cancel flow** — click cancel on hosted page; verify `cancel` message fires from iFrameCommunicator
5. **Token expiry** — wait 15+ minutes after token generation; confirm a new token request is required
6. **Webhook receipt** — after a successful payment, confirm your webhook endpoint received the event, signature verified, and idempotency key logged

## Testing the Webhook Locally

```bash
# 1. Expose your local server with ngrok
ngrok http 3000

# 2. Register a sandbox webhook subscription
curl -X POST https://apitest.authorize.net/rest/v1/eventtypes/subscriptions \
  -H "Content-Type: application/json" \
  -u "YOUR_API_LOGIN_ID:YOUR_TRANSACTION_KEY" \
  -d '{
    "url": "https://YOUR_NGROK_URL/webhooks/authorizenet",
    "eventTypes": ["net.authorize.payment.authcapture.created"],
    "status": "active"
  }'

# 3. List subscriptions to confirm
curl https://apitest.authorize.net/rest/v1/eventtypes/subscriptions \
  -u "YOUR_API_LOGIN_ID:YOUR_TRANSACTION_KEY"
```

## Testing the iFrameCommunicator

Open `iFrameCommunicator.html` in a browser and check the console — no errors should appear. Then verify:
- The file is served over HTTPS at the exact URL you put in `hostedPaymentIFrameCommunicatorUrl`
- The page is reachable from outside your network (test by opening on a mobile connection)
- When a test payment completes, your parent page receives the `message` event

## Sandbox Gotchas

- Required fields configured in the Merchant Interface can override your API payload — check the hosted page settings if unexpected fields appear
- The communicator URL must be HTTPS; `localhost` won't work — use ngrok
- Declines and validation errors display inline to the customer on the hosted page
- `responseCode: 4` (held) looks like a success to the customer but must NOT trigger fulfillment
- The sandbox Signature Key is different from production — register a separate webhook endpoint per environment

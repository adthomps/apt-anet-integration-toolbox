# Accept Hosted – Testing

## Sandbox URLs
https://test.authorize.net/payment/payment

## What to Test
- Successful payment
- Decline (AVS, CVV, insufficient funds)
- Held-for-review (AFDS response code 4)
- Cancel flow
- Token expiration (wait >15 minutes)

## Sandbox Gotchas
- Required fields configured in the Merchant Interface can override your API payload
- Declines are displayed inline to the customer :contentReference[oaicite:5]{index=5}

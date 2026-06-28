# Accept Hosted – Testing

How to test Accept Hosted in sandbox — sandbox test cards, AVS trigger values, iFrameCommunicator verification, and common configuration issues that cause blank or broken forms.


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
- Declines are displayed inline to the customer

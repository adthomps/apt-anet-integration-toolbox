# Accept Hosted – Quickstart (15-Minute Success)

## Prerequisites
- Authorize.net sandbox account
- API Login ID and Transaction Key
- HTTPS-enabled site

## Step 1: Request a Form Token
Call `getHostedPaymentPageRequest` from your server to obtain a short-lived form token (valid for 15 minutes) :contentReference[oaicite:2]{index=2}.

Minimum required fields:
- transactionType
- amount

## Step 2: Redirect or Embed the Form
POST the token to:

Sandbox:
https://test.authorize.net/payment/payment

Production:
https://accept.authorize.net/payment/payment

## Step 3: Complete a Test Transaction
- Use sandbox test cards
- Observe approval or decline directly in the hosted form

## Step 4: Verify in Merchant Interface
- Transactions → Search
- Confirm status, response code, and amount

If you can complete these steps, your integration is fundamentally sound.

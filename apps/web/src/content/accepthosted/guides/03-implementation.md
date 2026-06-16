# Accept Hosted – Implementation Details

## Token Generation
The form token is generated using `getHostedPaymentPageRequest` and guarantees:
- The request originated from you
- Transaction details cannot be altered by the customer :contentReference[oaicite:3]{index=3}

Token validity: **15 minutes**

## Transaction Request
Uses the same structure as `createTransactionRequest`.
Only populated fields appear on the hosted form.

Important:
If a field is required in the Merchant Interface but omitted in the request,
the transaction will fail.

## Payment Options
You can enable:
- Credit Cards
- eCheck
- Customer Profiles (CIM)

If a `customerProfileId` is sent:
- The four most recent payment profiles are displayed
- Customers can save new payment methods :contentReference[oaicite:4]{index=4}

## Form Display Options
Supported display modes:
- Full redirect
- Lightbox / iframe
- Embedded iframe

Each mode has different response-handling implications.

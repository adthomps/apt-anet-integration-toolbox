# Testing Simple Checkout

## Sandbox Setup

1. Create a sandbox account at [developer.authorize.net](https://developer.authorize.net/hello_world/sandbox/)
2. Log in to the sandbox Merchant Interface at [sandbox.authorize.net](https://sandbox.authorize.net)
3. Go to **Account → Settings → Payment Form → Simple Checkout** and create a test button
4. Change the form action in the snippet to the sandbox URL:

```html
<form method="post" action="https://test.authorize.net/order/simple">
  ...
</form>
```

> You must create a button in the **sandbox** Merchant Interface. Sandbox credentials do not work with production buttons, and vice versa.

## Test Cards

| Card Number | Type | Expected Result |
|---|---|---|
| `4111111111111111` | Visa | Approved |
| `4007000000027` | Visa | Approved |
| `5424000000000015` | Mastercard | Approved |
| `6011000000000012` | Discover | Approved |
| `370000000000002` | Amex | Approved |
| `4222222222222` | Visa | Declined |
| `4000300011112220` | Visa | Declined |

Use **any future expiration date** (e.g., `1230`) and **any 3-digit CVV** (4-digit for Amex). All billing addresses pass AVS in sandbox.

## What to Verify

After a test payment:
- Customer sees the receipt page or is redirected to your `x_receipt_link_url`
- Merchant receives a confirmation email to the account's notification address
- Transaction appears in the sandbox Merchant Interface under **Search & Reports → Transaction Search**

## Toolbox Placeholder Matrix Validation

The toolbox now includes a Simple Checkout placeholder matrix that is validated via smoke script.

Matrix under test:

- Sandbox: Dummy Product, Dummy Service, Dummy Donate
- Production: Dummy Product, Dummy Service, Dummy Donate

Each matrix entry is validated for:

- HTML button placeholder LinkId token
- Environment-specific form action endpoint (`test.authorize.net` or `secure2.authorize.net`)
- Direct link placeholder URL
- QR image placeholder URL token

Run the focused smoke check:

```powershell
powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-simple-checkout.ps1
```

Run full suites (includes Simple Checkout matrix check):

```powershell
powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-suite-local.ps1
powershell -NoLogo -NonInteractive -ExecutionPolicy Bypass -File .\scripts\smoke-suite-prod.ps1
```

## Sandbox Limitations

- The sandbox payment form looks identical to production
- There is no API to trigger specific decline codes — use the test card numbers above
- Recurring billing subscriptions created in sandbox work through the sandbox ARB API only
- The sandbox may be slower than production — expected

# DPM Testing Guide

## Sandbox Endpoint

```
POST https://test.authorize.net/gateway/transact.dll
```

Use your **sandbox** API Login ID and Signature Key. No real charges are processed.

## Test Cards

| Card Type | Number | Result |
|-----------|--------|--------|
| Visa (approve) | 4111111111111111 | Approved |
| Visa (always decline) | 4222222222222 | Declined |
| MasterCard | 5424000000000015 | Approved |
| Discover | 6011000000000012 | Approved |
| Amex | 370000000000002 | Approved |

Use any future expiry (e.g., `1230`), any CVV (e.g., `900`), and ZIP `46282` for AVS match.

## Triggering Specific Response Codes

Submit Visa card `4222222222222` with an amount equal to the desired response reason code:

```html
<input type="hidden" name="x_card_num" value="4222222222222">
<input type="hidden" name="x_amount"   value="2.00">  <!-- triggers reason code 2 (insufficient funds) -->
```

Common reason codes to test:

| Amount | Reason | Description |
|--------|--------|-------------|
| 2.00 | Code 2 | Do not honor (generic decline) |
| 11.00 | Code 11 | Duplicate transaction |
| 27.00 | Code 27 | AVS mismatch |
| 44.00 | Code 44 | CVV mismatch |
| 65.00 | Code 65 | Card over limit |

## Test eCheck

```html
<input type="hidden" name="x_method"          value="ECHECK">
<input type="text"   name="x_bank_aba_code"   value="121042882">
<input type="text"   name="x_bank_acct_num"   value="123456789">
<input type="text"   name="x_bank_acct_type"  value="CHECKING">
<input type="text"   name="x_bank_acct_name"  value="Test Account">
<input type="text"   name="x_bank_name"       value="Test Bank">
<input type="hidden" name="x_echeck_type"     value="WEB">
```

## Live Test Mode

To test against live credentials without processing real transactions, set:

```html
<input type="hidden" name="x_test_request" value="TRUE">
```

Or enable **Test Mode** in Merchant Interface → Settings → General Settings.

> In Test Mode, Authorize.net always returns an approval with `x_trans_id = 0`.

## Testing the Relay Response Locally

Authorize.net must reach your `x_relay_url` from the internet. For local development, use a tunnel:

```bash
# ngrok
ngrok http 3000
# Use the https ngrok URL as your x_relay_url
# Whitelist it in Merchant Interface → Settings → Response/Receipt URLs
```

## Verifying Results

1. **Merchant Interface → Transactions → Unsettled Transactions** — see approved transactions in real time.
2. **Transaction Detail** — view all fields returned in the relay response.
3. **Event Log** — see relay response POST attempts and your relay page's HTTP response code.

## Common Sandbox Gotchas

- **Fingerprint timestamp expired**: Timestamp must be within 15 minutes of Authorize.net's server time. If you cache forms, regenerate the fingerprint on each load.
- **Relay URL not whitelisted**: Ensure your exact relay URL (including path) is listed in Merchant Interface.
- **Relay timeout**: Your relay page must respond in under 10 seconds. Slow database writes or API calls in the relay path will cause timeouts.
- **Missing `x_relay_always=TRUE`**: Without this, Authorize.net only calls your relay URL on approvals. Declines show an Authorize.net error page.

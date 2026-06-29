# DPM Error Handling

## Response Codes

The `x_response_code` field in the relay POST indicates the transaction outcome:

| Code | Meaning | Action |
|------|---------|--------|
| `1` | Approved | Fulfill order, show receipt |
| `2` | Declined | Show decline message, offer retry |
| `3` | Error | Log error, show generic message |
| `4` | Held for review | Hold order, await manual review or webhook |

## Common Decline Reason Codes

`x_response_reason_code` provides specifics. Most common:

| Code | Description | Customer-Facing Message |
|------|-------------|------------------------|
| 2 | Do not honor | "Your card was declined. Please try another card." |
| 3 | Invalid credit card | "Invalid card number. Please check and try again." |
| 4 | Invalid expiration date | "Invalid expiry date." |
| 6 | Invalid credit card number | "Invalid card number." |
| 11 | Duplicate transaction | "This transaction appears to be a duplicate." |
| 27 | AVS mismatch | "Billing address doesn't match. Please check your ZIP." |
| 44 | CVV mismatch | "Card security code (CVV) didn't match." |
| 65 | Card over limit | "Card over credit limit. Please try another card." |
| 78 | Invalid card | "Card not valid. Contact your bank." |

> Never expose raw reason codes or gateway messages directly to customers.

## Fingerprint Errors

If the fingerprint is invalid, Authorize.net rejects the transaction **before** calling your relay URL and shows its own error page. Common causes:

- Wrong key used (Transaction Key instead of Signature Key)
- Signature Key not hex-decoded before HMAC
- Timestamp outside 15-minute window
- Amount in form doesn't match fingerprint amount
- API Login ID mismatch

## Relay Response Not Received

If your relay URL isn't called:
1. Verify `x_relay_response=TRUE` and `x_relay_always=TRUE` are in the form.
2. Check that `x_relay_url` exactly matches a whitelisted URL in Merchant Interface.
3. Confirm your relay URL is publicly reachable (not localhost).
4. Check Merchant Interface → Event Log for relay POST attempts.

## Error Handling in Relay Page

```js
// Express relay handler with full error handling
app.post('/relay', express.urlencoded({ extended: false }), async (req, res) => {
  try {
    const responseCode = req.body.x_response_code;
    const reasonCode   = req.body.x_response_reason_code;
    const reasonText   = req.body.x_response_reason_text;
    const transId      = req.body.x_trans_id;

    // Always validate signature first
    if (!validateSignature(req.body, process.env.ANET_SIGNATURE_KEY)) {
      console.error('Invalid relay signature — possible spoofing attempt');
      return res.status(400).send('Bad request');
    }

    let redirectUrl;
    if (responseCode === '1') {
      await saveApprovedTransaction(transId, req.body);
      redirectUrl = `/receipt?txn=${transId}`;
    } else if (responseCode === '2') {
      redirectUrl = `/payment?declined=1&reason=${encodeURIComponent(reasonCode)}`;
    } else if (responseCode === '4') {
      await flagForReview(transId, req.body);
      redirectUrl = `/receipt?txn=${transId}&pending=1`;
    } else {
      console.error(`Gateway error: code=${responseCode} reason=${reasonText}`);
      redirectUrl = `/payment?error=1`;
    }

    return res.send(buildRelayRedirect(redirectUrl));
  } catch (err) {
    console.error('Relay handler exception:', err);
    // Still redirect — never let the relay hang
    return res.send(buildRelayRedirect('/payment?error=1'));
  }
});
```

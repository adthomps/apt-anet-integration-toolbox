# DPM Troubleshooting

## Fingerprint Issues

**"Invalid fingerprint" error from Authorize.net**
- Verify you're using the **Signature Key** (not Transaction Key) from Merchant Interface.
- The Signature Key is hex-encoded — you must `hex2bin()` or `Buffer.from(key, 'hex')` it before using as HMAC key.
- Check that `x_amount` in your form exactly matches the amount used to generate the fingerprint (same decimal precision).
- Verify the `x_fp_timestamp` is within 15 minutes of current UTC time.
- Confirm `x_login` matches your API Login ID exactly (case-sensitive).

**Timestamp drift**
```php
// Check your server's UTC time matches real time
echo gmdate('Y-m-d H:i:s') . " UTC\n";
echo "Unix: " . time() . "\n";
// Compare with https://www.unixtimestamp.com
```

## Relay Response Not Received

1. **Check Merchant Interface → Event Log** — look for your relay POST attempts and the HTTP response code your server returned.
2. **Verify `x_relay_response=TRUE`** is in the form.
3. **Verify `x_relay_always=TRUE`** is in the form (without it, only approvals trigger the relay).
4. **Verify relay URL is whitelisted** — Merchant Interface → Settings → Response/Receipt URLs. The path must match exactly.
5. **Confirm public reachability** — use `curl -X POST https://yourdomain.com/relay` from outside your network.
6. **Check firewall rules** — Authorize.net's IP ranges must be able to reach your server on port 80/443.

## SIM Error 14 (Invalid referrer, relay response, or receipt URL)

If SIM returns error code 14, Authorize.net rejected one of your callback URLs before completing the flow.

1. **Check exact callback URL values** in both places:
  - Submitted form fields (`x_relay_url`, `x_receipt_link_url`)
  - Merchant Interface → Settings → Response/Receipt URLs
2. **Match URL exactly** (scheme, host, path, trailing slash).
3. **Do not use parameterized callback URLs**.
4. **Check both relay and receipt URLs** — a valid relay URL alone is not enough if receipt URL is invalid.
5. **Check validator probe behavior** — callback URLs should not return `404` for GET/HEAD probes.
6. **Isolate quickly** — test with relay fields only, then add receipt URL back.

Toolbox sandbox examples:

- Relay: `https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/api/relay`
- Receipt POST: `https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/api/receipt-post`
- Receipt GET: `https://apt-anet-integration-toolbox-worker.apt-account.workers.dev/api/receipt-get`

## Relay Page Shows Authorize.net Error Page

This usually means the fingerprint was invalid (Authorize.net rejects before calling relay) or the relay URL wasn't whitelisted. See above.

## Customer Sees Blank Page After Payment

Your relay page returned an empty body or no redirect. Ensure:
```html
<html><head>
  <script>window.location='https://yourdomain.com/receipt';</script>
  <noscript><meta http-equiv="refresh" content="1;url=https://yourdomain.com/receipt"></noscript>
</head><body></body></html>
```

## Relay Times Out

Your relay page took more than 10 seconds to respond. Move all slow operations (DB writes, email sends, external API calls) to an async queue. The relay handler should only validate the signature, save minimal data, and redirect.

## Duplicate Transactions

If customers submit the form twice (double-click, page refresh), you may get duplicate transactions. Authorize.net has a built-in duplicate transaction check (same card, amount, and sequence within 2 minutes). To strengthen this:
- Use a unique invoice number per transaction (`x_invoice_num`).
- Disable the submit button after first click with JavaScript.
- Track submitted sequence numbers server-side and reject duplicates.

## AVS/CVV Declines

If legitimate transactions are declining due to AVS/CVV mismatches:
- Review AVS filter settings in Merchant Interface → Settings → Address Verification Service.
- Consider loosening ZIP-only matching rather than requiring full address.
- Ensure your form includes `x_address` and `x_zip` fields for AVS data.

## Testing Relay Locally

Use ngrok or similar to expose localhost to the internet:
```bash
ngrok http 3000
# Whitelist: https://abc123.ngrok.io/relay
# Set in form: x_relay_url=https://abc123.ngrok.io/relay
```

## Capture Raw Outbound Payload (SIM Relay Form)

Use the relay simulator page payload inspector to capture exactly what will be submitted to Authorize.net.

1. Open the relay simulator and set your target environment.
2. Review the Payload Inspector section:
  - Raw application/x-www-form-urlencoded body
  - JSON payload
3. Click **Refresh Payload** after changing any fields.
4. Use **Copy Raw Payload**, **Copy JSON**, or **Download Snapshot** for support analysis.
5. Enable **Prevent submit (debug mode)** to inspect payload without posting to Authorize.net.

# DPM Troubleshooter Prompts

Use these prompts to diagnose and fix common DPM issues.

---

## Invalid Fingerprint

```
My DPM form is returning response_reason_code 97 (duplicate) or response_reason_code 58 (access denied), or the transaction is being declined with "The fingerprint is invalid."

Help me debug my fingerprint.

My implementation:
[Paste your fingerprint function here]

The field values I'm using:
- API Login ID:    [e.g. 5KP3u95bQpv]
- Signature Key:   [first 8 chars: e.g. A1B2C3D4...]
- x_fp_sequence:   [e.g. 12345]
- x_fp_timestamp:  [e.g. 1616000000]
- x_amount:        [e.g. 19.95]

Check for these common mistakes:
1. Data string format — must be exactly: loginId + "^" + sequence + "^" + timestamp + "^" + amount + "^"
2. Key encoding — must be hex2bin(signatureKey), not the raw hex string
3. Algorithm — must be HMAC-SHA512 (not SHA-256, not MD5)
4. Amount format — must match exactly what's in x_amount (e.g. "19.95" not "19.950")
5. Timestamp drift — x_fp_timestamp must be within 15 minutes of gateway time (use UTC)
6. Field order — sequence comes before timestamp (not timestamp first)
```

---

## Relay Page Not Redirecting Customer

```
My DPM transaction is processing successfully (I can see it in the Authorize.net dashboard) but the customer is stuck on an Authorize.net page instead of being redirected to my site.

Diagnose this issue. Common causes:

1. x_relay_url is not publicly accessible
   - Is it pointing to localhost?
   - Is it behind a firewall that blocks Authorize.net's IPs?
   - Does ngrok / tunnel need to be running?

2. Relay handler is not responding within 10 seconds
   - Are you doing slow database calls or email sending before responding?

3. Relay response is an HTTP redirect (302) instead of HTML
   - Must be: <html><head><script>window.location='...';</script></head></html>

4. x_relay_response is not set to TRUE
   - Is the hidden field present in the form?

5. x_relay_url domain doesn't match x_relay_response
   - Some account configs require the relay URL to match a pre-registered domain

My relay handler code:
[Paste your relay handler here]

My form fields (relay-related):
[Paste x_relay_response, x_relay_always, x_relay_url values]
```

---

## Invalid Signature in Relay Handler

```
My relay handler is rejecting Authorize.net's POST with "Invalid signature" even though transactions show as approved in the dashboard.

Debug my x_SHA2_Hash validation.

My validation code:
[Paste your HMAC validation function here]

Check for:
1. Field list — must include exactly these 30 fields in this order:
   x_trans_id, x_test_request, x_response_code, x_auth_code,
   x_cvv2_resp_code, x_cavv_response, x_avs_code, x_method,
   x_account_number, x_amount, x_company, x_first_name,
   x_last_name, x_address, x_city, x_state, x_zip,
   x_country, x_phone, x_fax, x_email,
   x_ship_to_company, x_ship_to_first_name, x_ship_to_last_name,
   x_ship_to_address, x_ship_to_city, x_ship_to_state,
   x_ship_to_zip, x_ship_to_country, x_invoice_num

2. Data string — fields joined with "^", trailing "^" required:
   field1^field2^...^field30^

3. Missing fields — use empty string ("") for fields not in the POST body

4. Key encoding — must be hex2bin(signatureKey), not the hex string itself

5. Case sensitivity — compare with case-insensitive or normalize both sides to uppercase

6. Signature key source — are you using Signature Key from Account → Security Settings → General Security Settings? (Not API key, not transaction key)
```

---

## Transaction Approved But Order Not Fulfilled

```
Transactions show as approved in Authorize.net but my app isn't fulfilling orders. The relay handler seems to be called but nothing happens.

Help me trace the issue.

My relay handler:
[Paste code]

Debug checklist:
1. Is validateSignature returning false and silently swallowing the request? Add logging before and after.
2. Is the database insert failing silently? Wrap in try/catch and log the error.
3. Is the redirect going to the wrong URL? Log the computed redirectUrl before sending.
4. Is x_response_code === '1' the correct comparison? (It's a string "1", not the number 1)
5. Are there two relay handlers registered (e.g. duplicate route)? Check for conflicting routes.
6. Is the handler being hit at all? Add a simple request log at the top: console.log('relay hit', req.body.x_response_code)
```

---

## Fingerprint Timestamp Expiry

```
My DPM form was working but now I'm getting "The transaction fingerprint has expired."

This means x_fp_timestamp is too old (more than 15 minutes before the gateway received the form submission).

Diagnose and fix:

1. Clock skew — is my server clock wrong? Check:
   - PHP: echo time() — should match UTC epoch
   - Node: Math.floor(Date.now() / 1000)
   - Linux: date +%s

2. Cached form — is the form being cached by a CDN or browser with a stale timestamp?
   - Add Cache-Control: no-store to the form page response
   - Add a timestamp display so users can see when the form was generated

3. Long checkout flow — user spends > 15 minutes on the form before submitting
   - Fix: regenerate the fingerprint via AJAX before submit, or set a countdown timer and warn the user

4. Server generating timestamp in wrong timezone
   - Always use UTC: PHP gmdate(), Node Date.now(), Python datetime.utcnow()

Show me how to implement option 3 (AJAX refresh before submit) in [JavaScript / jQuery].
```

# DPM Security Guide

## Fingerprint Security

The HMAC-SHA512 fingerprint ties the form to a specific amount, login, and timestamp. It prevents:
- **Amount tampering** — customer can't change `x_amount` after the form loads.
- **Replay attacks** — the 15-minute timestamp window limits reuse.
- **Forged requests** — only your server knows the Signature Key.

### Key Rules

- **Never expose your Signature Key** in client-side JavaScript or HTML source.
- **Regenerate the fingerprint** on every page load — never cache it.
- **Use a unique sequence number** per transaction to prevent duplicate submission.
- **Validate the timestamp** is recent before rendering the form; don't generate fingerprints for stale sessions.

## Relay Response Validation

Always verify the `x_SHA2_Hash` field before trusting any relay response data:

```python
import hmac, hashlib, binascii

def validate_relay_response(post_data: dict, sig_key_hex: str) -> bool:
    fields = [
        'x_trans_id','x_test_request','x_response_code','x_auth_code',
        'x_cvv2_resp_code','x_cavv_response','x_avs_code','x_method',
        'x_account_number','x_amount','x_company','x_first_name',
        'x_last_name','x_address','x_city','x_state','x_zip',
        'x_country','x_phone','x_fax','x_email',
        'x_ship_to_company','x_ship_to_first_name','x_ship_to_last_name',
        'x_ship_to_address','x_ship_to_city','x_ship_to_state',
        'x_ship_to_zip','x_ship_to_country','x_invoice_num'
    ]
    sig_data  = '^'.join(post_data.get(f, '') for f in fields) + '^'
    key       = binascii.unhexlify(sig_key_hex)
    expected  = hmac.new(key, sig_data.encode(), hashlib.sha512).hexdigest().upper()
    received  = post_data.get('x_SHA2_Hash', '').upper()
    return hmac.compare_digest(expected, received)
```

> Use `hmac.compare_digest` (or equivalent) to prevent timing attacks.

## HTTPS Requirements

- **Form page must be served over HTTPS** — browsers may warn or block form submission to Authorize.net if the page is HTTP.
- **Relay URL must be HTTPS** — Authorize.net rejects HTTP relay URLs in production.
- Use a valid certificate from a trusted CA (not self-signed).

## Card Data Handling

- **Never log `x_card_num`** on your server — the POST goes directly from the browser to Authorize.net, but be careful with access logs.
- **Never store card numbers** in sessions, cookies, or databases.
- Add `autocomplete="cc-number"` to card fields but consider using `autocomplete="off"` for CVV.

## AVS and CVV Filters

Configure filters in **Merchant Interface → Settings → Address Verification Service** to automatically decline transactions with AVS/CVV mismatches:

- Require `x_address` and `x_zip` for AVS checking.
- Require `x_card_code` for CVV verification.
- Set appropriate filter actions (Decline, Hold) for mismatch conditions.

## PCI DSS Scope

DPM falls under **SAQ A-EP** because:
- Your server generates the HTML page containing card input fields.
- Card data is transmitted from the customer's browser to Authorize.net (not your server).
- Your server receives only the tokenized/masked response, not raw card data.

SAQ A-EP requires controls including: network security, vulnerability scanning, penetration testing, and access control. Consult a Qualified Security Assessor (QSA) for your specific environment.

## Relay URL Security

- **Whitelist relay URLs in Merchant Interface** — only whitelisted URLs will receive relay responses.
- **Do not accept relay responses without validating the signature** — anyone could POST to your relay URL.
- **Rate-limit your relay endpoint** to prevent abuse.

# DPM Project Assistant

Use these prompts to get AI help implementing DPM from scratch.

---

## Initial Implementation

```
I need to add Authorize.net DPM (Direct Post Method) to my [PHP/Node.js/Python] web app.

My setup:
- Language/framework: [e.g. PHP 8.2 / Laravel 10]
- Hosting: [e.g. shared hosting / VPS / AWS]
- My relay handler will run at: https://mydomain.com/relay
- Amount is determined at: [checkout summary page / server-side cart]

Generate:
1. A PHP function to build the HMAC-SHA512 fingerprint
2. A form template with all required hidden fields
3. The relay handler that validates x_SHA2_Hash and redirects the customer
4. The receipt page that reads the query string params
```

---

## Fingerprint Generation

```
Write a [PHP / Node.js / Python / C# / Ruby] function that generates the Authorize.net DPM fingerprint.

Requirements:
- Input: API Login ID, Signature Key (hex), sequence, Unix timestamp, amount
- Algorithm: HMAC-SHA512 using hex2bin(signatureKey) as the key
- Data string: apiLoginId + "^" + sequence + "^" + timestamp + "^" + amount + "^"
- Output: lowercase hex digest

Also include a test assertion using known values:
  loginId    = "5KP3u95bQpv"
  sigKeyHex  = "11111111..." (64 hex chars)
  sequence   = 12345
  timestamp  = 1616000000
  amount     = "19.95"
```

---

## Relay Handler

```
Write a [PHP / Node.js Express / Python Django / Go] relay handler for Authorize.net DPM.

Requirements:
- Route: POST /relay
- Validate x_SHA2_Hash using HMAC-SHA512 over the 30-field concatenation
- Log the transaction (include trans_id, response_code, auth_code, masked card, amount)
- Return HTML that redirects the customer:
    - response_code=1 → /receipt?txn={x_trans_id}
    - response_code=4 → /receipt?txn={x_trans_id}&pending=1
    - response_code=2 or 3 → /checkout?error={reason_code}
- Respond within 10 seconds or Authorize.net will show an error page
- Never log raw card numbers (x_card_num, x_bank_acct_num)
```

---

## Review My Implementation

```
Review this DPM implementation for correctness and security issues.

[Paste your form template and relay handler here]

Check for:
1. Fingerprint field order and format — is the data string exactly "login^seq^ts^amount^"?
2. Signature validation — is HMAC-SHA512 with hex2bin(signatureKey) used? Is hash_equals used (timing-safe)?
3. Relay response — is it HTML with a JS redirect (not HTTP 302)?
4. Response timeout risk — does the handler respond in under 10 seconds?
5. PAN logging — are card numbers excluded from logs?
6. Duplicate transaction risk — is a fresh sequence + timestamp generated per form load?
```

---

## Add eCheck Support

```
I have a working DPM credit card form. Add eCheck (ACH) support.

Current form action: https://test.authorize.net/gateway/transact.dll

Add:
1. A radio toggle between "Credit Card" and "Bank Account"
2. The bank account fields: x_bank_aba_code, x_bank_acct_num, x_bank_acct_type, x_bank_acct_name, x_bank_name, x_echeck_type
3. Set x_method to "ECHECK" or "CC" based on the toggle
4. JavaScript to show/hide the correct section
5. Notes on eCheck-specific response codes (reason_code 45 for NSF, 55 for invalid routing)
```

---

## Migration Planning

```
I'm currently using Authorize.net DPM and need to migrate to Accept.js (hosted fields).

My current setup:
- DPM form posts to transact.dll
- Relay handler at /relay validates x_SHA2_Hash and redirects
- ~[N] transactions per month
- Card data currently flows through: browser → Authorize.net (never my server)

Generate a migration plan that:
1. Maps DPM fields to Accept.js equivalents
2. Identifies what I can keep (server-side amount/order logic)
3. Shows the Accept.js form structure that replaces the DPM form
4. Explains the tokenization flow (opaqueData replaces card fields)
5. Lists what I can remove (fingerprint generation, relay handler)
6. Includes a side-by-side comparison of the two flows
```

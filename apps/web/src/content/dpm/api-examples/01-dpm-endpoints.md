# DPM Endpoints & Field Reference

## Endpoints

| Environment | URL |
|-------------|-----|
| Sandbox | `https://test.authorize.net/gateway/transact.dll` |
| Production | `https://secure2.authorize.net/gateway/transact.dll` |

> Always use HTTP POST. The form action points to Authorize.net directly.

## Required Fields

| Field | Description | Example |
|-------|-------------|---------|
| `x_login` | API Login ID | `"5KP3u95bQpv"` |
| `x_fp_hash` | HMAC-SHA512 fingerprint (hex) | `"a9b3c..."` |
| `x_fp_sequence` | Unique sequence number | `"1234"` |
| `x_fp_timestamp` | Unix UTC timestamp (within 15 min) | `"1704067200"` |
| `x_version` | API version | `"3.1"` |
| `x_amount` | Transaction amount | `"49.95"` |
| `x_relay_response` | Always `"TRUE"` for DPM | `"TRUE"` |
| `x_relay_always` | Send relay on declines/errors too | `"TRUE"` |
| `x_relay_url` | Your relay handler URL (must be whitelisted) | `"https://yourdomain.com/relay"` |

## Card Data Fields (Customer-Filled)

| Field | Description | Example |
|-------|-------------|---------|
| `x_card_num` | Card number (no spaces) | `"4111111111111111"` |
| `x_exp_date` | Expiry MMYY or MM/YY | `"1230"` |
| `x_card_code` | CVV/CVC (3-4 digits) | `"900"` |

## Optional Transaction Fields

| Field | Description |
|-------|-------------|
| `x_method` | `"CC"` (default) or `"ECHECK"` |
| `x_type` | `"AUTH_CAPTURE"` (default), `"AUTH_ONLY"`, `"CREDIT"`, `"PRIOR_AUTH_CAPTURE"`, `"VOID"` |
| `x_invoice_num` | Your invoice number (max 20 chars) |
| `x_description` | Transaction description (max 255 chars) |
| `x_po_num` | Purchase order number |
| `x_tax` | Tax amount (format: `"name<|>description<|>amount"`) |
| `x_freight` | Freight amount (same format as x_tax) |
| `x_duty` | Duty amount (same format) |
| `x_test_request` | `"TRUE"` to test without charging |

## Billing Fields

| Field | Description |
|-------|-------------|
| `x_first_name` | Cardholder first name (max 50 chars) |
| `x_last_name` | Cardholder last name (max 50 chars) |
| `x_company` | Company name (max 50 chars) |
| `x_address` | Street address (max 60 chars) |
| `x_city` | City (max 40 chars) |
| `x_state` | State/province 2-letter code |
| `x_zip` | ZIP/postal code (max 20 chars) |
| `x_country` | Country 2-letter code |
| `x_phone` | Phone number (max 25 chars) |
| `x_fax` | Fax number (max 25 chars) |
| `x_email` | Customer email (max 255 chars) |
| `x_email_customer` | `"TRUE"` to email receipt to customer |

## Shipping Fields

| Field | Description |
|-------|-------------|
| `x_ship_to_first_name` | Ship-to first name |
| `x_ship_to_last_name` | Ship-to last name |
| `x_ship_to_company` | Ship-to company |
| `x_ship_to_address` | Ship-to street address |
| `x_ship_to_city` | Ship-to city |
| `x_ship_to_state` | Ship-to state |
| `x_ship_to_zip` | Ship-to ZIP |
| `x_ship_to_country` | Ship-to country |

## eCheck Fields

| Field | Description |
|-------|-------------|
| `x_bank_aba_code` | 9-digit routing number |
| `x_bank_acct_num` | Bank account number |
| `x_bank_acct_type` | `"CHECKING"` or `"SAVINGS"` |
| `x_bank_acct_name` | Name on bank account |
| `x_bank_name` | Name of bank |
| `x_echeck_type` | `"WEB"`, `"TEL"`, `"PPD"`, `"CCD"` |

## Relay Response Fields

Authorize.net POSTs these to your `x_relay_url`:

| Field | Description |
|-------|-------------|
| `x_response_code` | `1`=Approved, `2`=Declined, `3`=Error, `4`=Held |
| `x_response_reason_code` | Numeric reason code |
| `x_response_reason_text` | Human-readable result |
| `x_auth_code` | 6-char authorization code |
| `x_trans_id` | Gateway transaction ID |
| `x_avs_code` | AVS result code |
| `x_cvv2_resp_code` | CVV result code |
| `x_SHA2_Hash` | HMAC-SHA512 response signature |
| `x_account_number` | Masked card (e.g., `XXXX1111`) |
| `x_card_type` | Visa, Mastercard, etc. |
| `x_invoice_num` | Echoed invoice number |
| `x_amount` | Transaction amount |

## AVS Response Codes

| Code | Meaning |
|------|---------|
| `Y` | Street and 5-digit ZIP match |
| `X` | Street and 9-digit ZIP match |
| `A` | Street matches, ZIP does not |
| `Z` | 5-digit ZIP matches, street does not |
| `N` | No match on street or ZIP |
| `U` | Address info unavailable |
| `G` | Non-U.S. card issuing bank |
| `E` | AVS error |

## CVV Response Codes

| Code | Meaning |
|------|---------|
| `M` | Match |
| `N` | No match |
| `P` | Not processed |
| `S` | Should have been present |
| `U` | Issuer unable to process |

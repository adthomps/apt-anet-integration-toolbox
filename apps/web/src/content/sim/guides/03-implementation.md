
# SIM — Implementation Details

This guide covers the technical details of implementing SIM, including fingerprint generation, required fields, and what is and isn't supported by this legacy method.

## Fingerprint Generation (Required)

SIM uses an HMAC fingerprint to authenticate requests.

### Inputs
- API Login ID
- Transaction Key (or Signature Key)
- Sequence
- Timestamp (UTC seconds)
- Amount
- Optional currency code

### Formula
HMAC_SHA512(
key = transactionKey,
data = apiLoginID ^ sequence ^ timestamp ^ amount
)


## Transaction Types
- AUTH_CAPTURE
- AUTH_ONLY
- CREDIT
- VOID

## Hosted Fields
Common fields:
- x_login
- x_amount
- x_invoice_num
- x_fp_hash
- x_fp_sequence
- x_fp_timestamp

## What SIM Does NOT Support
- Tokenization
- JSON APIs
- Client-side validation hooks

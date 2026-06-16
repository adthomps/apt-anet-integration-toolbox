# API Example – SIM: Generate Fingerprint (HMAC-SHA512)

SIM requires a **server-generated fingerprint** to prevent tampering with key transaction fields (like amount).
Modern implementations should use **SHA-512** (often via a **Signature Key**) rather than older MD5-based approaches.

> **Non-negotiable:** Generate the fingerprint **server-side only**.  
> Never expose your Transaction Key / Signature Key to the browser.

## When to use
- Every SIM checkout launch (required)
- Troubleshooting `x_fp_hash` mismatch or “invalid fingerprint” failures

## Common mistakes
- Using MD5 instead of SHA-512
- Incorrect concatenation order or missing separators
- Amount formatting differences (e.g., `49.9` vs `49.90`)
- Clock drift (timestamp far from current UTC time)
- Reusing the same sequence/timestamp across multiple checkouts

## What this does
Defines the canonical **payload to sign** and how it maps to SIM fields.

## Tips
- Use **UTC epoch seconds** for timestamp.
- Use a **unique sequence** per checkout attempt.
- Normalize `amount` formatting consistently (e.g., always `2` decimals).
- Store the `sequence/timestamp` you issued for an order and reject unexpected replays.

## Data to sign (canonical format)

The legacy SIM fingerprint data is typically:

```text
apiLoginID ^ sequence ^ timestamp ^ amount
```

Where:
- `apiLoginID` = your API Login ID
- `sequence` = unique value per transaction attempt
- `timestamp` = epoch seconds (UTC)
- `amount` = transaction amount (string, normalized)

## Output fields used in the SIM form
- `x_fp_sequence` = sequence
- `x_fp_timestamp` = timestamp
- `x_fp_hash` = HMAC-SHA512 signature of the payload

## Pseudocode (language-agnostic)

```text
sequence  = generateUniqueSequence()
timestamp = currentUtcEpochSeconds()
amount    = formatAmount(amount)   // e.g., "49.99"

data = apiLoginID + "^" + sequence + "^" + timestamp + "^" + amount

x_fp_hash = HMAC_SHA512(signatureKeyOrTransactionKey, data)
```

## Response (example)
A hex string fingerprint used in the HTML form, e.g.:

```text
x_fp_hash = "A1B2C3...FF"
```

> Implementation details differ by language. This example focuses on the **correct inputs and ordering**.

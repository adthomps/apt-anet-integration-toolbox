# ANET API Troubleshooting

Most ANET API issues come from credentials, environment mismatch, malformed payloads, or missing transaction fields.

## Checks

- Confirm sandbox credentials are used against sandbox endpoints.
- Confirm production credentials are used only against production endpoints.
- Redact `transactionKey`, OAuth tokens, and opaque token values in debug output.
- Check `messages.resultCode` and gateway message codes before assuming transport failure.
- Verify payment tokens are passed inside `payment.opaqueData`, not as raw card data.

## Common Mistakes

- Treating Accept.js tokenization as a completed payment.
- Mixing XML field names and JSON object structure.
- Documenting Solution ID as if it were authentication.
- Logging raw `merchantAuthentication` or opaque token values.


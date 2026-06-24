# SOAP API Troubleshooting

## Checks

- Confirm profile IDs belong to the selected sandbox or production account.
- Confirm hosted profile edits are followed by a fresh profile lookup.
- Keep profile IDs separate from payment token values.
- Redact merchant authentication and customer-specific identifiers in shared debug exports.

## Common Mistakes

- Assuming Accept Customer returns complete updated profile data.
- Using sandbox profile IDs in production.
- Treating ARB subscription creation as a client-side flow.


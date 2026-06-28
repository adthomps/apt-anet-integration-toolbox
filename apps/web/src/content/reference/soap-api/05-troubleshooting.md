# SOAP API Troubleshooting

Diagnostic checklist for SOAP API failures: credential handling for CIM and ARB calls, duplicate profile errors (E00039), profile ID scoping, and common mistakes with subscription and reporting flows.


## Checks

- Confirm profile IDs belong to the selected sandbox or production account.
- Confirm hosted profile edits are followed by a fresh profile lookup.
- Keep profile IDs separate from payment token values.
- Redact merchant authentication and customer-specific identifiers in shared debug exports.

## Common Mistakes

- Assuming Accept Customer returns complete updated profile data.
- Using sandbox profile IDs in production.
- Treating ARB subscription creation as a client-side flow.


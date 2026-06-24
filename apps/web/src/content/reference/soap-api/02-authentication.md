# SOAP API Authentication

SOAP-era operations are still server-side operations. Credentials must never be embedded in browser code.

## Credential Options

- API Login ID plus Transaction Key for merchant-owned server integrations.
- OAuth for authorized platform or partner flows where supported.

## Secret Handling

Use Worker secrets or an equivalent server secret store. Return only redacted request summaries to debug panels.


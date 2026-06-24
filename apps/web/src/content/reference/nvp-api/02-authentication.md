# Name Value Pair API Authentication

NVP integrations use merchant credentials and request fingerprinting patterns depending on the method.

## Credential Handling

- Keep API Login ID, Transaction Key, Signature Key, and other secrets server-side.
- Generate hashes or fingerprints on the server.
- Do not expose production credentials in forms, JavaScript, logs, or reference examples.

## OAuth Option

OAuth is a separate authentication option for supported partner/platform scenarios. It does not replace method-specific legacy request requirements unless the active API flow supports it.


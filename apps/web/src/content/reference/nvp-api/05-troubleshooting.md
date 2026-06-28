# Name Value Pair API Troubleshooting

Diagnostic checklist for NVP API authentication and integration failures: credential scoping, HMAC-MD5 fingerprint issues, field encoding, and common mistakes with AIM, SIM, and DPM implementations.


## Checks

- Confirm timestamps, sequences, and hashes are generated server-side.
- Confirm relay, receipt, and silent-post URLs are reachable.
- Keep legacy fields tied to the correct gateway environment.
- Verify that solution attribution values are documented as payment metadata, not credentials.

## Common Mistakes

- Exposing hash material or transaction keys in browser code.
- Reusing stale fingerprint values.
- Treating relay response handling as a webhook replacement.


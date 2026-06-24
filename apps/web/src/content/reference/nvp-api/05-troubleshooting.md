# Name Value Pair API Troubleshooting

## Checks

- Confirm timestamps, sequences, and hashes are generated server-side.
- Confirm relay, receipt, and silent-post URLs are reachable.
- Keep legacy fields tied to the correct gateway environment.
- Verify that solution attribution values are documented as payment metadata, not credentials.

## Common Mistakes

- Exposing hash material or transaction keys in browser code.
- Reusing stale fingerprint values.
- Treating relay response handling as a webhook replacement.


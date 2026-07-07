# Worker Endpoint Troubleshooting

## Route Not Found

- Confirm URL includes `/api/` path prefix where required.
- Confirm HTTP method matches route contract (for example, POST-only callbacks).
- Confirm the deployed worker is the latest version.

## Callback Fails With 500

- Check D1 migrations are applied in target environment.
- Validate KV/D1 bindings in `wrangler.toml`.
- Verify callback includes usable correlation keys (`referenceId` or transaction id).

## CORS Failures

- Confirm request origin is listed in `CORS_ORIGINS`.
- Check exact origin string (scheme and hostname must match).

## OAuth Callback Issues

- Ensure redirect URI matches configured callback URL exactly.
- Handle provider-side `error` and `error_description` values.
- Exchange/store OAuth tokens server-side only; never in browser local storage.

## Logging Guidance

- Log route, correlation id/reference id, and high-level failure reason.
- Redact tokens, keys, and payment opaque values.
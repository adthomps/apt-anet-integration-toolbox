# Worker Contract Patterns

Use these contract rules when integrating with toolbox worker endpoints.

## Success Envelope

```json
{ "success": true, "data": {} }
```

## Error Envelope

```json
{ "success": false, "error": { "code": "INVALID_INPUT", "message": "Safe message" } }
```

## Callback Expectations

- `accept-webhook` and `silent-post` are POST-only callback ingestion routes.
- `receipt-get` expects query string payloads.
- `receipt-post` and `relay` expect form POST payloads.
- `oauth-callback` is GET-only for diagnostic display.

## Security Rules

- Keep Transaction Keys and OAuth tokens server-side.
- Do not log secrets or opaque payment data values.
- Keep callback diagnostics non-sensitive and correlation-friendly.
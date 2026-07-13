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
- SIM/DPM receipt and relay form-return payloads are handled by standalone callback Workers.
- `oauth-callback` is GET-only for diagnostic display.
- `webhooks/authorize-net` (Authorize.net Webhooks event notification service — a
  separate, unrelated feature from `accept-webhook`/`silent-post`) always returns
  HTTP 200 regardless of signature-verification outcome, per Authorize.net's
  retry contract; the verification result is recorded, not surfaced as an error
  status, so misconfigured keys don't trigger delivery retries.

## Security Rules

- Keep Transaction Keys and OAuth tokens server-side.
- Do not log secrets or opaque payment data values.
- Keep callback diagnostics non-sensitive and correlation-friendly.
- Webhook signature keys (`ANET_SIGNATURE_KEY_CAS` / `ANET_SIGNATURE_KEY_PROD`,
  or legacy `WEBHOOK_SIGNATURE_KEY`) must stay server-side Worker secrets, never
  exposed to the browser.

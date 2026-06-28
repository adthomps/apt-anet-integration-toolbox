# REST API Troubleshooting

Diagnostic checklist for REST API and webhook integration failures: OAuth token refresh, endpoint routing, webhook signature verification, and common mistakes with merchant boarding and closure flows.


## Checks

- Confirm OAuth scopes or partner permissions match the operation.
- Confirm webhook URLs are public, stable, and HTTPS.
- Verify webhook signatures or shared secret validation before processing events.
- Keep lifecycle operations auditable.

## Common Mistakes

- Treating REST operational APIs as payment method demos.
- Managing webhooks from browser code.
- Logging OAuth tokens or partner credentials.


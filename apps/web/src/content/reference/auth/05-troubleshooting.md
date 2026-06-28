# Authentication Troubleshooting

Diagnostic checklist for authentication failures: verifying credentials are in Worker runtime secrets, confirming correct environment suffix per request, and avoiding common mistakes like exposing Transaction Keys in debug output.


## Checks

- Confirm credentials are set in Worker runtime variables and secrets, not only build variables.
- Confirm sandbox requests use sandbox credential suffixes.
- Confirm production requests use production credential suffixes.
- Confirm OAuth tokens are stored and refreshed server-side.
- Confirm Solution ID is not being used as a credential.

## Common Mistakes

- Returning demo credentials when secrets are missing.
- Mixing Pages environment variables with Worker runtime secrets.
- Exposing Transaction Key or OAuth token values in debug output.


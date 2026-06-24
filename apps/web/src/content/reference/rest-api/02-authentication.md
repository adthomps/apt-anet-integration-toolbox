# REST API Authentication

REST-oriented platform operations commonly require server-side credentials or OAuth authorization depending on the API and partner context.

## OAuth

OAuth belongs here as an authentication option for authorized platform or partner flows. OAuth tokens are secrets and must be stored server-side.

## Operational Boundaries

Do not expose partner credentials, merchant access tokens, or webhook-management credentials in client code.


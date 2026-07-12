# OAuth 2.0 Authorization Flow

```mermaid
sequenceDiagram
    autonumber
    participant Merchant
    participant Partner as Partner App
    participant Anet as Authorize.net OAuth
    participant Backend as Partner Backend

    Partner->>Anet: Redirect to /oauth/v1/authorize (client_id, redirect_uri, response_type=code)
    Anet->>Merchant: Prompt login + consent
    Merchant-->>Anet: Approve access
    Anet-->>Partner: Redirect to callback with authorization code + state
    Partner->>Backend: Forward code (never handled in browser JS)
    Backend->>Anet: POST /oauth/v1/token (grant_type=authorization_code, code, client_secret)
    Anet-->>Backend: access_token, refresh_token, expires_in
    Backend->>Backend: Store tokens server-side only
    Backend->>Anet: Authorized API calls using access_token
    Backend->>Anet: POST /oauth/v1/revoke (on disconnect)
```

## Key Points

- The authorization code is only ever exchanged for a token from the server — never from browser JavaScript.
- Validate the `state` parameter on the callback to prevent CSRF.
- Tokens are short-lived server-side secrets; store and refresh them server-side, and never forward them to the browser.
- `/oauth/v1/revoke` should be called when a merchant disconnects a partner integration.

## When To Use

- ISV or platform apps that need to act on behalf of a merchant account.
- Partner-managed account linking or onboarding flows.
- Any scenario where a merchant explicitly authorizes a third-party app rather than sharing API credentials directly.

# OAuth Token Exchange

Server-side exchange of the authorization code your callback endpoint received for an access token. This call must happen on your backend — the `client_secret` must never reach browser code.

> Field names below follow Authorize.net's standard OAuth 2.0 authorization code grant shape. Confirm the exact request/response schema against the current Authorize.net OAuth API reference before production use — this toolbox treats OAuth as sandbox/reference material.

## Endpoint

`POST /oauth/v1/token`

## Minimal Request

Sandbox:
```json
{
  "grant_type": "authorization_code",
  "code": "AUTH_CODE_FROM_CALLBACK",
  "client_id": "YOUR_CLIENT_ID",
  "client_secret": "YOUR_CLIENT_SECRET",
  "redirect_uri": "https://yourapp.com/oauth-callback"
}
```

## Response

```json
{
  "access_token": "ACCESS_TOKEN_VALUE",
  "refresh_token": "REFRESH_TOKEN_VALUE",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

## When To Use

- Immediately after your callback endpoint receives `code` and a matching `state`.
- Before making any authorized API call on behalf of the merchant.

## Common Mistakes

- Performing the token exchange from client-side JavaScript, exposing `client_secret`.
- Skipping `state` validation, allowing CSRF against the callback.
- Logging `access_token` or `refresh_token` values in application logs or debug output.
- Not implementing token refresh before `expires_in` elapses.

## See Also
- [Authorize.net Developer Center](https://developer.authorize.net/)
- [Authorize.net API Reference](https://developer.authorize.net/api/reference/index.html)

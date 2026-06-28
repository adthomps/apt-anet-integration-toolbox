# Authentication Examples

Concrete naming conventions for Worker secrets across sandbox, production, and VAP environments, plus a reference redacted debug shape showing how to safely return authentication context without leaking credentials.


## Server Secret Names

```text
AUTHORIZE_NET_API_LOGIN_ID_CAS
AUTHORIZE_NET_TRANSACTION_KEY_CAS
AUTHORIZE_NET_CLIENT_KEY_CAS
AUTHORIZE_NET_API_LOGIN_ID_PROD
AUTHORIZE_NET_TRANSACTION_KEY_PROD
AUTHORIZE_NET_CLIENT_KEY_PROD
```

## Redacted Debug Shape

```json
{
  "merchantAuthentication": {
    "name": "[REDACTED]",
    "transactionKey": "[REDACTED]"
  },
  "oauth": {
    "accessToken": "[REDACTED]"
  }
}
```


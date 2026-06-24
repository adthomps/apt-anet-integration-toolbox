# ANET API Authentication

ANET XML/JSON requests are authenticated on the server. Do not expose merchant credentials in browser code, public configuration, demos, or generated examples.

## API Login ID And Transaction Key

Most merchant-owned server integrations use:

- `merchantAuthentication.name`
- `merchantAuthentication.transactionKey`

These values belong in Worker secrets or equivalent server-side secret storage.

## OAuth Option

OAuth can be used where the integration is authorized to act on behalf of a merchant account, such as partner or platform scenarios. OAuth tokens are server-only credentials and should be stored and rotated like other secrets.

## What Is Not Authentication

Solution ID is not an authentication option. It is transaction attribution metadata used to associate payment activity with a solution name or solution identifier.


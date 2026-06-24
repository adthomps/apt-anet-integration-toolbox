# Authentication Options

## API Login ID Plus Transaction Key

Use this for most merchant-owned server integrations. Store both values as Worker secrets or equivalent server-side secrets.

## Signature Key And Fingerprints

Use method-specific server-generated signing values for legacy SIM/DPM style flows where required.

## OAuth

Use OAuth when the integration is authorized to act on behalf of a merchant or platform account. OAuth tokens are server-side secrets.

## Public Client Keys

Accept.js and AcceptUI use public client keys for browser tokenization. Public client keys are not a replacement for server-side transaction credentials.


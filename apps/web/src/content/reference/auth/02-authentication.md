# Authentication & Credentials

Authorize.net integrations use different credential types depending on the API family, who owns the integration, and whether payment data is collected in the browser or on the server. This guide covers all four types and the boundary rules that govern each.

## API Login ID Plus Transaction Key

Use this for most merchant-owned server integrations. Store both values as Worker secrets or equivalent server-side secrets. Never expose either value in browser code, client-side responses, or debug output.

## Signature Key and Fingerprints

Use method-specific server-generated signing values for legacy SIM/DPM style flows where required. The Signature Key is used to generate HMAC-MD5 fingerprints — it must stay server-side and is not the same as the Transaction Key.

## OAuth

Use OAuth when the integration is authorized to act on behalf of a merchant or platform account. OAuth access tokens are short-lived server-side secrets. Store and refresh them server-side; never pass them to the browser.

## Public Client Keys

Accept.js and AcceptUI use public client keys for browser-side tokenization only. A Public Client Key is not a substitute for server-side transaction credentials and does not authorize API calls on its own.

## Important Boundary

**Solution ID is not authentication.** It belongs with payment action attribution, not with credential management. Do not store it alongside Transaction Keys or OAuth tokens.

# AI Prompt Add-on – Accept Hosted Project Jumpstart

Practical checklist for scaffolding a repository and integrating Accept Hosted with Authorize.net.

## You must:
- Add a server endpoint that calls `getHostedPaymentPageRequest`.
- Add a client page that posts the returned token to the hosted URL (support both redirect and iframe variants).
- Implement environment gating:
  - Default SANDBOX_URL to test.authorize.net
  - Require explicit enable flag for production calls
- Add a verification step documenting how to confirm success in the Merchant Interface.
- Enforce logging rules: never log PAN/CVV; log only transactionId/responseCode.

## Hard rules:
- Never expose API credentials or sensitive data in client-side code or public repos.
- Do not invent endpoints, settings, or API fields; use only official Authorize.net API requests and hosted settings.
- Always separate sandbox and production config/URLs and require explicit production enablement.

## Tips
- Always request a new token for each hosted session (tokens are single-use).
- Log both the request and response for easier troubleshooting (never log PAN/CVV).
- Handle error responses gracefully and surface clear messages to users.
- Scaffold both sandbox and production config from the start.
- Regularly review the [Accept Hosted integration guide](../guides/overview.md) for updates.

## Common mistakes
- Omitting environment gating or allowing production calls without explicit enablement.
- Logging sensitive data (PAN/CVV) instead of only transactionId/responseCode.
- Not handling error responses or surfacing clear messages to users.
- Posting tokens to the wrong hosted URL for the intended flow (redirect vs iframe).
- Failing to document or verify success in the Merchant Interface.

## See also
- [Accept Hosted API example](../../acceptcustomer/api-examples/getHostedProfilePageRequest.json.md)
- [Troubleshooting prompt](../../acceptcustomer/ai-prompts/accept-customer-troubleshooter.md)
- [Accept Hosted integration guide](../guides/overview.md)

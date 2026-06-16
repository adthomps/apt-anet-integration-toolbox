# AI Prompt Add-on – Accept Customer Project Jumpstart

Practical checklist for scaffolding a repository and integrating Accept Customer with Authorize.net Customer Profiles API.

## You must:
- Add a server endpoint to create and retrieve `customerProfileId` (map to your user identity).
- Add a server endpoint that calls `getHostedProfilePageRequest` and returns the hosted token.
- On the client, POST the returned token to the appropriate hosted URL for the action (`manage`, `addPayment`, `editPayment`, `editShipping`).
- For edit flows, include conditional hidden fields when posting (e.g., `paymentProfileId`, `shippingAddressId`).
- Include an `iFrameCommunicator.html` page and implement wiring for resize/saved/cancel messages and `postMessage` handling.
- After save, when the hosted UI returns a saved event, fetch profiles via the Customer Profiles API and persist relevant IDs.
- Add production gating, secrets management, and environment-specific config by default.

## Hard rules:
- Do not invent endpoints, settings, or API fields; use only official Authorize.net API requests and hosted settings.
- Never expose API credentials or sensitive data in client-side code or public repos.

## Tips
- Use environment variables for all secrets and environment-specific configuration.
- Scaffold both sandbox and production config from the start.
- Log all API requests and responses for troubleshooting, but never log sensitive data.
- Test all flows in the Authorize.net sandbox before deploying to production.
- Regularly update dependencies and review Authorize.net API docs for changes.

## Common mistakes
- Omitting required hidden fields for edit flows (e.g., missing `paymentProfileId` or `shippingAddressId`).
- Not handling or relaying hosted UI events (resize, saved, cancel) from the iframe communicator.
- Posting tokens to the wrong hosted URL for the intended action.
- Failing to separate sandbox and production configuration.
- Exposing secrets or credentials in the repository.

## See also
- [Accept Customer integration guide](../guides/overview.md)
- [API example: getHostedProfilePageRequest](../api-examples/getHostedProfilePageRequest.json.md)
- [iFrameCommunicator.html reference](../../../public/iFrameCommunicator.html)
- [Troubleshooting prompt](accept-customer-troubleshooter.md)

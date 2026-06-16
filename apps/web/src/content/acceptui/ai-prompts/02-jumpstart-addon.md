# AI Prompt Add-on – AcceptUI Project Jumpstart

Practical checklist for scaffolding a repository and integrating AcceptUI with Authorize.net.

## You must:
- Add a client `/checkout` page that renders the AcceptUI button and responseHandler.
- Add a server `/api/charge` endpoint that receives `dataDescriptor` and `dataValue` and calls `createTransactionRequest`.
- Implement config for sandbox/production switching that controls AcceptUI.js URL and API endpoint base.
- Log only createTransactionResponse IDs and result codes; never log `opaqueData.value` or sensitive data.
- Add guardrails:
	- Validate amount and order server-side
	- Reject missing descriptor/value
	- Reject stale timestamps (>10 minutes)

## Hard rules:
- Never expose API credentials or sensitive data in client-side code or public repos.
- Do not invent endpoints, settings, or API fields; use only official Authorize.net API requests and settings.
- Always separate sandbox and production config/URLs and require explicit production enablement.

## Tips
- Always use HTTPS for all AcceptUI integrations, including local development.
- Scaffold both sandbox and production config from the start.
- Log only non-sensitive data; never log card or bank details.
- Test all flows in the Authorize.net sandbox before deploying to production.
- Regularly review the [AcceptUI documentation](https://developer.authorize.net/api/reference/features/acceptjs.html#AcceptUI) for updates.

## Common mistakes
- Logging sensitive data (opaqueData.value) instead of only IDs and result codes.
- Not handling error responses or surfacing clear messages to users.
- Failing to implement environment switching for script and API URLs.
- Allowing stale or reused nonces by not checking timestamps or single-use.

## See also
- [AcceptUI documentation](https://developer.authorize.net/api/reference/features/acceptjs.html#AcceptUI)
- [Accept.js sample code](https://github.com/AuthorizeNet/accept-sample-app)
- [PCI compliance guide](https://developer.authorize.net/api/reference/features/pci_dss.html)
- [AcceptUI troubleshooting prompt](accept-ui-troubleshooter.md)

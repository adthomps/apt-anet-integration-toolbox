# AI Prompt Add-on – Accept.js Project Jumpstart

Practical checklist for scaffolding a repository and integrating Accept.js with Authorize.net.

## You must:
- Add a client checkout page with cardData `dispatchData` example and responseHandler.
- Optionally, add an eCheck path with bankData `dispatchData` example.
- Add a server endpoint `/api/charge` that accepts only `dataDescriptor` and `dataValue`.
- Provide a server-side `createTransactionRequest` example using `opaqueData`.
- Implement environment switching (sandbox vs prod) for:
  - Accept.js script URL
  - API base URL
- Add guardrails:
  - Validate amount and orderId server-side
  - Reject missing or invalid `opaqueData`
  - Store nonce hash briefly to prevent reuse
  - Log only codes/text and transId, never raw fields

## Hard rules:
- Never expose API credentials or sensitive data in client-side code or public repos.
- Do not invent endpoints, settings, or API fields; use only official Authorize.net API requests and settings.
- Always separate sandbox and production config/URLs and require explicit production enablement.

## Tips
- Always use HTTPS for all Accept.js integrations, including local development.
- Log only non-sensitive data; never log card or bank details.
- Scaffold both sandbox and production config from the start.
- Test all flows in the Authorize.net sandbox before deploying to production.
- Regularly review the [Accept.js API documentation](https://developer.authorize.net/api/reference/features/acceptjs.html) for updates.

## Common mistakes
- Logging sensitive data (card/bank fields) instead of only codes/text and transId.
- Not handling error responses or surfacing clear messages to users.
- Posting raw card or bank data to the server instead of using Accept.js tokenization.
- Failing to implement environment switching for script and API URLs.
- Allowing nonce reuse by not storing and checking nonce hashes.

## See also
- [Accept.js API documentation](https://developer.authorize.net/api/reference/features/acceptjs.html)
- [Accept.js sample code](https://github.com/AuthorizeNet/accept-sample-app)
- [PCI compliance guide](https://developer.authorize.net/api/reference/features/pci_dss.html)
- [Accept.js troubleshooting prompt](acceptjs-troubleshooter.md)

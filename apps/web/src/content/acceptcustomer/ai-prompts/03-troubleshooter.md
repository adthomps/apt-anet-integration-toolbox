# AI Prompt – Accept Customer Troubleshooter

Use this prompt to diagnose and resolve common Accept Customer integration issues. For each issue, provide:
- **Probable cause**
- **How to confirm**
- **Fix**
- **Prevention / guardrail**

## You must:
- Categorize the issue (see examples below).
- Return actionable troubleshooting steps for each category.
- Reference only official Authorize.net API fields and settings.

## Hard rules:
- Never invent endpoints, settings, or error codes.
- Never expose API credentials or sensitive data in troubleshooting steps.

## Tips
- Always log both the request and response for easier troubleshooting (never log sensitive data).
- Test all flows in the Authorize.net sandbox before deploying to production.
- Use HTTPS for all hosted forms and communicator URLs.
- Validate all required fields before making API requests.
- Regularly review the [Accept Customer integration guide](../guides/overview.md) for updates.

## Common mistakes
- Mapping the wrong user to a `customerProfileId` (identity mapping errors).
- Omitting `customerProfileId` or using incorrect `hostedProfileSettings` in token requests.
- Posting tokens to the wrong hosted endpoint (e.g., `manage` vs `addPayment`).
- Missing required hidden fields for edit flows (`paymentProfileId`, `shippingAddressId`).
- Serving the communicator file over HTTP or from a mismatched domain.
- Not distinguishing between sandbox and production endpoints or behaviors.
- Failing to handle validation mode requirements or error responses.

## See also
- [Accept Customer integration guide](../guides/overview.md)
- [API example: getHostedProfilePageRequest](../api-examples/getHostedProfilePageRequest.json.md)
- [iFrameCommunicator.html reference](../../../public/iFrameCommunicator.html)
- [Integration assistant prompt](accept-customer-assistant.md)

---

### Troubleshooting Categories (Examples)

1. **Identity mapping (critical)**
	- Probable cause: application is mapping the wrong internal user to an existing `customerProfileId` (e.g., shared accounts, missing user identity checks).
	- How to confirm: verify server-side lookup code that maps authenticated user IDs to `customerProfileId`; check logs for mismatched IDs during profile creation or use.
	- Fix: enforce strong user identity mapping (require authenticated user id at `createCustomerProfileRequest` time) and reconcile incorrect mappings by reassigning profiles where safe.
	- Prevention: add automated checks when creating or reusing profiles and require explicit owner verification steps.

2. **Token request**
	- Probable cause: token request payload missing `customerProfileId` or using the wrong integration settings (`hostedProfileSettings`).
	- How to confirm: inspect the server request to `getHostedProfilePageRequest` for missing/incorrect fields and review error responses from Authorize.net.
	- Fix: ensure `customerProfileId` is always included for hosted profile tokens and use the correct `hostedProfileSettings` for the intended flow (manage/add/edit).
	- Prevention: validate token-request payloads and add unit tests that exercise each hosted flow.

3. **Hosted form action mismatch**
	- Probable cause: client posts token to the wrong hosted endpoint (e.g., `manage` vs `addPayment`).
	- How to confirm: check the POST target URL and the hosted flow type returned in the token generation response.
	- Fix: map client actions to the correct hosted URL and make the server return the intended action alongside the token.
	- Prevention: centralize hosted-action routing and add instrumentation to detect mismatches.

4. **Edit flow missing IDs**
	- Probable cause: edit POSTs omit `paymentProfileId` or `shippingAddressId` when required.
	- How to confirm: reproduce the edit flow and observe the posted form fields; review server-side logs for missing identifiers.
	- Fix: include the appropriate hidden fields for edit actions and verify the values before posting.
	- Prevention: require a validation step on the server that rejects edit requests without the necessary identifiers.

5. **iFrame / lightbox issues**
	- Probable cause: communicator page not served over HTTPS, wrong origin, or missing postMessage handlers.
	- How to confirm: open the browser console while loading the iframe/lightbox and look for postMessage errors or blocked mixed-content warnings.
	- Fix: host `iFrameCommunicator.html` on HTTPS under an allowed origin and implement proper message handlers and origin checks.
	- Prevention: document the communicator origin requirements and include an automated end-to-end test for messaging.

6. **Validation mode failures**
	- Probable cause: using `liveMode` without collecting required billing address fields or misinterpreting sandbox behavior.
	- How to confirm: examine Authorize.net error codes for validation failures and test the same flow in sandbox vs production.
	- Fix: collect required billing fields in `liveMode` or explicitly use `testMode` where appropriate and document differences.
	- Prevention: include mode-specific validation in server-side request builders and surface clear developer guidance.

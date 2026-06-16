
# Accept Customer – Testing

This guide provides best practices and actionable steps for testing Accept Customer integrations. It is intended for developers and QA engineers verifying hosted customer profile flows.

## Overview
- Explains how to test Accept Customer flows in sandbox and production
- Covers test data, edge cases, and validation steps

## When to use
- When developing or QA'ing Accept Customer integrations
- When preparing for production launch or compliance review

## Prerequisites
- Authorize.net sandbox account
- API Login ID and Transaction Key
- Test customer accounts and test cards (see Authorize.net docs)

## Quickstart
1. Set up your integration in sandbox mode
2. Use test customer accounts and test cards for all flows
3. Test add, edit, and manage profile flows (including iframe/lightbox if used)
4. Validate that profile changes are reflected by calling the Customer Profiles API

## Common mistakes
- Only testing the happy path (not testing edge cases or error handling)
- Using live credentials or real card data in development
- Not verifying that profile changes persist after form submission

## See also
- [Overview](./overview.md)
- [Errors and Edge Cases](./errors.md)
- [API Examples](../api-examples/)
- [Authorize.net Testing Guide](https://developer.authorize.net/hello_world/testing_guide.html)

## Detailed Guide
### Sandbox endpoints
Hosted pages use `https://test.authorize.net/customer/...` in Sandbox.

### Test checklist
- New user: createCustomerProfileRequest + hosted manage flow
- Returning user: hosted manage flow using stored customerProfileId
- Add payment profile (showCreditCard / showBankAccount / showAll)
- Add shipping address
- Edit a specific payment profile using `paymentProfileId`
- Edit a specific shipping address using `shippingAddressId`
- Iframe/lightbox mode: communicator messages (resize/saved/cancel)

### Validation mode tests
- liveMode: confirm billing address collection is present
- testMode: confirm you can create/update without collecting billing address

## Tips
- Always use sandbox for development and QA
- Log all API requests and responses for traceability
- Automate tests for all major flows and edge cases

## Troubleshooting
- If changes are not reflected, check API calls and profile IDs
- For form or communicator issues, verify URLs, HTTPS, and domain settings
- For test card issues, use only Authorize.net-provided test numbers

## FAQ
- **Q: Can I use real card data in sandbox?**
	- No, always use test cards provided by Authorize.net in sandbox mode.
- **Q: How do I verify profile changes?**
	- Call the Customer Profiles API after each form submission to confirm updates.

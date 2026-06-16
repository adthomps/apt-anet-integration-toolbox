
# Accept Customer – FAQ

This FAQ addresses common questions and clarifies requirements for Accept Customer integrations. It is intended for developers and implementers of hosted customer profile flows.

## Overview
- Answers frequently asked questions about Accept Customer hosted forms
- Clarifies login, required fields, and liveMode requirements

## When to use
- When planning or implementing Accept Customer profile management
- When troubleshooting integration or user experience issues

## Prerequisites
- Authorize.net account (sandbox or production)
- Accept Customer integration set up with hosted forms

## Quickstart
1. Ensure customers are authenticated before showing profile management
2. For manage/add flows, POST the `token` field to the hosted form
3. For edit flows, include `paymentProfileId` or `shippingAddressId` as needed
4. Use `liveMode` only if you are collecting billing address fields

## Common mistakes
- Not requiring customer login before showing profile management
- Omitting required POST fields (`token`, `paymentProfileId`, `shippingAddressId`)
- Enabling `liveMode` without collecting billing address

## See also
- [Accept Customer Integration Guide](./overview.md)
- [Errors and Edge Cases](./errors.md)
- [API Examples](../api-examples/)

## Detailed Guide
- Always authenticate customers before allowing access to profile management
- For manage/add flows, only the `token` field is required in the POST
- For editing a specific profile, include the appropriate ID field:
	- `paymentProfileId` for payment methods
	- `shippingAddressId` for shipping addresses
- `liveMode` requires billing address fields for processor validation; use `testMode` if you do not want to collect billing address

## Tips
- Validate all POST fields before submitting to the hosted form
- Use testMode for development and QA; switch to liveMode only after full validation
- Log all integration steps for easier troubleshooting

## Troubleshooting
- If the hosted form rejects a request, check for missing or incorrect POST fields
- If liveMode fails, ensure billing address fields are present and valid
- For authentication issues, confirm customer login logic is enforced

## FAQ
- **Do customers need to log in?**
	- Yes. You must identify customers reliably before showing profile management.
- **What fields are required in the HTML POST?**
	- The only required POST field is `token` for manage/add flows. To edit one specific profile, include `paymentProfileId` or `shippingAddressId`.
- **Why does liveMode require billing address?**
	- Because liveMode performs processor validation and requires billing address fields. Use testMode if you don’t want to collect billing address.

## FAQ
- **Q: Why do I get a missing ID error when editing a payment or shipping address?**
  - A: Ensure you are passing `paymentProfileId` for editPayment and `shippingAddressId` for editShipping.
- **Q: Why does the hosted form not communicate with my parent page?**
  - A: Check that the communicator is served over HTTPS and from the same domain as the parent page.
- **Q: How do I know when a profile or payment method is updated?**
  - A: Listen for the "changes saved" notification, then call the Customer Profiles API to fetch the latest data.

# Accept Customer – Implementation Details

This guide provides implementation details and best practices for integrating Accept Customer hosted forms. It is intended for developers building or maintaining customer profile flows.

## Overview
- Explains how to securely map customer identity
- Covers token retrieval, hosted form actions, and conditional POST fields
- Details validation modes and required field configuration

## When to use
- When implementing Accept Customer hosted forms for profile management
- When configuring integration modes (redirect, iframe, lightbox)
- When troubleshooting profile creation or editing issues

## Prerequisites
- Authorize.net account (sandbox or production)
- API Login ID and Transaction Key
- Customer Profile ID for each user

## Quickstart
1. Map your application's user/login to a unique customerProfileId
2. Use getHostedProfilePageRequest with the correct customerProfileId
3. Choose the appropriate hosted form action URL for your flow (manage, add, edit)
4. For edit flows, include paymentProfileId or shippingAddressId as needed
5. Set hostedProfileValidationMode to match your requirements (liveMode or testMode)

## Common mistakes
- Unreliable user-to-customerProfileId mapping, leading to cross-customer access
- Omitting customerProfileId in token requests
- Using the wrong hosted form action URL for the intended flow
- Not including required ID fields for edit flows
- Setting liveMode without collecting billing address (causes profile creation to fail)
- Assuming required fields are enforced by API settings instead of Merchant Interface

## See also
- [Accept Customer Integration Guide](./overview.md)
- [Errors and Edge Cases](./errors.md)
- [API Examples](../api-examples/)
- [Authorize.net Customer Profiles API Reference](https://developer.authorize.net/api/reference/index.html#customer-profiles)

## Detailed Guide
### Customer profile identity (critical)
Your login/user mapping must be reliable to prevent cross-customer access.

### Token retrieval: getHostedProfilePageRequest
- Must include `customerProfileId`
- Configure hosted profile settings depending on integration mode (redirect vs iframe/lightbox)

### Hosted form actions (choose one)
Production URLs:
- Manage Profiles: https://accept.authorize.net/customer/manage
- Add Payment Profile: https://accept.authorize.net/customer/addPayment
- Add Shipping Profile: https://accept.authorize.net/customer/addShipping
- Edit Payment Profile: https://accept.authorize.net/customer/editPayment
- Edit Shipping Profile: https://accept.authorize.net/customer/editShipping

Sandbox: replace `accept.authorize.net` with `test.authorize.net`

### Conditional POST fields (edit flows)
To edit only one item, include the relevant ID field:
- `paymentProfileId`
- `shippingAddressId`

### Validation mode (biggest gotcha)
`hostedProfileValidationMode` controls how card validation happens:
- `liveMode`: performs an auth/void validation (0.01 or 0.00); **requires billing address**
- `testMode`: field validation only; use if you do not want to collect billing address

If you set liveMode and do not collect billing address, profile creation can fail.

### Required fields are configured in Merchant Interface
Marking fields as required is configured in Account > Payment Form > Form Fields, not automatically enforced by settings alone.

## Tips
- Always use a secure, one-to-one mapping between your users and customerProfileId
- Test all flows in both sandbox and production
- Validate all required fields before submitting forms
- Use browser dev tools to inspect network requests and responses

## Troubleshooting
- If profile creation fails, check for missing customerProfileId or required fields
- If edit flows do not work, ensure the correct ID field is included
- For validation errors, confirm hostedProfileValidationMode and billing address requirements
- For field enforcement, review Merchant Interface settings

## FAQ
- **Q: Why does profile creation fail in liveMode?**
	- A: liveMode requires billing address fields; ensure they are collected and included.
- **Q: How do I edit only one payment or shipping profile?**
	- A: Include the relevant ID field (`paymentProfileId` or `shippingAddressId`) in your POST request.
- **Q: Are required fields enforced by API settings?**
	- A: No, required fields are configured in the Merchant Interface (Account > Payment Form > Form Fields).

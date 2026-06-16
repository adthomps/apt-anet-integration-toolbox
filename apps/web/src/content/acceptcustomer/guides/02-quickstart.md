
# Accept Customer – Quickstart (First Working Flow)

This quickstart guide walks you through the minimal steps to get Accept Customer working for profile management. It is intended for developers who want to rapidly implement and test the core flow.

## Overview
- Covers the essential steps for integrating Accept Customer
- Focuses on profile creation, token retrieval, hosted form usage, and reading back changes

## When to use
- When you want to quickly set up and test Accept Customer profile management
- When building a proof-of-concept or first working integration

## Prerequisites
- Authorize.net sandbox account
- API Login ID and Transaction Key
- Customer identity mechanism (login/session)

## Quickstart
1. **Create or retrieve the customer profile**
	- First-time customer: call `createCustomerProfileRequest` and store returned `customerProfileId`
	- Returning customer: load stored `customerProfileId` from your system
2. **Get a hosted profile token**
	- Call `getHostedProfilePageRequest` and include the customer’s `customerProfileId`
3. **POST token to Manage Profiles**
	- Sandbox: https://test.authorize.net/customer/manage
	- Production: https://accept.authorize.net/customer/manage
4. **Read back changes**
	- After the customer saves changes, call Customer Profiles API to read updated payment/shipping profiles and store:
	  - `paymentProfileId`
	  - `shippingAddressId`

## Common mistakes
- Not storing or retrieving the correct `customerProfileId` for each user
- Using the wrong hosted form URL for the environment (sandbox vs production)
- Forgetting to call the Customer Profiles API after changes are saved

## See also
- [Overview](./overview.md)
- [Implementation Details](./implementation.md)
- [Errors and Edge Cases](./errors.md)
- [API Examples](../api-examples/)

## Detailed Guide
Follow the steps above, ensuring you:
- Authenticate the customer before starting the flow
- Use the correct API credentials and URLs for your environment
- Handle the "saved" event to trigger a read-back of updated profiles

## Tips
- Use sandbox for all development and testing
- Log all API requests and responses for easier debugging
- Validate all IDs before storing or using them in your application

## Troubleshooting
- If the hosted form does not load, check your token and URL
- If changes are not reflected, ensure you are calling the Customer Profiles API after the "saved" event
- For authentication issues, verify your login/session logic

## FAQ
- **Q: Can I use the same customerProfileId for multiple users?**
  - No, each user should have a unique customerProfileId.
- **Q: What if the hosted form returns an error?**
  - Check your API credentials, token, and environment (sandbox vs production).

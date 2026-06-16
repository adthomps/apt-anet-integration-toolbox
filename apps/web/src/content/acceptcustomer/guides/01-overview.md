
# Accept Customer – Overview

This overview introduces Accept Customer, a hosted solution for capturing and managing payment and shipping profile information. It is intended for developers integrating customer profile management with Authorize.net while maintaining SAQ‑A PCI compliance.

## Overview
- Hosted UX for customer profile management (add, edit, manage payment and shipping profiles)
- Leverages Customer Profiles API without handling sensitive data on your site
- Supports both redirect and iframe/lightbox integration modes

## When to use
- When you need to let customers manage stored payment methods and shipping addresses
- When you want to create customer profiles for first-time users
- When you require PCI-compliant profile management without handling card data directly

## Prerequisites
- Authorize.net account (sandbox or production)
- API Login ID and Transaction Key
- User authentication system to reliably identify customers

## Quickstart
1. Authenticate the customer and create or retrieve their `customerProfileId`
2. Call `getHostedProfilePageRequest` with the `customerProfileId` to get a token
3. POST the token to the appropriate Accept Customer hosted URL (manage/add/edit)
4. For iframe/lightbox, set up an iFrameCommunicator page to receive messages (resize/saved/cancelled)
5. After a "saved" event, fetch updated profiles via the Customer Profiles API and persist IDs

## Common mistakes
- Failing to reliably identify customers (risk of cross-customer access)
- Not using the correct hosted URL for the intended flow (manage/add/edit)
- Not handling iFrameCommunicator messages in iframe/lightbox mode
- Forgetting to fetch updated profiles after a "saved" event

## See also
- [Implementation Details](./implementation.md)
- [Errors and Edge Cases](./errors.md)
- [API Examples](../api-examples/)
- [Authorize.net Customer Profiles API Reference](https://developer.authorize.net/api/reference/index.html#customer-profiles)

## Detailed Guide
### What Accept Customer is for
- Returning customers manage stored payment methods and shipping addresses
- First-time customers create a customer profile and add payment/shipping profiles
- Hosted UX (redirect or iframe/lightbox) without your site handling sensitive data

### Non‑negotiable: identify the customer
You must reliably identify returning customers (typically via login) so one customer cannot access another customer’s stored payment information.

### High-level flow
1. Create or retrieve `customerProfileId`
2. Call `getHostedProfilePageRequest` to retrieve a token (requires `customerProfileId`)
3. POST the token to the appropriate hosted Accept Customer URL (manage/add/edit)
4. (iframe/lightbox) Use an iFrameCommunicator page to receive basic messages (resize/saved/cancelled)
5. Fetch updated profiles via Customer Profiles API after “saved” and persist IDs

### Key difference vs Accept Hosted
- Accept Hosted is for **payments** (transaction checkout)
- Accept Customer is for **profile management** (CIM profile UX)

## Tips
- Always authenticate users before showing profile management
- Use sandbox for development and testing; switch to production only after full validation
- Log all API requests and responses for easier troubleshooting

## Troubleshooting
- If customers see another user's data, review your authentication and mapping logic
- If the hosted form does not load, check token validity and hosted URL
- For iframe/lightbox issues, verify iFrameCommunicator setup and domain/HTTPS requirements

## FAQ
- **Q: Can I use Accept Customer for one-time payments?**
	- No, Accept Customer is for profile management. Use Accept Hosted for one-time payments.
- **Q: What if a customer forgets their login?**
	- Integrate with your site's account recovery or support process to restore access.

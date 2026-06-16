
# Accept Customer – Errors and Edge Cases

This guide covers common errors, edge cases, and troubleshooting steps for Accept Customer integrations. It is intended for developers integrating or maintaining hosted customer profile flows.

## Overview
- Explains the most frequent causes of failure in Accept Customer integrations
- Covers hosted form, iframe/lightbox, and profile update edge cases
- Provides actionable troubleshooting and best practices

## When to use
- When implementing or debugging Accept Customer hosted forms
- When troubleshooting profile creation, editing, or iframe communication issues
- When handling customer profile updates and notifications

## Prerequisites
- Access to Authorize.net sandbox or production account
- API Login ID and Transaction Key
- Accept Customer integration set up with hosted forms and communicator

## Quickstart
1. Ensure all required IDs (customerProfileId, paymentProfileId, shippingAddressId) are present in requests
2. Use the correct hosted form action URL for your flow (manage, addPayment, editPayment)
3. Set up the iframe/lightbox communicator with HTTPS and correct domain
4. Always call the Customer Profiles API after a "changes saved" notification to fetch updated data

## Common mistakes
- Missing or incorrect `customerProfileId` in token request
- Wrong hosted form action URL (manage vs addPayment vs editPayment)
- Edit flow missing required ID field:
  - `editPayment` requires `paymentProfileId`
  - `editShipping` requires `shippingAddressId`
- Iframe/lightbox communicator issues:
  - URL not provided via `hostedProfileIFrameCommunicatorUrl`
  - Communicator not HTTPS
  - Communicator not on same domain as parent page
- `liveMode` enabled but billing address not collected

## See also
- [Accept Customer Integration Guide](./overview.md)
- [API Examples](../api-examples/)
- [Authorize.net Customer Profiles API Reference](https://developer.authorize.net/api/reference/index.html#customer-profiles)

## Detailed Guide
- Always verify that all required IDs are present before making token or edit requests
- Use HTTPS for all hosted form and communicator URLs
- After receiving a "changes saved" notification from the hosted form, call the Customer Profiles API to fetch and store updated profile/payment/shipping IDs
- For iframe/lightbox, ensure the communicator is served from the same domain and over HTTPS

## Tips
- Log all API requests and responses for easier debugging
- Test all flows (add, edit, manage) in both sandbox and production
- Validate all IDs before submitting forms
- Use browser dev tools to inspect iframe communication and network requests

## Troubleshooting
- If changes are not reflected after a form submission, ensure you are calling the Customer Profiles API to fetch updates
- If the hosted form does not load, check communicator URL, HTTPS, and domain settings
- For authentication errors, verify API Login ID and Transaction Key
- For missing data, check that all required fields and IDs are included in requests


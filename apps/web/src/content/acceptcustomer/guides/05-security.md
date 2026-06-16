
# Accept Customer – Security Considerations

This guide covers security best practices and requirements for Accept Customer integrations. It is intended for developers and security reviewers implementing or auditing hosted customer profile flows.

## Overview
- Explains identity and authorization requirements
- Covers iframe/lightbox security requirements
- Details secure data handling practices

## When to use
- When designing or reviewing Accept Customer integrations
- When embedding hosted forms via iframe or lightbox
- When auditing PCI compliance and data handling

## Prerequisites
- Authorize.net account (sandbox or production)
- Secure user authentication and session management
- HTTPS enabled for all hosted and communicator URLs

## Quickstart
1. Ensure a secure, one-to-one mapping between your users and customerProfileId
2. If embedding the hosted form, provide a communicator URL via hostedProfileIFrameCommunicatorUrl
3. Serve the communicator over HTTPS and from the same domain as the embedding page
4. Never collect or store raw card or bank data
5. Store only the profile identifiers needed for future transactions

## Common mistakes
- Incorrect or unreliable mapping between customer identity and customerProfileId (can expose stored payment info)
- Serving the communicator over HTTP or from a different domain
- Collecting or storing raw card or bank data
- Storing more data than necessary (beyond profile IDs)

## See also
- [Overview](./overview.md)
- [Implementation Details](./implementation.md)
- [Errors and Edge Cases](./errors.md)
- [Authorize.net Security Guidelines](https://developer.authorize.net/api/reference/features/security.html)

## Detailed Guide
### Identity and authorization
Accept Customer is only safe if the customer identity → customerProfileId mapping is correct. A bug here can expose stored payment info.

### Iframe/lightbox requirements
If embedding the hosted form:
- Provide communicator URL via hostedProfileIFrameCommunicatorUrl
- Communicator URL must use HTTPS
- Communicator must be hosted on the same domain as the embedding page

### Data handling
- Do not collect/store raw card or bank data
- Store only profile identifiers needed for future transactions:
  - customerProfileId
  - paymentProfileId
  - shippingAddressId

## Tips
- Regularly audit your user-to-customerProfileId mapping logic
- Use HTTPS everywhere, including local development if possible
- Limit data storage to only what is required for future transactions
- Review PCI compliance requirements for your integration

## Troubleshooting
- If customers see another user's data, review your identity mapping and session logic
- If the communicator does not work, check HTTPS and domain configuration
- For PCI compliance questions, consult Authorize.net and your QSA

## FAQ
- **Q: Can I store card or bank data directly?**
  - No, you must never collect or store raw card or bank data when using Accept Customer.
- **Q: What if my communicator is not working in iframe/lightbox mode?**
  - Ensure it is served over HTTPS and from the same domain as the embedding page.
- **Q: How do I ensure only the correct customer can access their profiles?**
  - Use a secure, one-to-one mapping between your user accounts and customerProfileId.

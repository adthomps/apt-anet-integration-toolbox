
# Accept Hosted – Errors and Edge Cases

This guide covers common errors, edge cases, and troubleshooting steps for Accept Hosted integrations. It is intended for developers and QA engineers working with hosted payment flows.

## Overview
- Explains error categories and customer experience in Accept Hosted
- Details held transactions and response code handling
- Provides actionable troubleshooting and best practices

## When to use
- When implementing or debugging Accept Hosted payment flows
- When troubleshooting declines, validation errors, or held transactions
- When verifying error handling and customer experience

## Prerequisites
- Authorize.net account (sandbox or production)
- API Login ID and Transaction Key
- Accept Hosted integration set up with hosted payment form

## Quickstart
1. Test all error categories: validation errors, declines, held for review, and token expiration
2. Observe how errors are displayed in the hosted form and ensure customers can retry
3. Always check responseCode in the transaction response before fulfilling orders

## Common mistakes
- Not checking responseCode before fulfillment (can result in processing held or declined transactions)
- Assuming all errors will be surfaced outside the hosted form
- Not handling token expiration or retry scenarios

## See also
- [Overview](./overview.md)
- [Implementation Details](./implementation.md)
- [API Examples](../api-examples/)
- [Authorize.net Error Response Reference](https://developer.authorize.net/api/reference/responseCodes.html)

## Detailed Guide
### Error Categories
- Validation errors (missing required fields)
- Declines (responseCode = 2)
- Held for review (responseCode = 4)
- Token expiration

### Customer Experience
- Errors appear directly in the hosted form
- Customers can correct and retry without leaving checkout

### Held Transactions
Held transactions:
- Have a transaction ID
- May have an authorization code
- Appear successful unless explicitly checked

Always verify responseCode before fulfillment.

## Tips
- Log all transaction responses, including responseCode and messages
- Test all error scenarios in both sandbox and production
- Educate support staff on how to identify and resolve held or declined transactions

## Troubleshooting
- If customers report successful payment but no fulfillment, check for held transactions (responseCode = 4)
- For repeated declines, verify card data, billing address, and merchant account status
- If the hosted form does not display errors, review integration and token handling

## FAQ
- **Q: What does responseCode = 4 mean?**
	- The transaction is held for review. Do not fulfill the order until it is approved.
- **Q: How are errors shown to customers?**
	- Errors appear directly in the hosted form, allowing customers to correct and retry.
- **Q: What should I do if a token expires?**
	- Request a new token and prompt the customer to retry the payment.

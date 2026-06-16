
# API Example – Accept.js: Common Error Codes (Practical)

This example lists common error codes returned by Accept.js and AcceptUI during tokenization, with explanations and recommended fixes.

## When to use
- When troubleshooting Accept.js or AcceptUI integration issues
- When you receive error codes in `response.messages.message[]` from tokenization attempts
- When validating your integration before going live

## Common mistakes
- Not serving your page over HTTPS (required)
- Using the wrong script URL for your environment (sandbox vs production)
- Omitting required fields or attributes in your form
- Using invalid or mismatched API Login ID and Client Key

## See also
- [responseHandler example](./04-responseHandler.js.md)
- [Accept.js integration guide](../guides/overview.md)

## What this does
Provides a reference for common Accept.js/AcceptUI error codes, their meanings, and actionable fixes to resolve integration issues.

## Tips
- Always serve your payment page over HTTPS
- Double-check your API Login ID and Client Key for the correct environment
- Ensure all required fields are present in your form
- Use the correct script tag for sandbox or production

## Endpoint
N/A (These errors are returned by Accept.js/AcceptUI client-side libraries)

## Minimal Request
N/A (These errors are returned in response to tokenization attempts)

## Optional/Advanced Request Additions
- Review the full list of error codes in the Authorize.net developer documentation for more details

## Response (example)
These error codes typically appear in `response.messages.message[]` from Accept.js/AcceptUI tokenization:

| Code      | Meaning                              | Fix                                              |
|-----------|--------------------------------------|--------------------------------------------------|
| E_WC_01   | Library must be loaded from CDN      | Use `jstest/js.authorize.net` script tag          |
| E_WC_02   | HTTPS required                       | Serve your page over HTTPS                        |
| E_WC_04   | Missing mandatory fields             | Provide required fields/attributes                |
| E_WC_10   | Invalid apiLoginID                   | Verify API Login ID for environment               |
| E_WC_18   | Client Key required                  | Provide Public Client Key                         |
| E_WC_21   | Invalid authentication values        | Verify apiLoginID + clientKey pairing and environment |

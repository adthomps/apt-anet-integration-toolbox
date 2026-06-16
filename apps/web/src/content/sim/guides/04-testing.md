
# SIM — Testing

This guide explains how to test SIM integrations in the sandbox environment, common pitfalls, and recommended test scenarios to ensure reliability.

## Sandbox Environment
- Endpoint: https://test.Authorize.net/gateway/transact.dll
- Test card numbers supported
- Fingerprint logic identical to production

## Common Sandbox Pitfalls
- Clock skew causing invalid timestamps
- Hardcoded credentials
- Using MD5 instead of SHA-512

## Recommended Tests
- Successful payment
- Declined payment
- Duplicate submission
- Webhook retry handling

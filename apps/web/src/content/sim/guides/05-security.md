
# SIM — Security Considerations

This guide highlights the security requirements and best practices for SIM, including credential handling, HTTPS, and the transition to webhook-based fulfillment.

## Credentials
- API Login ID: server-side
- Transaction Key / Signature Key: server-side only

## Required Controls
- HTTPS everywhere
- Accurate server clock (UTC)
- No sensitive data logging
- Hash validation enforced

## Silent Post
- Legacy mechanism
- Do NOT use for fulfillment
- Optional fallback logging only

## Modern Requirement
> Webhooks replace Silent Post for authoritative confirmation.

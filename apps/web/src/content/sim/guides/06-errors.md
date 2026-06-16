
# SIM — Common Errors

This guide lists common errors encountered with SIM integrations, their causes, and strategies for resolution and prevention.

## Hash Errors
- Incorrect sequence
- Timestamp drift
- Amount mismatch

## Transaction Failures
- Declines (response code 2)
- Held for review (response code 4)

## Fulfillment Issues
- Orders fulfilled twice → no idempotency
- Orders never fulfilled → relying on redirect

## Resolution Strategy
- Trust webhooks
- Deduplicate events
- Centralize fulfillment logic

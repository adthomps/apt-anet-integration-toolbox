# API Example – SIM: Endpoints & Environments

This example documents the **legacy SIM** endpoints (`transact.dll`) and the environment rules you must follow.

## When to use
- Maintaining an existing SIM integration
- Confirming which endpoint and credentials you should be using
- Troubleshooting “works in sandbox, fails in production” issues

## Common mistakes
- Using **sandbox credentials** against production endpoints (or vice versa)
- Posting to the wrong `transact.dll` URL
- Hardcoding URLs without a clean environment switch
- Treating browser return URLs as authoritative payment confirmation

## What this does
Provides the canonical endpoints for SIM checkout and clarifies what is **customer navigation** vs **authoritative confirmation**.

## Tips
- If SIM must remain, use a **webhook-first** fulfillment strategy:
  - customer return/receipt flows are **UX-only**
  - webhooks are **authoritative**
- Keep an explicit `ENV` switch and map everything from it.

## Checkout endpoint (SIM)

### Sandbox
- `https://test.authorize.net/gateway/transact.dll`

### Production
- `https://secure.authorize.net/gateway/transact.dll`

## Related (modern) confirmation mechanism
SIM itself is legacy, but your confirmation should be modern:

- **Authorize.net Webhooks** (recommended, authoritative)
- Silent Post (legacy fallback; do not use for fulfillment)

## Minimal “environment map” (pseudo-config)

```text
ENV=sandbox
SIM_TRANSACT_URL=https://test.authorize.net/gateway/transact.dll

ENV=production
SIM_TRANSACT_URL=https://secure.authorize.net/gateway/transact.dll
```

## Response
N/A (this is reference documentation)

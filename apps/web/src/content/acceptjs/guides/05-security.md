# Accept.js – Security

Security requirements and PCI-scope implications for Accept.js: what SAQ A-EP means in practice, client-key handling, nonce reuse prevention, and HTTPS requirements.


## Non-negotiables
- Serve checkout pages over HTTPS.
- Do not log or persist raw payment fields.
- Treat `opaqueData.dataValue` as sensitive (short replay window).
- Keep Transaction Key server-side only.

## Guardrails worth adding
- Client: validate required fields before calling dispatchData
- Server: validate amount/order ID and reject requests missing opaqueData
- Server: enforce single-use nonce (store nonce hash for short window)
- Rate limit token submission endpoints

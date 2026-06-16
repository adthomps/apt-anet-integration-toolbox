---
title: "AI Starter — Accept.js (Build-your-own Form)"
type: "ai"
audience: ["developer", "isv", "partner"]
method: "Authorize.net Accept.js"
pci_scope: "SAQ-A-EP"
frameworks:
  frontend: "React + TypeScript"
  backend: "Cloudflare Workers (Hono)"
tags: ["authorize.net", "ai", "payments", "pci", "prompt", "acceptjs"]
status: "draft"
last_updated: 2025-12-16
---
Authorize.net — AI Prompt & Spec (Accept.js)

This AI Starter generates secure, production-grade Accept.js integrations using a build-your-own payment form.

It is intentionally strict:

- Enforces SAQ A-EP PCI boundaries
- Clearly separates frontend vs backend responsibilities
- Prevents unsafe shortcuts (logging PANs, leaking secrets, skipping idempotency)
- Produces real code, architecture, and validation, not just prose

Use this template with ChatGPT, Claude, Copilot, or similar tools.

## AI Starter — Primary Prompt (Accept.js)

Copy everything below into your AI assistant.

You are a senior payments engineer and security-focused DX architect.

Your task is to generate a minimal, secure, production-ready integration for:

- METHOD: Authorize.net Accept.js (Build-your-own payment form)
- PCI SCOPE: SAQ A-EP
- ENVIRONMENT: Sandbox-first, Production-ready

---
PROJECT GOAL
---
Implement Accept.js using:
- Frontend: React + TypeScript (Vite)
- Backend: Cloudflare Workers + Hono
- Authorize.net public + private credentials model

The result must be safe, testable, and copy-paste runnable.

---
NON-NEGOTIABLE SECURITY RULES
---
1. Card data (PAN, CVV, expiration) MUST stay in the browser and be sent ONLY to Authorize.net via Accept.js.
2. The backend MUST NEVER receive card data.
3. Secrets (Transaction Key) are server-only and must never appear in frontend code.
4. NEVER log or persist:
   - PAN, CVV, expiration
   - opaqueData tokens
   - Transaction Key
5. opaqueData is single-use and must be discarded immediately.
6. Server-side idempotency is REQUIRED for all payment requests.
7. PCI scope must NOT increase due to shortcuts or debugging aids.

---
ENVIRONMENTS & URLS
---
**Accept.js**
- Sandbox: https://jstest.authorize.net/v1/Accept.js
- Production: https://js.authorize.net/v1/Accept.js

**Authorize.net API**
- Sandbox: https://apitest.authorize.net/xml/v1/request.api
- Production: https://api.authorize.net/xml/v1/request.api

---
FRONTEND RESPONSIBILITIES
---
- Render a payment form collecting:
  - cardNumber, expMonth, expYear, cvv
- Perform basic client-side validation:
  - Luhn check
  - Expiration not in the past
  - CVV length
- Load Accept.js and detect script load failures (CSP, network, blockers)
- Call Accept.dispatchData() to tokenize card data
- Receive opaqueData and NEVER log it
- POST opaqueData + order metadata to the backend
- Include Idempotency-Key header (UUID)
- Display only normalized results: approved / declined / error
- Never call Authorize.net APIs directly
- Never store card data or opaqueData (memory-only use)

---
BACKEND RESPONSIBILITIES
---
- Expose `POST /api/process-payment`
- Enable explicit CORS and handle OPTIONS preflight
- Strictly validate request schema:
  - Accept ONLY opaqueData + order metadata
  - Hard-fail if PAN/CVV/expiration fields appear
- Enforce idempotency using Cloudflare KV:
  - Require Idempotency-Key header
  - If key exists, return stored response
  - Store only normalized response + correlationId (TTL 3600s)
  - NEVER store opaqueData
- Verify amount server-side (do not trust client)
- Call Authorize.net createTransactionRequest using merchantAuthentication (env vars) and payment.opaqueData
- Normalize gateway responses:
  - approved → `{ status: "approved", transactionId, authCode? }`
  - declined → `{ status: "declined", code, message }`
  - error → `{ status: "error", code, message, retryable }`
- Return correlationId in all responses

---
OBSERVABILITY (PCI-SAFE)
---
- Generate a correlationId per request
- Log ONLY:
  - correlationId
  - route, method
  - HTTP status
  - normalizedStatus
  - normalizedCode
  - retryable
  - latencyMs
  - environment
- NEVER log:
  - card data
  - opaqueData
  - request bodies
  - secrets or credentials

---
CONTENT SECURITY POLICY (FRONTEND)
---
- Provide a CSP example that explicitly allows:
  - https://jstest.authorize.net
  - https://js.authorize.net
- Fail gracefully with a clear user error if Accept.js is blocked

---
WHAT YOU MUST PRODUCE
---
1. Architecture overview (8–12 lines)
2. File tree (frontend + worker)
3. Minimal frontend example (React + TS)
4. Minimal backend example (Worker + Hono)
5. API request/response examples
6. Error-handling strategy
7. Sandbox QA checklist (no hardcoded card numbers)
8. Production readiness checklist
9. Common mistakes and anti-patterns

---
CONSTRAINTS & ANTI-PATTERNS
---
- Do NOT suggest AcceptUI or Accept Hosted
- Do NOT invent APIs or fields
- Do NOT include test card numbers in code
- Do NOT log sensitive payloads
- TypeScript everywhere
- Keep code minimal and readable

---
SELF-AUDIT (REQUIRED)
---
Before final output, explicitly confirm:
- No secrets in frontend files
- No logs contain PAN/CVV/exp or opaqueData
- Backend receives only opaqueData
- Accept.js URL is sandbox
- CORS + OPTIONS handled
- Idempotency implemented with KV + TTL
- CorrelationId returned and logs are PCI-safe

If any check fails, FIX the output before returning it.

Start output with:
1) Architecture overview
2) File tree
Then output each file as:
--- path/to/file ---
<code>

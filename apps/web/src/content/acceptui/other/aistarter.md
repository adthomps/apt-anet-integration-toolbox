---
title: "AI Starter — <method>"
type: "ai"
audience: ["developer"]
method: "<method>"
framework: ""
tags: ["ai","prompt"]
---
title: "AI Starter — <METHOD NAME>"
type: "ai"
audience: ["developer", "isv", "partner"]
method: "<Authorize.net Product / API Method>"
pci_scope: "<SAQ-A | SAQ-A-EP | SAQ-D | N/A>"
frameworks:
  frontend: "<React | HTML | Next.js | Other>"
  backend: "<Cloudflare Workers | Node | Java | Other>"
tags: ["authorize.net", "ai", "payments", "pci", "prompt"]
status: "draft"
last_updated: 2025-12-16
---

# Authorize.net — AI Prompt & Spec Template

This template is used to generate **AI-assisted, production-grade integration guidance** for Authorize.net APIs and products.

It is intentionally strict:
- Enforces PCI boundaries
- Separates frontend vs backend responsibilities
- Prevents unsafe shortcuts and hallucinated APIs
- Produces code, architecture, and validation—not just prose

Use this template when prompting ChatGPT, Claude, Copilot, or other AI assistants.

---

## AI Starter — Primary Prompt

> Copy **everything below** into your AI assistant.

```text
You are a senior payments engineer and security-focused DX architect.

Your task is to generate a minimal, secure, production-ready integration for:

METHOD: <Authorize.net product or API method>
PCI SCOPE: <SAQ-A | SAQ-A-EP | SAQ-D>
ENVIRONMENT: Sandbox-first, Production-ready

────────────────────────────────────────
PROJECT GOAL
────────────────────────────────────────
Implement <METHOD> using:
- Frontend: <React + TypeScript | Plain HTML | Other>
- Backend: <Cloudflare Workers + Hono | Other>
- Authorize.net public + private credentials model

The result must be safe, testable, and copy-paste runnable.

────────────────────────────────────────
NON-NEGOTIABLE SECURITY RULES
────────────────────────────────────────
1. Card data (PAN, CVV, expiration) must NEVER touch my backend.
2. Secrets (Transaction Key, OAuth tokens) are server-only.
3. Do NOT log or persist:
   - Card data
   - Tokens (opaqueData, payment nonce)
   - PII beyond transaction identifiers
4. Tokens are single-use and must be discarded immediately.
5. Idempotency is REQUIRED for all payment or mutation calls.
6. PCI scope must NOT increase due to implementation shortcuts.

────────────────────────────────────────
FRONTEND RESPONSIBILITIES
────────────────────────────────────────
- Collect only allowed data for <METHOD>
- Call Authorize.net browser SDKs (if applicable)
- Handle UI state, errors, and redirects
- NEVER call Authorize.net APIs directly with secrets
- NEVER log sensitive payloads

────────────────────────────────────────
BACKEND RESPONSIBILITIES
────────────────────────────────────────
- Authenticate to Authorize.net
- Perform API calls using server credentials
- Enforce idempotency
- Validate payloads and environment safety
- Return minimal, sanitized responses to frontend

────────────────────────────────────────
WHAT YOU MUST PRODUCE
────────────────────────────────────────
1. Architecture overview (text or sequence)
2. Frontend example (minimal but real)
3. Backend example (minimal but real)
4. API request/response examples
5. Error-handling strategy (expected failures)
6. Sandbox test checklist
7. Production readiness checklist
8. Common mistakes and anti-patterns

────────────────────────────────────────
CONSTRAINTS & EDGE CASES
────────────────────────────────────────
<List method-specific constraints here:
 e.g. token TTL, return URLs, required HTML files,
 iframe rules, customer profile rules, etc.>

Do NOT invent APIs or fields.
If something is optional or conditional, call it out explicitly.

If any part of the implementation would increase PCI scope,
call it out explicitly and explain why.
 (See <attachments> above for file contents. You may not need to search or read the file again.)
```


# Accept Suite Toolbox: Infrastructure & Architecture Overview

## 1. High-Level Architecture

- **Frontend:**
  - Vite + React (TypeScript)
  - UI: shadcn-ui, Tailwind CSS
  - All API calls routed through Cloudflare Worker endpoints (no direct DB access)
  - Strict separation of PCI/secure boundaries

- **Backend:**
  - Cloudflare Workers (Hono framework)
  - Handles all business logic, API integration, and secure credential management
  - Authorize.net integration (Accept Hosted, AcceptJS, AcceptUI)
  - No persistent backend state (KV/D1 removed for current version)

- **Deployment:**
  - Frontend: Cloudflare Pages
  - Backend: Cloudflare Workers
  - Environment variables and secrets managed via Wrangler

## 2. Key Design Patterns

- **API Gateway Pattern:**
  - All frontend requests go through a single API surface (the Worker)
  - No direct DB or secret access from the client

- **Separation of Concerns:**
  - UI, business logic, and integration code are strictly separated
  - PCI boundaries enforced in both code and documentation

- **Prompt-Driven AI Guidance:**
  - AI prompt templates enforce security, separation, and best practices
  - Prompts are parsed and rendered with clear sections (rules, tips, mistakes)

- **Composable UI:**
  - UI components are modular, reusable, and styled for consistency
  - Tailwind and shadcn-ui for rapid, accessible design

## 3. Infrastructure Details

- **Cloudflare Workers:**
  - Entry: `apps/worker/src/index.ts`
  - Config: `apps/worker/wrangler.toml` (minimal, no bindings)
  - Secrets: Set via Wrangler CLI, never hardcoded
  - Endpoints: `/api/receipt-get` (GET), `/api/receipt-post` (POST), `/api/relay` (POST), `/api/silent-post` (POST)
  - No KV or D1 usage in current version

- **Frontend:**
  - Entry: `src/main.tsx`, `src/App.tsx`
  - API helpers: `src/lib/api.ts`
  - Prompt logic: `src/lib/aiPromptParser.ts`, `src/components/AIPromptCard.tsx`

- **Naming Conventions:**
  - Cloudflare resources: `apt-hostedsuite-*`
  - Secrets: `APT_HOSTEDSUITE_*`
  - KV keys: `apt_hostedsuite:*`

## 4. Style & Best Practices

- **Security:**
  - Never expose credentials or sensitive data in client code
  - Always separate sandbox vs production
  - Log only non-sensitive data for troubleshooting

- **Code Style:**
  - TypeScript everywhere (frontend and backend)
  - Use named exports and clear file/module boundaries
  - Prefer functional React components
  - Tailwind for utility-first styling

- **Documentation:**
  - All major flows and patterns documented in `README.md` and `src/content/`
  - AI prompt templates and integration docs live in `src/content/*/`


## 5. Content Structure & Extensibility

- All payment method documentation, guides, API examples, AI prompts, and diagrams are organized under `src/content/` in a modular, markdown-driven structure.
- To add or edit a method (for compare, overview, guides, API examples, AI examples, diagrams, or demo):
  - Add or edit markdown files in the appropriate subfolder under `src/content/<method>/`.
  - Update the method’s `index.ts` to import new files and export the content object.
  - Register new methods in `src/content/index.ts`.
  - Update compare cards in `src/data/` as needed.

See the README for a step-by-step guide.

## 6. References

- [README.md](../README.md): Full setup, naming, and workflow details
- [README-QuickCommands.md](../README-QuickCommands.md): Copy-paste commands
- [src/lib/api.ts](../src/lib/api.ts): API helpers
- [src/content/](../src/content/): AI prompt templates and integration docs
- [src/components/AIPromptCard.tsx](../src/components/AIPromptCard.tsx): AI prompt rendering logic
- [src/lib/aiPromptParser.ts](../src/lib/aiPromptParser.ts): Prompt parsing logic

---

---
**Recent Changes:**
- Cloudflare Worker backend is now stateless (no KV/D1 usage or bindings)
- Only four API endpoints are exposed by the worker: `/api/receipt-get`, `/api/receipt-post`, `/api/relay`, `/api/silent-post`
- Worker config and scripts have been simplified for clarity and maintainability

For new patterns or changes, update this file and reference specific files or sections. If any section is unclear or missing, please provide feedback for improvement.

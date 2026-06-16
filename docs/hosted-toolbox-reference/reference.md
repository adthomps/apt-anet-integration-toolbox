# Accept Suite Toolbox: Reference Index

This file provides a quick reference to key files, patterns, and documentation for the Accept Suite Toolbox project.

## 1. Core Documentation
- [README.md](./README.md): Project setup, environment, and workflow
- [ARCHITECTURE.md](./ARCHITECTURE.md): Infrastructure and architecture overview
- [STYLEGUIDE.md](./STYLEGUIDE.md): Design patterns and style guide
- [README-QuickCommands.md](./README-QuickCommands.md): Common development and deployment commands

## 2. Key Source Files
- **Frontend Entry:** `src/main.tsx`, `src/App.tsx`
- **API Helpers:** `src/lib/api.ts`
- **Prompt Parsing:** `src/lib/aiPromptParser.ts`
- **Prompt Rendering:** `src/components/AIPromptCard.tsx`
- **Feature Matrix Table:** `src/components/FeatureMatrixTable.tsx`
- **UI Components:** `src/components/ui/`
- **Content & Docs:** `src/content/`

## 3. Backend (Cloudflare Workers)
 **Worker Entry:** `apps/worker/src/index.ts`
 **Worker Config:** `apps/worker/wrangler.toml` (minimal, stateless)
 **Endpoints:** `/api/receipt-get` (GET), `/api/receipt-post` (POST), `/api/relay` (POST), `/api/silent-post` (POST)

## 4. Patterns & Conventions
 **Naming:** Prefix Cloudflare resources/secrets with `apt-anet-integration`
- **Content Structure:**
	- All method docs, guides, API examples, AI prompts, and diagrams are organized under `src/content/<method>/` as markdown files.
 
 Never expose credentials or sensitive data in client code
 Enforce PCI boundaries in code and docs
 Log only non-sensitive data
 Backend is stateless: no persistent storage, KV, or D1 used
- **API:** All backend calls via `src/lib/api.ts` (no direct DB from client)
- **Prompts:** Markdown/JSON in `src/content/`, parsed and rendered in UI

## 5. Security & Compliance
- Never expose credentials or sensitive data in client code
- Enforce PCI boundaries in code and docs
- Log only non-sensitive data

---
For new contributors: Start with `README.md`, then review `ARCHITECTURE.md` and `STYLEGUIDE.md` for project patterns and best practices. Use this file as a quick index to important files and conventions.

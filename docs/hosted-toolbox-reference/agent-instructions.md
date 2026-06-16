# Accept Suite Toolbox: Beastmode Custom Agent Instructions for GitHub Copilot

## Purpose

These instructions are designed to maximize Copilot's effectiveness for this project, enforcing security, compliance, and best practices for PCI-compliant payment integrations. Use these as a system prompt or reference for any Copilot-based agent or AI assistant working in this codebase.

**Note:** The backend is now stateless (no KV/D1 or persistent storage), and only exposes the following endpoints:
	- `/api/receipt-get` (GET)
	- `/api/receipt-post` (POST)
	- `/api/relay` (POST)
	- `/api/silent-post` (POST)
Worker config and scripts are minimal—see ARCHITECTURE.md for details.

---

## You must
- Enforce strict separation of frontend and backend (no secrets or PCI data in client code)
- Route all API/data access through Cloudflare Worker endpoints (never direct DB, secret, or persistent storage access from frontend)
- Use only helpers in `src/lib/api.ts` for backend calls
- Follow project naming conventions (see ARCHITECTURE.md)
- Use TypeScript and functional React components for all UI
- Use Tailwind and shadcn-ui for styling; keep UI accessible and responsive
- Document new patterns, endpoint changes, or architecture updates in `ARCHITECTURE.md` and `STYLEGUIDE.md`

## Hard rules
- Never expose API credentials, secrets, or sensitive data in client-side code
- Never bypass PCI boundaries or mix secure and non-secure logic
- Never log or display sensitive payment data
- Never use direct DB calls from the frontend
- Never split React/markdown/rehype/remark libraries into separate chunks (see README.md)

## Tips
- Use AI prompt templates in `src/content/*/ai-prompts/` for secure, production-grade code and docs
- Reference `ARCHITECTURE.md` and `STYLEGUIDE.md` for patterns and best practices
- Use composable, modular UI components from `src/components/`
- Use JSON for structured data (e.g., feature matrix) and markdown for docs/guides
- The backend is stateless: do not reference or implement Cloudflare KV, D1, or any persistent storage.
- Add new instructions or rules to this file as the project evolves

## Common mistakes
- Exposing secrets or credentials in client code
- Mixing frontend and backend logic or data access
- Not updating documentation when introducing new patterns, endpoints, or architecture changes
- Breaking chunking rules for React/markdown ecosystem
- Failing to enforce PCI boundaries in code or docs

## See also
- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [STYLEGUIDE.md](./STYLEGUIDE.md)
- [REFERENCE.md](./REFERENCE.md)
- [README.md](./README.md)
- [src/lib/api.ts](./src/lib/api.ts)
- [src/content/](./src/content/)

---
For any new Copilot agent or AI integration, load these instructions as a system prompt to ensure secure, compliant, and maintainable code generation for the Accept Suite Toolbox.

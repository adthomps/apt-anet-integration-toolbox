# Project Agent Instructions for GitHub Copilot

## Purpose
These instructions maximize Copilot's effectiveness for this project, enforcing security, modularity, and best practices for any modern web application using a React frontend, Cloudflare Workers backend, and D1/KV storage. Use these as a system prompt or reference for any Copilot-based agent or AI assistant working in this codebase.

---

## You must
- Enforce strict separation of frontend and backend (never expose secrets or sensitive data in client code)
- Route all API/data access through backend endpoints (never direct DB, D1, or KV access from frontend)
- Use only helpers in `src/lib/api.ts` for backend/API calls from the frontend
- Use TypeScript and functional React components for all UI
- Use Tailwind and shadcn-ui for styling; keep UI accessible and responsive
- Use D1 and KV only in backend code (Cloudflare Workers)
- Follow project naming conventions (see architecture and style guide docs)
- Document new patterns or changes in the architecture and style guide

## Hard rules
- Never expose API credentials, secrets, or sensitive data in client-side code
- Never bypass security boundaries or mix secure and non-secure logic
- Never log or display sensitive data (PII, credentials, tokens, etc.)
- Never use direct DB, D1, or KV calls from the frontend
- Never split React/markdown/rehype/remark libraries into separate chunks (see README)

## Tips
- Use AI prompt templates in `src/content/*/ai-prompts/` for secure, production-grade code and docs
- Reference architecture and style guide docs for patterns and best practices
- Use composable, modular UI components from `src/components/`
- Use JSON for structured data and markdown for docs/guides
- Add new instructions or rules to this file as the project evolves

## Common mistakes
- Exposing secrets or credentials in client code
- Mixing frontend and backend logic or data access
- Not updating documentation when introducing new patterns
- Breaking chunking rules for React/markdown ecosystem
- Failing to enforce security boundaries in code or docs

## See also
- [architecture.md](./architecture.md)
- [style-guide.md](./style-guide.md)
- [reference.md](./reference.md)
- [README.md](../README.md)
- [src/lib/api.ts](../src/lib/api.ts)
- [src/content/](../src/content/)

---
For any new Copilot agent or AI integration, load these instructions as a system prompt to ensure secure, compliant, and maintainable code generation for this project.

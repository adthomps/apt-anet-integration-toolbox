# Cloudflare React Hono

Review or implement React, Vite, Hono, and Cloudflare Pages/Workers architecture.

Use this prompt in GitHub Copilot Chat when a task needs the equivalent of the
Codex `cloudflare-react-hono` skill. This repo uses `AGENTS.md` as the active
Codex instruction surface, so this prompt carries portable operating
instructions for Copilot.

## Instructions

1. Inspect React/Vite entry points, Worker entry points, Hono routes, middleware, package scripts, and `wrangler.toml`.
2. Map static frontend responsibilities to Pages or static hosting.
3. Map dynamic behavior to Worker routes, preferably `/api` routes where appropriate.
4. Check Hono error handling, request validation, response shapes, CORS, and tests.
5. Keep bindings explicit and secrets out of source code.
6. Recommend D1, KV, or R2 only when the data model requires them.

## Output

Return implementation notes, architecture findings, changed files or proposed files, preserved behavior, validation commands, deployment risks, and docs updates.

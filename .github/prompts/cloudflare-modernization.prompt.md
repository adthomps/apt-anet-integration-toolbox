# Cloudflare Modernization

Plan or review a staged modernization toward Cloudflare without unnecessary platform complexity.

Use this prompt in GitHub Copilot Chat when a task needs the equivalent of the
Codex `cloudflare-modernization` skill. This repo uses `AGENTS.md` as the
active Codex instruction surface, so this prompt carries portable operating
instructions for Copilot.

## Instructions

1. Inspect frontend, Worker/API routes, build scripts, deployment docs, `wrangler.toml`, bindings, secrets assumptions, and tests.
2. Identify the current runtime and the smallest Cloudflare target that preserves behavior.
3. Separate static frontend behavior from dynamic Worker behavior.
4. Recommend Hono, D1, KV, R2, Pages, or Workers only where current behavior justifies them.
5. Document migration risks before edits.
6. Do not make file changes until the staged plan is reviewed.

## Output

Return current architecture, target architecture, staged plan, services justified, services not needed, validation commands, migration risks, and rollback notes.

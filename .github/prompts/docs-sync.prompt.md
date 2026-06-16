# Docs Sync

Sync documentation with code, setup, deployment, or API behavior.

Use this prompt in GitHub Copilot Chat when a task needs the equivalent of the
Codex `docs-sync` skill. This repo uses `AGENTS.md` as the active Codex
instruction surface, so this prompt carries portable operating instructions for
Copilot.

## Instructions

1. Compare code, config, scripts, tests, and current docs for the requested scope.
2. Update docs only where behavior, setup, commands, API contracts, deployment, integrations, or user workflows are stale.
3. Preserve project-specific context in `docs/project-context.md`.
4. Remove or correct stale instructions rather than duplicating them.
5. Mark unverified commands for owner review instead of presenting them as fact.

## Output

Summarize docs changed, source evidence used, commands verified, and remaining owner-review items.

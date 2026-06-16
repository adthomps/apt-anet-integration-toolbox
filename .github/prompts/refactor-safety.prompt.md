# Refactor Safety

Refactor code while preserving behavior and minimizing regression risk.

Use this prompt in GitHub Copilot Chat when a task needs the equivalent of the
Codex `refactor-safety` skill. This repo uses `AGENTS.md` as the active Codex
instruction surface, so this prompt carries portable operating instructions for
Copilot.

## Instructions

1. Identify the behavior that must be preserved before editing.
2. Read existing tests, call sites, public contracts, configuration, and docs for the scoped area.
3. Prefer small mechanical changes with clear validation over broad redesigns.
4. Add or update focused regression tests when behavior is shared, subtle, or user-facing.
5. Document migration risks, rollback path, and validation commands.

## Output

Return preserved behavior, changed files, regression risks, tests added or needed, commands run, and remaining follow-up work.

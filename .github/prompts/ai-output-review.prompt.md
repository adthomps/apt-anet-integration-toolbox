# AI Output Review

Audit generated code, docs, plans, or agent output for unsupported claims and unsafe assumptions.

Use this prompt in GitHub Copilot Chat when a task needs the equivalent of the
Codex `ai-output-review` skill. This repo uses `AGENTS.md` as the active Codex
instruction surface, so this prompt carries portable operating instructions for
Copilot.

## Instructions

1. Identify claims, recommendations, generated edits, commands, and assumptions in the supplied output or current diff.
2. Check each important claim against repository files, documented behavior, tests, or explicit user input.
3. Flag unsupported claims, risky shortcuts, stale guidance, secret exposure, and unverified commands.
4. Separate confirmed issues from assumptions and owner-review items.
5. Prefer small corrective edits or clearer caveats over broad rewrites.

## Output

Return findings first, ordered by severity. Include the claim or file, evidence checked, risk, recommended correction, and any validation command or owner-review item.

# UX Review

Review user workflows, UI states, responsive behavior, accessibility, or product intent.

Use this prompt in GitHub Copilot Chat when a task needs the equivalent of the
Codex `ux-review` skill. This repo uses `AGENTS.md` as the active Codex
instruction surface, so this prompt carries portable operating instructions for
Copilot.

## Instructions

1. Inspect the user flow, visible states, route structure, copy, accessibility affordances, and responsive behavior.
2. Evaluate whether the UI supports the user's intent with clear feedback, recoverability, and efficient workflows.
3. Check empty, loading, error, success, disabled, and permission states where relevant.
4. Avoid cosmetic-only recommendations unless they affect comprehension, trust, or task completion.
5. Tie findings to concrete UI files, routes, or screenshots when available.

## Output

Return findings first, ordered by user impact, followed by workflow risks, accessibility gaps, suggested fixes, and validation steps.

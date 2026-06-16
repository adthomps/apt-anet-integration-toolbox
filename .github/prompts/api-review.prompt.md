# API Review

Review the scoped API change or API surface.

Use this prompt in GitHub Copilot Chat when a task needs the equivalent of the
Codex `api-review` skill. This repo uses `AGENTS.md` as the active Codex
instruction surface, so this prompt carries portable operating instructions for
Copilot.

## Instructions

1. Inspect route handlers, schemas, tests, docs, and configuration related to the requested scope.
2. Check contract consistency, auth boundaries, validation, status codes, error shape, idempotency, webhook safety, observability, and documentation drift.
3. Treat security, secret handling, payment data, webhook verification, and production behavior as high priority.
4. Do not suggest broad refactors unless they are required to fix a concrete risk.

## Output

Return findings first, ordered by severity. For each finding include file or route, problem, risk, suggested fix, and test or validation command. Then list open questions and documentation gaps.

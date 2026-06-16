# APT Readiness Audit

Score a repository for readiness across APT alignment, architecture, documentation, UX, API, testing, Cloudflare, and maintainability.

Use this prompt in GitHub Copilot Chat when a task needs the equivalent of the
Codex `apt-readiness-audit` skill. This repo uses `AGENTS.md` as the active
Codex instruction surface, so this prompt carries portable operating
instructions for Copilot.

## Instructions

1. Read `docs/project-context.md`, `AGENTS.md`, setup docs, package scripts, tests, deployment files, and key app entry points.
2. Score readiness categories with evidence from files or commands.
3. Distinguish release-blocking issues from improvement opportunities.
4. Recommend profile additions or documentation updates when useful.
5. Do not assume a target architecture that is not supported by the current repo.

## Output

Return a scorecard, top risks, evidence, recommended fixes, validation commands, and follow-up documentation updates.

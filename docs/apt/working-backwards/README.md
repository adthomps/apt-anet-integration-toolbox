---
title: Working Backwards packages
version: v1
last_updated: 2026-10-05
owner: apt-anet-integration-toolbox
status: active
---

# Working Backwards

The Authorize.Net Integration Toolbox plans developer-facing work with the APT Working Backwards method, installed under `.apt/`:

- Method: `.apt/principles/execution/working-backwards.md`
- Domain profile: `.apt/templates/working-backwards/domains/integration-toolbox.md` and `integration-toolbox.rubric.json` (shared with the other integration toolbox)
- Repository profile: [profile.md](./profile.md) and [profile.rubric.json](./profile.rubric.json)
- Personas: [docs/apt/personas/README.md](../personas/README.md)
- Agents: `apt-wb-orchestrator` with the writer sub-agents and the independent `apt-wb-critic`
- Skills: `working-backwards/run-session`, `critic-review`, `package-status`

Do not edit installed copies under `.apt/`; change them in `apt-principles-agents` and sync.

**Stage order:** press release → external FAQ → internal FAQ → requirements → engineering handoff + readiness → implementation.

## When a package is required

See [profile.md](./profile.md#when-a-package-is-required).

## Folder layout

Copy [`_template/`](./_template/) to `<feature-slug>/`.

```
docs/apt/working-backwards/<feature-slug>/
  README.md                 # stage-gate status
  session.json              # profile, repo_profile, persona, rubric_version
  press-release.md
  faq-external.md
  faq-internal.md
  requirements.md
  engineering-handoff.md
  readiness.md
  critic-review.md          # critic only
```

## Sessions

| Slug | Feature | Current stage | Build? |
|---|---|---|---|
| vas-mapping-sync | ANET to VAS mapping synchronization | implementation | Independent PASS |
| visual-experience-modernization | Ordered diagrams and simulated Accept Hosted / Accept.js walkthroughs | implementation handoff | Independent PASS; implementation validation required |
| visualization-backlog-hardening | Mobile guide interaction, measured loading and compatibility/validation follow-ups | local implementation complete | Independent PASS; repository/browser validation PASS; O1/O2/O3 open |

## Independent critic

Run the critic in a new session that did not draft the package, using the `working-backwards/critic-review` skill or the `apt-wb-critic` agent. It writes only `critic-review.md` and `session.json` and scores the base rubric plus the domain and repository overlays.

To enforce independence, enable the installed hook in `.claude/settings.json` and add `.wb-critic.lock` to `.gitignore`:

```json
"hooks": { "PreToolUse": [{ "matcher": "Edit|Write|MultiEdit",
  "hooks": [{ "type": "command", "command": "node .claude/hooks/pretooluse-wb-critic-guard.mjs" }] }] }
```

## Agent rules

- Pause product-facing implementation when the matching package is missing, `NEEDS REVISION`, `BLOCKED`, or not yet `PASS`.
- Scope that does not trace to the press release or FAQ is out of scope until the package is revised.

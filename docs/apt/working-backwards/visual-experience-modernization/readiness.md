---
title: Visualization modernization readiness
version: v1
last_updated: 2026-10-18
owner: apt-anet-integration-toolbox
status: draft
---
# Readiness

This is a build handoff checklist, not a declaration that implementation tests have passed or a deployment approval. Required implementation evidence must be entered in docs/visualizations/implementation.md before completion. Owner for all implementation gates: implementing agent; release/operational deferrals: repository maintainer.

| Area | Gate / evidence required | Current disposition |
| --- | --- | --- |
| Quality/tests | Ordered parser and legacy tests, render fallback/race tests, state transitions and four-second timing; local persona browser smoke in both themes, desktop/375px, keyboard, reduced motion, source/copy/SVG and axe checks; handoff full validation commands including validate:apt | Planned; not claimed complete |
| Security/privacy | Inspect diff: no sensitive inputs/logs, network payment actions, unsafe Mermaid HTML, new API/backend or dependency; educational approval always Simulated | Required before completion |
| Provider source verification | Match each shipped scenario to inspected code or official Hosted/Accept.js/webhook references; labels distinguish implemented versus illustrative; recorded-status lookup may stay pending; unsupported branches excluded | Required before completion; no unlabelled unverified claims permitted |
| Operations/support | Existing hosting only; troubleshooting records method/scenario/step/theme/viewport and reproduction without secrets | Documentation required; new telemetry and paid services excluded |
| Docs | Audit, prioritized backlog, standards, implementation evidence, DESIGN/ARCHITECTURE conventions and source links; unchanged registry/README and VAS mappings | Required before completion |
| Release/rollback | No deploy/publishing, Worker/D1 migration or production smoke in this task; eventual release through maintainer's preview process; rollback by reverting frontend/docs commits and rerunning checks | Explicitly deferred, owner: repository maintainer |
| Live sandbox smoke | Existing live demos unchanged; token/profile smoke script NOT RUN without configured local Worker. These new walkthroughs use local read-only persona smoke with payment/API calls blocked; never substitute a simulation for provider-returned success | Live sandbox smoke deferred, owner: repository maintainer; local walkthrough smoke required |

## Outcome signals and carried items
[OPEN O1 — owner: repository maintainer] Defer instrumentation and comprehension research until post-implementation review. Candidate observable signal is whether a Merchant Integration Developer can identify browser feedback versus recorded server state and asynchronous notification for both methods; baseline and collection design are not known. Review O1 at the first maintainer review after implementation; no numerical improvement or transaction-time claim. This deferral remains visible in the implementation report.

Build can start only after all independent stage PASS verdicts. Product completion cannot be claimed until required implementation gates have actual evidence; passing this planning package does not certify production readiness. Existing warnings/unrelated failures and any inability to run checks must be stated, not silently waived.


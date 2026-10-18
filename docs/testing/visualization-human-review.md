# Visualization human review protocol

Status: prepared for human execution; **no manual screen-reader session or developer comprehension study has been performed**. Owner: repository maintainer. This closes the preparation work only, not the outstanding evidence requirements in the visualization backlog.

Use a local build and the simulated `/diagrams/accepthosted` and `/diagrams/acceptjs` pages. Do not open live demos, enter payment data, submit transactions, or record credentials. Record the commit or working-tree snapshot, date, OS, browser, assistive-technology version, viewport, theme, and tester role. Keep personal participant details out of the repository.

## Manual screen-reader sessions

Run NVDA with Chrome on Windows and VoiceOver with Safari on macOS when those platforms and a reviewer are available. Playwright WebKit is not a substitute for a VoiceOver/Safari session. Automated accessible snapshots and axe results are supporting evidence, not proof that speech output is usable.

1. Navigate by headings to the walkthrough. Confirm the simulation notice and its purpose are discoverable without reading the complete page.
2. Find Scenario, select a different outcome, and confirm the selected scenario, paused state, and first step are understandable. Confirm reset is announced without repeating the entire page.
3. Activate Next, Previous, direct step selection, Play, Pause, and Restart with the keyboard. Confirm current-step announcements follow changes without excessive interruption, focus remains usable, bounds are clear, and playback stops at the end.
4. Switch Overview/Technical without losing the selected step. Open and close Implementation details; confirm endpoint examples are readable as inert text and evidence links have meaningful names.
5. Identify sender, recipient, security boundary, and status without relying on the arrow or color. Confirm the independent notification explanation is separate from playback.
6. Read a static diagram's text alternative. Access Mermaid source, copy, Markdown export, and SVG export. Check table and diagram scrolling using the keyboard; confirm no scroll trap.
7. Repeat representative tasks in both themes, reduced-motion mode, and a narrow viewport. Check visible focus and browser zoom. Record confusing announcements and inaccessible controls with reproduction steps, not just an overall opinion.

Report each observation as Pass / Fail / Not run, with expected speech or interaction, actual observation, impact, and an issue reference. Retest fixes in the same browser/AT pairing. Do not mark the backlog item complete until both intended pairings have evidence or a maintainer explicitly narrows supported scope.

## Merchant integration developer comprehension study (O1)

Recruit representative merchant integration developers through a separately authorized process. This task does not authorize contacting participants. Label recruitment limitations and prior familiarity; do not describe maintainer or agent self-review as customer research. Agree on the tasks, observation format, comparison method, and data retention before beginning. Telemetry is not required.

Use these prompts without giving the answer first:

| Task | Evidence of understanding |
|---|---|
| Explain Accept.js after Receive opaqueData and before Submit the token | Tokenization has returned a token; a charge has not yet been made. |
| Compare Hosted iframe completion and Redirect Continue | A communicator message and navigation differ; neither alone establishes the recorded payment outcome. |
| Explain Recorded status still pending | The result page reads stored status; missing or pending records do not establish a fresh gateway outcome. |
| Respond to Transaction outcome unknown | Review outcome before another attempt; avoid treating a transport failure as a decline or automatically retrying. |
| Explain the independent notification panel | Configured notifications are separate from browser completion; event logging does not implement order fulfillment. |
| Find a relevant implementation detail and its evidence | The developer can locate endpoint/source guidance without treating a simulated example as an executable payment. |

For each task, record the unaided explanation as Correct / Partial / Incorrect / Not attempted, the steps taken, confusion, and assistance offered. Timing may be observed only if the collection method is defined in advance. If comparing the previous static presentation against the walkthrough, use equivalent tasks and report order/familiarity effects. Do not claim a measured improvement from a walkthrough-only session without a comparison baseline.

Summarize findings, sample limitations, and proposed changes with an owner. Reopen Working Backwards requirements when a proposed change alters scope or developer guidance. Keep O1 open until actual sessions are recorded and reviewed.

## Session record template

- Item / pairing / task:
- Date and tested snapshot:
- Environment and accessibility settings:
- Reviewer or anonymized participant role:
- Result: Not run
- Expected behavior or explanation:
- Actual observation:
- Reproduction / assistance / limitations:
- Follow-up owner and issue:
- Retest result:

Current environment: Windows; NVDA was not found in the standard installation locations or command path during discovery. No macOS/VoiceOver session is available here. These observations do not imply that manual coverage passed.

# Visualization standards

## Content and evidence

Keep existing method routes and explanatory Markdown. Each Mermaid fence is an independent visual, in document order, with its surrounding headings and prose. Never discard a block because another appears later. Mermaid source, document Markdown, and per-diagram SVG exports remain available.

Interactive walkthrough definitions live in the web app as typed, local content. Overview and technical views consume the same participants, directed steps, scenarios, and references. Use simulated placeholders only. A token is not a charge, a browser return is not server verification, and an asynchronous notification is not an automatic fulfillment action. Label provider guidance separately from implemented toolbox behavior. Cite local implementation and authoritative provider documentation; do not invent endpoints, response shapes, retry behavior, or guarantees.

## Interaction

Start paused on the first step. Playback advances every four seconds and stops at the last step. Previous, Next, and direct selection pause playback. Restart and scenario changes pause and reset to the first step. Switching detail level preserves the selected step. Leaving the page clears timers. Show a clear beginning, end, participant direction, status label, and next action.

Use the same lightweight React/SVG player for Accept Hosted and Accept.js before adding abstractions. Do not add graph-layout or animation dependencies for linear walkthroughs. Keep Mermaid lazy-loaded; serialize theme initialization and rendering because Mermaid has shared configuration. Ignore stale asynchronous results and provide retry plus readable source on errors.

## Visuals and accessibility

Use canonical APT tokens in both themes. Resolve Mermaid colors from the active theme so exports match the displayed diagram. Use labels and line styles alongside status colors. Solid connections represent the selected request or response; dashed lines identify asynchronous notifications separately from checkout progression. Avoid implying elapsed payment-processing time from the educational playback timer.

Use native buttons, labeled selects, visible focus rings, headings, lists, and expandable technical details. Provide a textual process alternative and restrained live announcements for the selected step. Hide duplicate decorative SVG from assistive technology. On narrow screens, use a vertical step list and stacked inspector; constrain source panels and diagrams to local overflow. Honor reduced motion by removing transition animation; manual controls remain usable. Never autoplay on page load.

## Verification and extension

Test content ordering, multiple fences, state transitions, scenario resets, playback completion, and teardown. Browser checks cover actual light/dark classes, desktop/mobile, keyboard controls, reduced motion, source and export actions, error recovery, and accessibility. Block external requests and payment/API execution in these tests. Record commands and actual results in implementation.md; a planned check is not a pass.

Future flows must include evidence, a readable alternative, and meaningful scenarios before using the shared player. Leave effective static diagrams static. Fullscreen, pan/zoom, more scenarios, and migration comparisons are future opportunities unless the backlog explicitly selects them for implementation.

## Adding or updating a walkthrough

Use `FlowDefinition` from `apps/web/src/lib/flowPlayer.ts` and the existing examples in `apps/web/src/data/flows/`. Give each participant and scenario a stable ID; step IDs must be unique within a scenario. Every step names a valid sender/recipient, title, overview, technical explanation, direction kind, status, and inspected source. Endpoints and redacted examples are optional; examples must say when they are excerpts rather than executable contracts. Keep at least one step per scenario and set `simulated: true`.

Register the definition on the existing method's Diagrams page without changing method membership. Give `FlowWalkthrough` a method-specific key so changing methods resets state. Add the scenario's end/bounds/reset behavior to state and browser coverage. Confirm any provider statement before shipping it. Changing a public method recommendation or expanding methods still requires the repository's Working Backwards gate.

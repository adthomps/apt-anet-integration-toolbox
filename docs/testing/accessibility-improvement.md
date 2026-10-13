# Reproduced improvement and navigation comparison

Review date: 2026-10-12 Pacific. UX and accessibility sub-agents reviewed saved evidence/source; the coordinator reproduced behavior locally. All browser execution retained the pilot's local GET-only boundary, with API and external requests blocked.

## One scoped change: PCI legend semantics

Goal: read the method-badge definitions on Home. The legend previously nested its terms/descriptions below an extra grouping element and decorative SVG. The focused axe check reproduced `definition-list` and `dlitem` failures at desktop/mobile in light/dark. The baseline acceptance run failed in all four environments as expected.

`PciLegend.tsx` now uses direct term/description children in each definition-list group, with the decorative icon inside its term. Existing copy and color tokens are preserved. The change addresses programmatic term/description structure; it does not certify the financial/compliance statements or demonstrate a full assistive-technology user study.

Acceptance ID `TOOLBOX-LEGEND`: focused axe rules return no violations, both groups contain their direct term and description, and both labels remain present. The same 1280px/390px viewport and light/dark theme fixtures are used before and after. Layout screenshots supplement semantic checks, not substitute for them.

| Audit environment | Before candidates | After candidates | Targeted legend rules: before → after |
|---|---:|---:|---|
| Desktop light | 18 | 16 | 2 → 0 |
| Desktop dark | 17 | 15 | 2 → 0 |
| Mobile light | 18 | 16 | 2 → 0 |
| Mobile dark | 17 | 15 | 2 → 0 |

Total candidate observations decreased from 70 to 62. This represents the two fixed rules repeated in four environments, not eight unrelated defects. Before audit: `2026-10-13T04-20-18-598Z-14184`; after audit: `2026-10-13T04-33-05-595Z-73228`. Baseline acceptance: `2026-10-13T04-26-12-509Z-3128`. Final journey/acceptance run: `2026-10-13T04-31-40-695Z-65296`.

## Guide reading beyond arrival

`TOOLBOX-GUIDES` now targets the specific Quickstart card. It verifies that substantive content is absent while collapsed, expands it using keyboard Enter, verifies Prerequisites/Step 1 and rendered example text, scrolls to Go-Live Checklist, and collapses using keyboard Enter. It never executes a payment example. This demonstrates reading access, not comprehension or technical correctness of the guide.

This journey has four counted activations: Overview, Guides, Expand, Collapse. Focus and scrolling are separate operations; the helper's legacy `clicks` field counts both pointer clicks and keyboard activations. Three activations reach the expanded content, with one further activation to close it. Automated duration includes loading/assertions and is not human task time.

## Alternative routes under the same start state

`TOOLBOX-ROUTES` resets to Home, All Methods selected, scroll at top, menu closed and the same theme/viewport before each route. Both must reach the same Feature Matrix heading and table.

| Environment | Inline comparison link | Header navigation |
|---|---|---|
| Desktop, light/dark | 1 pointer click | 1 pointer click |
| Mobile, light/dark | 1 pointer click | 2 pointer clicks: open menu, select Feature Matrix |

Measurements and named steps are attached as `route-comparison.json` in the native report. Only two routes were evaluated; this does not establish the globally shortest route, discoverability, human efficiency or optimal design. A future filtered-method route may add a click while reducing search burden; it remains proposed rather than measured.

## Separate unresolved finding

Expanded Quickstart Collapse cannot reliably receive a pointer click after scrolling through the guide at mobile width. Playwright reproduced intercepting page elements and timed out in both themes; the root cause still needs focused geometry/scroll review. Desktop pointer collapse works.

`TOOLBOX-GUIDE-POINTER` retains this as an explicit mobile known-bug check with a bounded click timeout. An unexpected mobile pass will require review rather than silently clearing the issue. No force click is used. Keyboard success is not evidence that pointer interaction was repaired.

Other candidates remain: light-theme logo contrast, missing main landmarks, heading structure and keyboard access to matrix scroll regions. These need their own scoped acceptance criteria; the first fix does not establish overall APT alignment.

Validation: frontend lint/typecheck/unit tests/build and browser-suite typecheck passed. Compare raw before/after audit reports in Compass; history retains baseline failures and the later passing acceptance results. See [initial review](pilot-review.md) and [pilot operation](playwright-pilot.md).

Final outcome: 22 ordinary passing UI checks and two expected mobile pointer failures tracked as known bugs; all four after-audit captures passed. A historical attempted audit overlapped the fixed-port journey server and was rejected. Compass retains that runner diagnostic; it is an execution attempt, not a product defect. Run the journey and audit commands sequentially to avoid overlap.

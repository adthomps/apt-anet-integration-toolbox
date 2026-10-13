# Initial pilot review — 2026-10-12 Pacific

The local pilot validated three read-only tasks at 1280px/390px in light/dark: find Accept Hosted overview, locate its guides, and reach the feature matrix. All 12 journey checks passed. Navigation clicks were 1, 2 and 1 respectively, recorded through named actions; elapsed test time is not human task time and these routes are not proven optimal.

Four audit captures covered home, overview, guides and feature matrix: 16 page/environment observations. The initial audit produced 70 candidates (18 light, 17 dark, repeated at desktop/mobile). These are per-page/environment observations, not 70 unique confirmed defects. No whole-document horizontal-overflow candidate was recorded.

| Candidate / affected goal | APT connection | Suggested improvement and retest |
|---|---|---|
| Color contrast across reference content | DESIGN.md semantic tokens and readable/scannable intent | Review affected text/surface pairs in actual themes; correct tokens upstream where needed and retest both themes. Do not infer all text fails from candidate totals. |
| Missing main landmarks/uncontained content | Accessible navigation and complete behavior | Inspect the page shell and define its main region; verify landmark navigation and automated checks on all seeded routes. |
| Heading order and definition-list structure | Clear information hierarchy | Review heading levels and term/description markup; preserve visible intent, then verify assistive-technology structure. |
| Keyboard access to scrollable regions | Responsive, understandable navigation | Verify keyboard reachability and scrolling for method navigation/matrix containers before changing focus behavior. Retest narrow view and keyboard use. |
| Repeated generic Overview buttons across method cards | User goal clarity / trustworthy reference surface | Test whether a keyboard or screen-reader user can identify each button's associated method. Consider names that include the method while retaining a compact visible label; this is a review proposal, not an automated failure. |

Review state: automated candidates and proposed improvements; no blanket APT score or production-readiness claim. First Playwright failures came from the pilot's card locator, which was corrected; final journeys passed. Historical failures remain in local reports.

Validation passed: repo lint, typecheck, unit tests, production build, Worker dry-run build, AI-readiness validation and browser-suite typecheck. Existing build warnings concern bundle size/dynamic imports and stale Browserslist data; unit execution emitted warnings but exited successfully. No deployment, payment action or live API call was performed by the browser pilot.

Reports: `reports/<run>/html/index.html`, `playwright-results.json`, and `toolbox-reference--<project>/` findings/inventory/pages/screens. Compass reads them under APT ANet Integration Toolbox. Keep outputs local; suggested locators have not been uniquely verified. See [pilot operation and agent responsibilities](playwright-pilot.md).

Next: have UX/accessibility reviewers reproduce the highest-impact candidates, choose one scoped improvement, add its acceptance check and compare before/after under the same starting state. Expand guide reading beyond arrival, and compare alternative navigation routes before claiming optimality.

Follow-up: [Reproduced improvement and navigation comparison](accessibility-improvement.md) records the scoped legend fix, before/after counts, guide reading and the open mobile pointer issue.

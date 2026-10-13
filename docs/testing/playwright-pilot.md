# Playwright audit pilot

Scope: local reference navigation only. Three journeys find Accept Hosted overview, guides and the feature comparison matrix. Each runs at 1280px/390px in light/dark. The browser permits GET to its fixed localhost origin only; API and external requests are blocked. No Worker, payment, authentication, deployment or publication is exercised.

Commands: `pnpm test:ui` for journeys; `pnpm audit:ui` for four seeded-page inventories and accessibility/layout candidates; `pnpm playwright:install` if Chromium is unavailable. Native HTML, JSON, screenshots and traces remain ignored under `reports/<run>/`. Compass consumes this evidence; it never executes tests.

Named steps record navigation clicks and elapsed test time. Time includes loading and assertions; it is not a human usability timing. Alternate routes, backtracking, mobile menu expansion and optimality require separate evidence. Seed depth is not task click depth. Inventory suggestions do not establish locator uniqueness.

APT review rubric: user intent and goal clarity (DESIGN.md Product Intent); audience clarity and purposeful instructions (DESIGN.md Content Model); understandable errors/empty states; accessibility and responsive navigation; consistent method terminology (registry). Automated candidates are not reviewed APT violations. Document affected task, evidence, relevant local principle/standard, confidence, proposed change and retest for each reviewed finding.

Agent responsibilities: coordinator owns scope/evidence; explorer reviews inventories; journey tester validates task outcomes; UX/APT and accessibility reviewers assess saved evidence; documentation author drafts only supported steps. Parallelize saved-evidence analysis; use isolated browser workers and predictable data for execution. Do not silently broaden scope into payment demos.

Pilot acceptance: three outcomes pass in four environments; evidence is readable in Compass; candidates remain distinct from confirmed issues; first findings have a goal → steps → outcome → improvement → retest trace. Initial consumer contracts use version 1, compatible with existing explorers; no shared engine extraction is required yet.

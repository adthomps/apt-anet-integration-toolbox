# Merchant developers can close mobile guides and inspect compatibility evidence

**Planning announcement, written as if shipped; no completed work or measured customer benefit is claimed. Merchant Integration Developer persona: direction, unvalidated.**

2026-10-18 — The Authorize.Net Integration Toolbox now lets merchant integration developers collapse expanded Quickstart guides with an ordinary mobile pointer click as well as a keyboard. Its existing simulated payment walkthroughs retain their behavior while loading changes, browser checks and reproducible accessibility/research protocols make the remaining limits visible.

## Problem and evidence

PR1. The visualization backlog records a reproduced mobile Quickstart pointer interception, currently retained as expected failure in `tests/browser/guide-pointer.spec.ts`. The workaround is keyboard interaction or avoiding collapse; frequency and customer cost are unknown. The previous release reports initial JavaScript of 1,523.69 kB raw / 419.79 kB gzip, Chromium-only automation, no manual screen-reader review or comprehension study, and outstanding build/test warnings. These are repository observations, not proof of user demand or a production incident. Sources: `docs/visualizations/backlog.md` and `implementation.md`.

## Solution and benefit

PR2. Developers can close the mobile guide without a forced click. Maintainers publish reproducible before/after bundle measurements and a regression budget, run Firefox/WebKit checks where available, and resolve narrowly scoped compatibility-data and test warnings without changing payment behavior. Manual assistive-technology scripts and a comprehension study protocol distinguish planned human validation from actual results. Existing pages and static source remain available; no new feature or payment method is introduced.

“A walkthrough is only useful when its surrounding guide still responds to touch, and a green Chromium run should not stand in for evidence we have not collected.” — repository maintainer, proposed spokesperson wording, not a recorded quote.

“[placeholder — replace with real customer quote] I can close the expanded guide on my phone and see which browsers and assistive technologies have actually been checked.” — Merchant Integration Developer, unvalidated.

## Getting started and boundaries

PR3. Open an existing method Quickstart on a mobile viewport, expand it, read it, and collapse it. Use the existing Accept Hosted and Accept.js simulations; review the implementation evidence for browser coverage and known limits. No credentials or live transaction are needed for these checks. All 15 methods, counterpart mappings, route contracts and PCI/sandbox labels remain unchanged. No runtime dependencies, backend/payment changes, deployment or production claims are in scope.

## Success signals and open items

PR4. Success is removal of the reproduced pointer expected failures after genuine regression passes, reproducible initial-load sizes plus an enforced measured budget, honest browser outcomes, and targeted warning checks. A measured comprehension benefit remains a hypothesis.

- O1 [OPEN - owner: repository maintainer] Recruit representative merchant developers and run the study after reviewing the protocol; no participants or results are fabricated. Review at the first post-implementation maintainer review.
- O2 [OPEN - owner: repository maintainer] Run NVDA/Chrome and VoiceOver/Safari manually on available equipment; otherwise retain explicit unrun records and reproduction steps. Review at the first post-implementation maintainer review.
- O3 [OPEN - owner: repository maintainer] Actual Safari/iOS and unavailable Playwright engines remain separate compatibility evidence; document platform constraints and installation failures in the implementation report.

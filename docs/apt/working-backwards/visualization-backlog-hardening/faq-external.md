# External FAQ: visualization backlog hardening

Source: independently passed `press-release.md`, PR1–PR4. IDs E1–E7 are traceability anchors.

## E1. Why change a guide that already works on desktop?

The mobile pointer regression is reproduced by `tests/browser/guide-pointer.spec.ts`: after expanding and reading Quickstart, a normal Collapse click is intercepted. The fix must preserve keyboard operation and both themes, then remove expected-failure markings only after genuine pointer passes. Existing pages, bookmarks, method tabs and source/download actions remain; no workflow migration or new library is required. Unlike a forced test click, the result must work with ordinary interaction.

## E2. Does a smaller JavaScript entry mean every method instantly loads?

No. Loading is measured in raw and gzip bytes from the production static import graph, with separate requests inspected on Home and method navigation. Splitting must keep ordinary method tabs, source/export and simulated walkthrough controls usable, with accessible loading and recoverable error states. The measured result sets an enforceable regression budget; no speed, bandwidth cost or latency improvement is promised before measurement. There is no new runtime service or fee.

## E3. Can I trust Firefox/WebKit and accessibility claims?

Chromium coverage is the existing baseline; Firefox 155 and WebKit 26.6 now launch in the local environment. The implementation must run existing walkthrough/static diagram checks on all three and publish actual outcomes, including failures. Playwright WebKit is not actual Safari/iOS certification. O3 [OPEN - owner: repository maintainer] Actual Safari/iOS checks remain separate, reviewed at the first post-implementation maintainer review. O2 [OPEN - owner: repository maintainer] NVDA/Chrome and VoiceOver/Safari require manual execution; protocols and explicitly unrun records are deliverables when equipment/operator are unavailable. Automated axe cannot replace them.

## E4. Does this change PCI scope or require my sandbox keys?

No PCI eligibility or SAQ claim changes. Existing method-specific PCI/sandbox guidance remains authoritative within this toolbox; this frontend hardening does not certify a merchant integration. All browser regression tests block external payment/API execution; use no credentials, plaintext cardholder data or live transactions. Existing sandbox setup and credentials remain in each guide and unchanged Worker secret configuration. Time to a first sandbox transaction is unmeasured and not improved by claim here.

## E5. Will payment failures, webhooks or migration advice change?

No. Existing error envelopes, demos, recorded outcomes and asynchronous notification explanations retain their semantics. Simulated steps are never provider success or fulfillment evidence. All 15 method names, VAS counterpart pairs and catalog statuses stay unchanged; there is no required migration or sibling mapping update. Legacy SIM/DPM/NVP guidance and payment/security semantic review remain deferred under V08, not implicitly approved by this work.

## E6. What happens when loading fails, and who supports a regression?

Keep an explicit loading message and a recoverable error/retry or reload path for lazy page failure. Maintain source access and diagram error alternatives. Maintainers triage a report containing route, viewport, browser/version, theme and reproduction steps without credentials. Local rollback restores the affected code changes; deployment remains outside scope. Existing static sources are the alternative when interactive rendering is unavailable.

## E7. Are comprehension benefits supported by research?

Not yet. O1 [OPEN - owner: repository maintainer] Deliver a protocol with developer tasks about tokenization versus charging, browser return versus recorded outcome, and notification logging versus fulfillment, then recruit and run it after protocol review. Record consent, anonymous task outcomes, observed confusion and limitations; add no telemetry by default. First post-implementation maintainer review owns recruitment and scheduling. Protocol completion is not a completed study or evidence of improvement.

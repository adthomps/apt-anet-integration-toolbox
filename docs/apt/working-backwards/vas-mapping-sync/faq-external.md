# External FAQ

## E1: Does Yes mean I can deploy the same ANET workflow?
No. Yes/No records owner-provided SMB product support, explicitly to verify. API parity, merchant entitlement and catalog readiness remain independent. AcceptJS keeps Microform primary and Unified Checkout alternate; CIM profiles map to TMS, while Unified Checkout only collects cards.

## E2: Can I rely on the SAQ A label to reduce compliance work?
No. PCI labels remain to verify independently of SMB support. No new compliance determination is made.

## E3: Where are credentials, a first transaction and failure handling?
This is static guidance with no demos or provider calls. Browsing requires no credentials; time to first sandbox transaction is not measured. Future implementations use sandbox credentials in Worker secrets, never client code or the repository, and never plaintext card data. Webhooks are a migration target, not an implemented or verified error recovery contract.

## E4: Why retain unsupported matches or products with no target?
Non-SMB structural matches are separated from SMB recommendations. No support, no mapping yet, and no ANET counterpart mean different things. Additional product rows do not promise a plugin implementation. Shopify → Shopify and other installation targets remain to verify.

The approved owner rows list Capture Only, File Upload, QuickBooks Download/Report, Verified Merchant Seal and VPOS Windows as No support. ECC/Unlinked Credit maps to Standalone Credit; mPOS, OpenCart, Shopify and Virtual Terminal map to their named VAS products. PrestaShop and Adobe have No ANET counterpart. mPOS and commerce migrations require new install/setup. Each supplied decision remains to verify.

## E5: What changes in cost, data or workflow versus the old map?
No new backend resources, telemetry, credentials or personal data are introduced. Local browsing and existing deployment costs are unchanged. The change helps selection without migrating payments, subscriptions or profiles; vendor pricing remains outside this release.

## E6: Why does the structural reference section still point legacy ANET users to unsupported VAS methods?
Owner correction, 2026-10-11: replace that map section with Migration targets for legacy ANET methods. SIM and Accept Hosted move to Unified Checkout; DPM moves to Microform primarily or Unified Checkout as an alternate when the form need not be kept; SOAP and AIM/NVP move to REST Payments API; Silent Post moves to Webhooks. Derive those six rows from the supported registry counterparts. Non-SMB VAS methods stay in the feature matrix and registry, but are not migration destinations in this section. Evidence and catalog readiness remain unchanged. This correction supersedes E4's instruction to show unsupported structural matches on the map.

## E7: Will the toolbox offer Secure Acceptance or Simple Order API?
No. Subsequent owner instruction explicitly removes all Secure Acceptance versions and Simple Order API from this toolbox's offered scope. Remove Secure Acceptance Hosted Checkout, Silent Order POST, Merchant POST and Simple Order API registrations and content. The toolbox has 13 remaining methods. Existing generic URLs for removed method IDs show Method not found or the route's existing missing-content state, without redirecting users into another payment flow. Keep the six migration destinations from E6; remove obsolete structural counterparts rather than offering these methods. This supersedes all earlier instructions to retain the four reference methods. Preserve historical decision/review records. ANET mirror entries and obsolete reverse counterparts require a separate owned sibling follow-up; VAS-only scope remains.


## ANET synchronization scope (2026-10-11)

The owner now explicitly requests syncing these mappings in the ANET toolbox. This package targets the Merchant Integration Developer (developer) and Platform Developer (isv), using integration-toolbox@1.0.0 and the ANET repository profile@1.0.0, base rubric 1.1.0. Earlier VAS-only/sibling-deferred wording above is superseded for reverse mappings only. The authoritative input is the owner's instructions and the reviewed VAS 13-method registry, not proof of provider entitlement.

S1: Preserve all 15 ANET registry methods, demos, Worker endpoints, PCI labels and secrets boundaries. Sync reverse pairs and the 13-name VAS mirror exactly: SIM/Accept Hosted → Unified Checkout; DPM → Microform primary and Unified Checkout alternate; SOAP/AIM NVP → REST Payments API; Silent Post → Webhooks primary. Remove the four obsolete Secure Acceptance/Simple Order references from current counterpart options. AcceptJS alternatives and CIM profile-storage versus card-capture distinctions remain. OAuth and Medusa remain unmapped.

S2: Add a static /vas-map route and desktop/mobile navigation using the ANET registry counterparts; per-method cards and map say VAS, with SMB Support Yes owner-provided and evidence To verify shown separately. Mirror remaining catalog statuses without promotion; show no catalog mapping linked where absent. Include other product and 12 additional mapping-only rows from VAS; distinguish No support, No mapping yet, No ANET counterpart and new install/setup. Product-only rows have no integration links. External method links use the existing optional VITE_VAS_TOOLBOX_URL; unset renders plain names. Add the supplied Visa SMB resource labeled unverified.

S3: Validate exact reverse pairs and product parity, unchanged 15/13 memberships, unknown fallbacks, rendered navigation/table semantics, no obsolete targets and separate evidence/readiness. Run ANET lint, typecheck, test, build (includes Worker), check:design and validate:ai, plus VAS check:alignment unchanged. Update both repositories' guidance and package indexes. Stop on unexpected alignment errors, unsupported targets or runtime changes. Rollback reverts only this static change set. No deployment or migrations; browser rerun remains deferred following the owner's earlier browser approval rejection. Local provider smoke suite is inapplicable because no demo/Worker behavior changes; static rendering tests and build cover this surface.

Nonfunctional: static data only (performance); no payment/credential processing or telemetry (security/privacy); existing routes preserved and missing mappings explicit (reliability); semantic table headings, keyboard links and horizontal overflow (accessibility); validation output, no tracking (observability); no new services/dependencies (cost/scale).

Open items: catalog maintainer owns SIM hosted-checkout applicability and Silent Post events applicability; preserve Conditional/Unverified readiness. Authoritative SMB/evidence review and product entitlement remain repository-maintainer follow-up. Usage research and time-to-first-sandbox-transaction signals are deferred to a future runtime phase; no claim of measured improvement. Readiness owner repository maintainer verifies all checks, can revert static files; deployment/rollback infrastructure and D1 checks are unchanged/inapplicable.

Traceability: S1 follows owner correction/removal and sync request; S2 follows owner's supplied matrix/product map and sync request; S3 follows both toolbox profiles. Each increment has its validation and stop condition above. Customer benefit hypothesis: a developer can find the same supported target from either toolbox without choosing an obsolete reference. No migration completion or first transaction time is promised. Sandbox setup, credentials, error handling and webhook execution stay in existing guides; this planning map executes no transactions.

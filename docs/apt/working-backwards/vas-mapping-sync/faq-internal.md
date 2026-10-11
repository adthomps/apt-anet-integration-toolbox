# Internal FAQ

## I1 Engineering: How do we prevent claims from becoming accidentally verified?
Replace overloaded availability with SMB support yes/no/unknown, evidence verified/to-verify, and independent PCI verification. All supplied support decisions start to verify. All 17 existing methods remain. The supplied https://www.visaacceptance.com/en-us/acceptance-smb.html is a resource, not verified evidence: it was inaccessible during planning. Preserve real provider URLs and technical names. Former Enterprise reference entries become VAS non-SMB references, never SMB facts established by broader documentation.

## I2 Engineering: What happens to sibling and catalog alignment?
Catalog statuses remain unchanged. Owner-approved SIM → Unified Checkout and Silent Post → Webhooks override existing counterpart choices. [OPEN — owner: repository maintainer] Update ANET reverse mappings in a follow-up; this VAS-only phase must report alignment failures without weakening checks. [OPEN — owner: migration catalog maintainer] Review whether SIM needs an explicit hosted-checkout mapping and Silent Post the callbacks mapping; keep existing catalog entries and readiness until that review. Package carries these exact changes and owner direction as its source; no supported catalog status is inferred. The user explicitly deferred sibling changes in the approved plan.

## I3 Leadership: What is the value and evidence quality?
Owner direction supports reducing terminology ambiguity; broader developer demand is a hypothesis. Outcome is correct target selection with uncertainty visible. No new business model or payment execution is added. [OPEN — owner: repository maintainer] Defer usage research and telemetry until a separate release; review manual selection results at implementation acceptance.

## I4 Compliance and operations: Can this change expose payment data or add Cloudflare costs?
No provider integrations or resources are added. Sandbox-only future flows, no plaintext card data, and secrets outside browser/repository remain required. Static tables use existing components. Repository maintainer owns source rechecks when provider documentation changes. Build waits for independent critic PASS; deployment is outside scope.


## ANET synchronization scope (2026-10-11)

The owner now explicitly requests syncing these mappings in the ANET toolbox. This package targets the Merchant Integration Developer (developer) and Platform Developer (isv), using integration-toolbox@1.0.0 and the ANET repository profile@1.0.0, base rubric 1.1.0. Earlier VAS-only/sibling-deferred wording above is superseded for reverse mappings only. The authoritative input is the owner's instructions and the reviewed VAS 13-method registry, not proof of provider entitlement.

S1: Preserve all 15 ANET registry methods, demos, Worker endpoints, PCI labels and secrets boundaries. Sync reverse pairs and the 13-name VAS mirror exactly: SIM/Accept Hosted → Unified Checkout; DPM → Microform primary and Unified Checkout alternate; SOAP/AIM NVP → REST Payments API; Silent Post → Webhooks primary. Remove the four obsolete Secure Acceptance/Simple Order references from current counterpart options. AcceptJS alternatives and CIM profile-storage versus card-capture distinctions remain. OAuth and Medusa remain unmapped.

S2: Add a static /vas-map route and desktop/mobile navigation using the ANET registry counterparts; per-method cards and map say VAS, with SMB Support Yes owner-provided and evidence To verify shown separately. Mirror remaining catalog statuses without promotion; show no catalog mapping linked where absent. Include other product and 12 additional mapping-only rows from VAS; distinguish No support, No mapping yet, No ANET counterpart and new install/setup. Product-only rows have no integration links. External method links use the existing optional VITE_VAS_TOOLBOX_URL; unset renders plain names. Add the supplied Visa SMB resource labeled unverified.

S3: Validate exact reverse pairs and product parity, unchanged 15/13 memberships, unknown fallbacks, rendered navigation/table semantics, no obsolete targets and separate evidence/readiness. Run ANET lint, typecheck, test, build (includes Worker), check:design and validate:ai, plus VAS check:alignment unchanged. Update both repositories' guidance and package indexes. Stop on unexpected alignment errors, unsupported targets or runtime changes. Rollback reverts only this static change set. No deployment or migrations; browser rerun remains deferred following the owner's earlier browser approval rejection. Local provider smoke suite is inapplicable because no demo/Worker behavior changes; static rendering tests and build cover this surface.

Nonfunctional: static data only (performance); no payment/credential processing or telemetry (security/privacy); existing routes preserved and missing mappings explicit (reliability); semantic table headings, keyboard links and horizontal overflow (accessibility); validation output, no tracking (observability); no new services/dependencies (cost/scale).

Open items: catalog maintainer owns SIM hosted-checkout applicability and Silent Post events applicability; preserve Conditional/Unverified readiness. Authoritative SMB/evidence review and product entitlement remain repository-maintainer follow-up. Usage research and time-to-first-sandbox-transaction signals are deferred to a future runtime phase; no claim of measured improvement. Readiness owner repository maintainer verifies all checks, can revert static files; deployment/rollback infrastructure and D1 checks are unchanged/inapplicable.

Traceability: S1 follows owner correction/removal and sync request; S2 follows owner's supplied matrix/product map and sync request; S3 follows both toolbox profiles. Each increment has its validation and stop condition above. Customer benefit hypothesis: a developer can find the same supported target from either toolbox without choosing an obsolete reference. No migration completion or first transaction time is promised. Sandbox setup, credentials, error handling and webhook execution stay in existing guides; this planning map executes no transactions.

## I5: ANET legacy restrictions

SIM, DPM and NVP API are documented for reference and migration only and are not recommended for new builds. The map describes migration destinations; it adds no legacy build guidance.

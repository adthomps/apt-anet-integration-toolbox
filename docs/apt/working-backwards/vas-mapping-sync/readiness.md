# Readiness

Implementation readiness requires independent critic PASS; release acceptance still requires recorded checks after code.

- Quality/tests: implementation agent owns required command results and desktop/mobile/keyboard navigation checks; pending implementation, not claimed passed.
- Security/privacy: static metadata only; no provider calls, credentials, plaintext card data or new telemetry. Implementation agent verifies diff.
- Operations/support: no deployment or new Cloudflare resources. Repository maintainer owns evidence upkeep and the deferred sibling/catalog follow-up in internal FAQ I2.
- Docs: implementation agent updates method-map, product context, architecture/design and active repository guidance; unverified support and PCI claims stay labeled. Existing draft guides remain placeholders; this is not a verified-guide release.
- Release/rollback: no deployment planned; revert change set if acceptance fails. Coordinated sibling readiness is explicitly deferred to repository and catalog maintainers.
- Outcome signals: at acceptance, manually confirm AcceptJS and Accept Hosted target selection and visible evidence/PCI uncertainty. Repository maintainer owns later user research/usage measurement, explicitly deferred per I3. No first sandbox transaction is promised or measured.


## ANET synchronization scope (2026-10-11)

The owner now explicitly requests syncing these mappings in the ANET toolbox. This package targets the Merchant Integration Developer (developer) and Platform Developer (isv), using integration-toolbox@1.0.0 and the ANET repository profile@1.0.0, base rubric 1.1.0. Earlier VAS-only/sibling-deferred wording above is superseded for reverse mappings only. The authoritative input is the owner's instructions and the reviewed VAS 13-method registry, not proof of provider entitlement.

S1: Preserve all 15 ANET registry methods, demos, Worker endpoints, PCI labels and secrets boundaries. Sync reverse pairs and the 13-name VAS mirror exactly: SIM/Accept Hosted → Unified Checkout; DPM → Microform primary and Unified Checkout alternate; SOAP/AIM NVP → REST Payments API; Silent Post → Webhooks primary. Remove the four obsolete Secure Acceptance/Simple Order references from current counterpart options. AcceptJS alternatives and CIM profile-storage versus card-capture distinctions remain. OAuth and Medusa remain unmapped.

S2: Add a static /vas-map route and desktop/mobile navigation using the ANET registry counterparts; per-method cards and map say VAS, with SMB Support Yes owner-provided and evidence To verify shown separately. Mirror remaining catalog statuses without promotion; show no catalog mapping linked where absent. Include other product and 12 additional mapping-only rows from VAS; distinguish No support, No mapping yet, No ANET counterpart and new install/setup. Product-only rows have no integration links. External method links use the existing optional VITE_VAS_TOOLBOX_URL; unset renders plain names. Add the supplied Visa SMB resource labeled unverified.

S3: Validate exact reverse pairs and product parity, unchanged 15/13 memberships, unknown fallbacks, rendered navigation/table semantics, no obsolete targets and separate evidence/readiness. Run ANET lint, typecheck, test, build (includes Worker), check:design and validate:ai, plus VAS check:alignment unchanged. Update both repositories' guidance and package indexes. Stop on unexpected alignment errors, unsupported targets or runtime changes. Rollback reverts only this static change set. No deployment or migrations; browser rerun remains deferred following the owner's earlier browser approval rejection. Local provider smoke suite is inapplicable because no demo/Worker behavior changes; static rendering tests and build cover this surface.

Nonfunctional: static data only (performance); no payment/credential processing or telemetry (security/privacy); existing routes preserved and missing mappings explicit (reliability); semantic table headings, keyboard links and horizontal overflow (accessibility); validation output, no tracking (observability); no new services/dependencies (cost/scale).

Open items: catalog maintainer owns SIM hosted-checkout applicability and Silent Post events applicability; preserve Conditional/Unverified readiness. Authoritative SMB/evidence review and product entitlement remain repository-maintainer follow-up. Usage research and time-to-first-sandbox-transaction signals are deferred to a future runtime phase; no claim of measured improvement. Readiness owner repository maintainer verifies all checks, can revert static files; deployment/rollback infrastructure and D1 checks are unchanged/inapplicable.

Traceability: S1 follows owner correction/removal and sync request; S2 follows owner's supplied matrix/product map and sync request; S3 follows both toolbox profiles. Each increment has its validation and stop condition above. Customer benefit hypothesis: a developer can find the same supported target from either toolbox without choosing an obsolete reference. No migration completion or first transaction time is promised. Sandbox setup, credentials, error handling and webhook execution stay in existing guides; this planning map executes no transactions.

## Verification, 2026-10-11

PASS: ANET lint, typecheck, test (13 web tests including five new mapping/rendering/link/parity scenarios; Worker suite passes), build (web and Worker dry-run), check:design and validate:ai (8 required and 8 recommended). VAS check:alignment PASS: 13 methods, exact counterpart pairs, mirrors and unchanged catalog statuses. git diff --check PASS. No payment runtime source changed. Browser rerun remains deferred after earlier declined approval; rendering tests verify semantic table/overflow/navigation/link structures, not live mobile or keyboard behavior. Nonblocking SSR router and Vitest WebSocket warnings occurred; build retains Browserslist, mixed import and large chunk warnings. No deployment.

# Accept Suite stabilization evidence — 2026-10-03

This is an engineering checkpoint, not completed sandbox acceptance. No live gateway action was executed in this pass. The user-owned untracked project-identity document was preserved.

| Scenario | Source | Evidence | Outstanding |
| --- | --- | --- | --- |
| Accept.js / Accept UI backend | apps/worker/src/routes/processPayment.js | Transaction-level normalization; unknown transport outcomes; positive decimal amounts; production debug suppression; allowlisted gateway response | Live approval/decline, independent status review |
| Accept.js | apps/web/src/components/AcceptJSForm.tsx | Card-field clearing, immediate token consumption and duplicate-click guard; page rendered locally with disabled gateway actions | Mocked browser flow and real library tokenization |
| Accept UI | apps/web/src/components/AcceptUIForm.tsx | Consumed-token handling, duplicate-click guard, unknown/held review lock | Modal cancellation/reopen and callback lifecycle browser tests |
| Hosted return | apps/web/src/pages/PaymentResult.tsx | URL claims start pending; server lookup required | Redirect/lightbox/iframe complete browser flows, communicator compatibility |
| Accept Customer | apps/web/src/components/AcceptCustomerForm.tsx; apps/worker/src/routes/acceptCustomer.js | Origin/source checks; no credential-bearing debug echo; create-profile success regression | Hosted add/edit/delete, verified refresh and saved-profile charge |
| Smoke scripts | scripts/smoke-accept-hosted.ps1; scripts/smoke-customer-profile-flow.ps1; scripts/smoke-hosted-profile-token.ps1 | Sandbox preflight/body routing, nested response envelope, fixture ID propagation, suppressed raw errors | Real sandbox execution |

Validation: Worker suite passed after changes (60 tests); typecheck and web/Worker dry-run build passed. Lint passed before the last focused edits and is rerun at final validation. Build warns about existing large bundles and stale Browserslist data. Local frontend used localhost Worker configuration; without a Worker, Accept.js displayed Failed to fetch and correctly disabled tokenization. No successful browser payment is claimed.

## Remaining acceptance procedure

Start the local Worker with sandbox-only credentials and local bindings, then the web app with VITE_API_BASE pointing to that Worker. Inspect resolved sandbox routing before any gateway operation. Exercise JS tokenization, UI callback/cancellation, Hosted redirect/lightbox/iframe and Customer add/edit/delete/charge separately. Record timestamp, method, scenario, environment, safe result codes, pass/fail/skipped and gateway verification. Do not save tokens or customer data. A token or browser return never establishes approval. Induced timeouts remain labeled fault injection.

The toolbox accepts operator-entered demo amounts; it is not an order-pricing authority. Frontend submission guards are not durable server idempotency and do not survive reloads. Unknown or held outcomes require merchant review before another attempt. No integration is yet promoted to migration-ready based on this checkpoint.

## Follow-up — 2026-10-03

- Closed a credential leak the first pass missed: with `debug: true`, failed `get-customer-profile`, `get-hosted-profile-token` and `accept-hosted-token` calls returned the gateway request including `merchantAuthentication.transactionKey`. Failure debug output now carries result and message codes only (Customer) or the redacted request (Hosted). Regression tests cover all three paths.
- Reformatted the compressed `processPayment.js` normalization code and its tests; behavior unchanged.
- Accept.js / Accept UI: the review-required notice uses the shared `Alert` component; Accept UI's missing-token toast is reachable again.
- Removed the unused `PaymentForm.tsx`, which still targeted the old `/process-payment` response contract.

Validation: Worker suite 63 tests passing; web typecheck and lint passing. Live sandbox acceptance is still outstanding.

## Hosted iframe/lightbox completion — 2026-10-03

- `public/iFrameCommunicator.html` relays only `action=...` text to the top window on the same origin, and now also handles messages Authorize.net delivers in the URL hash.
- `apps/web/src/lib/anetHostedMessages.ts` parses hosted-form messages (query-string text, not JSON) and checks that each message came from our own payment iframe. It keeps only `transId`, `responseCode` and `refId` from a transaction response. Unit tests: `apps/web/src/lib/anetHostedMessages.test.ts` (run with `pnpm --filter @apt-anet-integration/web test`).
- Accept Hosted iframe and lightbox modes now act on messages:
  - `resizeWindow` sizes the embedded iframe (limited to 400–1400px).
  - `cancel` closes the form.
  - `transactResponse` closes it once and opens `/payment-result` with `transId` and/or `referenceId`, which starts as pending and confirms the outcome via `/payment-status`. With neither ID, the user is told to review the merchant interface.
- `/accept-hosted-token` now returns the `referenceId` it already stored.
- Accept Customer previously parsed messages as JSON, so `cancel` and `successfulSave` never matched. It now uses the shared parser.

Local testing limit: on `http://localhost`, the communicator URL points to the deployed Pages domain (Authorize.net requires HTTPS), so messages cannot reach a localhost page. Verify iframe and lightbox completion on a Pages preview deployment or over an HTTPS tunnel.

Outstanding sandbox acceptance for these flows: iframe and lightbox each with approve, decline, cancel and resize, plus Accept Customer add/edit save and cancel. Each payment should end at a Worker-confirmed status on `/payment-result`.

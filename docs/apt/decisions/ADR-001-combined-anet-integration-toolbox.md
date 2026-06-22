# ADR-001: Combined Authorize.net Integration Toolbox

## Status

Accepted, 2026-06-13.

## Context

The Accept Suite and hosted Authorize.net toolboxes had overlapping goals: method documentation, demos, sandbox API routes, simulator assets, and validation scripts. Keeping them separate made common behavior harder to govern and test.

## Decision

Create `apt-anet-integration-toolbox` as the unified repo. Use the Accept Suite structure as the base, import hosted method content and Worker routes, and retain only these methods:

- Accept.js
- Accept UI
- Accept Hosted
- Accept Customer
- SIM
- DPM
- Simple Checkout
- Invoicing

Unified Checkout and Visa webhook flows are removed from this consolidation pass because they were incomplete.

## Consequences

- One web app, one Worker app, and shared packages now govern the retained method families.
- Method docs and demos share a consistent route and content model.
- Future Unified Checkout or Visa webhook work must be introduced as complete method modules with docs, demos, routes, tests, and security review.
- APT Apply-mode documentation and AI-readiness assets now define the repo's contribution and validation expectations.

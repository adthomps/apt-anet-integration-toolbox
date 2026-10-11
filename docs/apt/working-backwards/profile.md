---
title: Working Backwards Profile — Authorize.Net Integration Toolbox
version: v1
last_updated: 2026-10-05
owner: apt-anet-integration-toolbox
status: active
---

# Working Backwards Profile: Authorize.Net Integration Toolbox

This repository's own layer. It extends the APT method and the shared `integration-toolbox` domain profile (`.apt/templates/working-backwards/domains/integration-toolbox.md`), and only adds rules.

```text
EXTENDS:  APT method + critic-rubric@1.x (new packages: 1.1.0)
DOMAIN:   integration-toolbox@1.0.0
OWNER:    apt-anet-integration-toolbox
VERSION:  1.0.0
```

## When a package is required

Follow the domain profile. In this repository that includes: a new method or demo, changes to the retained Accept Suite flows or their Worker routes, changes to what a method page recommends (including legacy labels for SIM, DPM, and the NVP API), and any change to a method's VAS counterparts. Shipped methods are not backfilled.

## Personas

| Persona | Source in this repository | APT register id | Reviewer lenses |
| --- | --- | --- | --- |
| Merchant Integration Developer | [`docs/apt/personas/README.md#merchant-integration-developer`](../personas/README.md#merchant-integration-developer) (direction) | `developer` | developer integrator, new developer |
| Platform Developer | [`docs/apt/personas/README.md#platform-developer`](../personas/README.md#platform-developer) (direction) | `isv` | ISV and tech partner, developer integrator |

## Stage guidance

- **Press release:** for migration-facing work, say which VAS SMB counterpart the developer moves to and cite its migration catalog status.
- **Internal FAQ:** legacy methods (SIM, DPM, NVP API) are documented for reference and migration only; a package must not recommend them for new builds.
- **Requirements:** a change to a method's `vasCounterparts` is matched in `apt-vas-integration-toolbox` (`anetCounterparts`) in the same piece of work.
- **Engineering handoff:** validation is `pnpm typecheck`, `pnpm test`, `pnpm lint`, and the smoke suite (`scripts/smoke-suite-local.ps1`, or the production suite for deployed changes).
- **Readiness:** Cloudflare Worker and Pages deploy with a rollback, D1 migrations reviewed, and `pnpm validate:apt` passing.

## Reviewer lenses

Developer integrator and new developer reviewers for every package; ISV and tech partner reviewer for OAuth and platform methods; gateway migration reviewer for migration content; security reviewer for anything touching credentials, Worker secrets, or card data.

## Rubric overlay

[profile.rubric.json](profile.rubric.json)

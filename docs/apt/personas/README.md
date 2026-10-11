---
title: Authorize.Net Integration Toolbox personas
version: v1
last_updated: 2026-10-05
owner: apt-anet-integration-toolbox
status: direction
---

# Authorize.Net Integration Toolbox Personas

Developer profiles written with the APT product persona template (`.apt/templates/product/product-persona-profile.md`). Both are **direction**: framed from this repository's stated audiences (`docs/project-context.md`) and its method set, not from developer research. Indexed in the APT persona register under `developer` and `isv`.

## Merchant Integration Developer

### Ownership And Status

- Product / repository: Authorize.Net Integration Toolbox
- Status: direction
- Last reviewed: 2026-10-05
- Related product context: `docs/project-context.md` (primary audiences)

### Context And Goals

- Who they are: a developer integrating Authorize.Net payments for one merchant's site or app.
- What they are trying to accomplish: choose the right method (Accept Hosted, Accept.js, AcceptUI, Accept Customer, Simple Checkout, Invoicing, or the APIs), understand its PCI scope, and reach a working sandbox transaction.
- Not this persona: a platform or plugin developer serving many merchants (see Platform Developer).

### Evidence And Confidence

| Claim | Evidence / source | Evidence type and date | Confidence |
|---|---|---|---|
| Developers building or reviewing these flows are the primary audience | `docs/project-context.md` | Owner direction, 2026 | Unvalidated |
| They need method choice, PCI scope, and sandbox demos | Method pages, badges, and demos in `apps/web` | Product record | Product behavior, documented; need unvalidated |

### Affected Journeys

| Journey | Current behavior | Intended behavior | Source / open gap |
|---|---|---|---|
| Choose and try a method | Method pages, guides, sandbox demos | — | Which questions developers bring is unknown; no usage or support evidence yet |
| Plan a move to VAS SMB | VAS counterparts on method data | Move status and next step per method | No VAS migration guidance in method content yet |

## Platform Developer

### Ownership And Status

- Product / repository: Authorize.Net Integration Toolbox
- Status: direction
- Last reviewed: 2026-10-05
- Related product context: the OAuth 2.0 and Medusa Commerce methods

### Context And Goals

- Who they are: a developer at an ISV, plugin, or commerce platform connecting many merchants to Authorize.Net.
- What they are trying to accomplish: link merchant accounts (OAuth), attribute traffic, and run one integration across an installed base.
- Not this persona: a developer working for a single merchant.

### Evidence And Confidence

| Claim | Evidence / source | Evidence type and date | Confidence |
|---|---|---|---|
| Platform integrations are in scope | OAuth 2.0 and Medusa Commerce methods | Product record | Product behavior, documented; need unvalidated |
| Partner attribution and account linking matter | `apt-anet-training` partner modules | Knowledge base, in review | Unvalidated for this toolbox |

# ADR-002: Canonical APT Design Tokens

- Status: accepted
- Date: 2026-10-11

## Context

`apps/web/src/index.css` held a hand-copied set of APT token values, kept in step by a local `scripts/check-design-alignment.mjs` and the contrast skill. Since APT-019 (apt-principles-agents DR-015), the canonical tokens live in `apt-principles-agents/design/tokens/` and ship as generated CSS through the `design` manifest. The hand copy had already fallen behind design 2.1.1 and 2.1.2 (motion timings and the teal sidebar hover).

## Decision

- Install the `design` manifest. This toolbox is **Tier 1**: values must equal canonical, with no exclusions (`apt-design.json`).
- `apps/web/src/index.css` imports `.apt/design/generated/apt-tokens.dark-first.css` and defines only the toolbox extensions (`primary-glow`, `gradient-primary`, `gradient-card`, `shadow-card`, `shadow-button`).
- `pnpm check:design` runs the shared `.apt/design/bin/apt-design-check.mjs`: WCAG AA contrast, drift against canonical, and the raw-colour lint. The local `check-design-alignment.mjs` is removed.
- Add `.github/workflows/check.yml`: design check, typecheck, lint, test and build on every push to `main` and every pull request.

## Consequences

- Token changes arrive by `apt-assets sync`; `designVersion` in `.apt/installation.json` records the version. The workspace audit lists this repo when it falls behind.
- Adopted with design 2.1.2: motion is 140/220/360ms, and `sidebar-accent` is the teal accent.
- Not yet adopted: the 2.1.1 menu highlight. Dropdown, context-menu, menubar and select items still highlight with `primary/10` rather than `accent`. The check allows either; switching is a separate UI change.

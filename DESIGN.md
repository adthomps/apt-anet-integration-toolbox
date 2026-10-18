# Design

## Product Intent

The toolbox is a working reference surface for developers and reviewers learning, testing, and comparing Authorize.net integration methods. It should feel practical, scannable, and trustworthy rather than promotional.

## Navigation Model

The first screen presents a card for each method in the registry (`methodData` in `apps/web/src/data/index.ts`), grouped by category tabs. Each method should support the same route family where content exists:

- Overview
- Demo
- Guides
- API
- AI
- Diagrams

Global utility routes include feature matrix, payment result, and order detail views.

## Content Model

Method content lives under `apps/web/src/content/<methodId>/` using:

- `guides`
- `api-examples`
- `ai-prompts`
- `diagrams`
- `other`

Content should be specific to sandbox integration behavior. Avoid unsupported production claims, and mark stubs or simulated behavior clearly.

## Design Tokens

This toolbox follows the APT v2 design system: dark-first, card-based, low-noise, semantic tokens only.

- **Source of truth:** `apt-principles-agents/design/tokens/APT-TOKENS.json` (values, APT-019) and `applied-practical-thinking/apps/web/docs/design/versions/v2/APT-DESIGN-SYSTEM.md` (rules). The `design` manifest syncs them into `.apt/design/`; the version is `designVersion` in `.apt/installation.json`.
- **Implementation:** `apps/web/src/index.css` imports the generated `.apt/design/generated/apt-tokens.dark-first.css` and defines only the toolbox extensions below. `:root` is the dark theme, and `.light` is the secondary theme. `tailwind.config.ts` exposes them as classes (`bg-background`, `text-muted-foreground`, `bg-overlay`, `shadow-elevation-2`, `duration-fast`, `chart-1`…`chart-5`).
- **Status colors:** `success`, `warning`, and `destructive` are canonical APT tokens (APT-018); never define product-specific status colors.
- **Toolbox extensions:** `primary-glow` / `gradient-*` (primary-action emphasis) are not in the APT contract. They are the only tokens defined in `index.css`; do not add more without a reason recorded here.
- **Radius:** `--radius` is the APT base, 0.5rem. Use the `rounded-sm|md|lg` scale, not arbitrary values.
- **Motion:** use `duration-fast|medium|slow` (140/220/360ms since design 2.1.1). Motion should clarify a state change, never decorate.
- **Accent:** since design 2.1.1, accent is the hover and highlight for menus, dropdown options, sidebar items, and ghost or outline buttons. It is never a keyboard focus indicator (`focus-visible:bg-accent`), a primary button, or body text. `pnpm check:design` enforces the focus-visible rule.

### Enforcement

`pnpm check:design` runs the shared `.apt/design/bin/apt-design-check.mjs` with `apt-design.json` (Tier 1). It fails on contrast below WCAG AA, on any token that differs from the synced canonical values, and on raw Tailwind palette colors (including `zinc`, `neutral`, `stone`), `white`/`black` utilities, and raw hex values in `apps/web/src`. A line that carries data rather than styling (for example a colour value the user sends to a payment gateway) can opt out with a `design-check-ignore` comment.

### Contrast

Every text token meets WCAG AA on every surface in its theme (APT-017 and APT-018 in `applied-practical-thinking/docs/DECISION_LOG.md`). Dark primary `220 70% 61%` is 5.14:1 on the background and 4.68:1 on cards; on muted, secondary or elevated surfaces, links use `text-foreground` with an underline. Dark muted text is `220 10% 60%`. `pnpm check:design` enforces every pair. When APT tokens change, run `node ../apt-principles-agents/scripts/apt-assets.mjs sync --target . --apply`, then `pnpm check:design`; never copy values into `index.css`.

## UI Principles

- Favor dense, work-focused layouts over marketing sections.
- Keep method comparison and workflow discovery easy to scan.
- Use stable dimensions for cards, route controls, simulator surfaces, and code/example panels.
- Prefer existing UI primitives and styling patterns over new visual systems.
- Keep controls accessible and keyboard-friendly.

## Demo Principles

- Demos should explain state through behavior and validation messages, not long instructional copy.
- API calls should use `apps/web/src/lib/api.ts`.
- Errors should be safe, actionable, and consistent with Worker envelopes.
- Hosted simulator assets in `apps/web/public/dpm-sim/` should remain inspectable and unchanged unless a simulator-specific fix is required.

## Visual learning

Diagram documents retain every Mermaid fence, headings, prose, and tables in source order. The static view offers a readable sequence description, source/copy, per-diagram SVG, and full Markdown download. Mermaid resolves colors from current semantic tokens; page CSS must not override its generated palette and make exports differ from the displayed diagram.

The Accept Hosted and Accept.js walkthroughs are explicitly simulated learning surfaces, separate from live demos. Typed flow definitions provide directed participants, scenarios, overview copy, technical details, and source evidence to one shared player. Start paused; optional four-second playback stops at the last step. Manual navigation pauses, restart/scenario changes reset, and changing detail level preserves progress. The timer expresses teaching pace, not gateway latency.

Use stacked controls and a vertical process list at narrow widths, visible keyboard focus, text status labels, restrained live announcements, and reduced-motion-safe transitions. Display independent notifications outside the selected browser sequence. Avoid fullscreen/zoom controls and graph libraries unless a demonstrated task requires them. Authoring and validation rules live in [visualization standards](docs/visualizations/standards.md).

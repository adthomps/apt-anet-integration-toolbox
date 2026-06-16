# Design

## Product Intent

The toolbox is a working reference surface for developers and reviewers learning, testing, and comparing Authorize.Net integration methods. It should feel practical, scannable, and trustworthy rather than promotional.

## Navigation Model

The first screen presents the eight retained method cards. Each method should support the same route family where content exists:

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

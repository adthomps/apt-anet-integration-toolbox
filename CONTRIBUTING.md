# Contributing

This project follows APT Apply-mode standards: think first, preserve behavior, document the system, and validate before release.

## Before You Change Code

- Read `AGENTS.md`, `docs/project-context.md`, and the files closest to the change.
- Confirm whether the change affects web routes, Worker APIs, docs/content, Cloudflare config, or Authorize.net sandbox behavior.
- Keep Unified Checkout and Visa webhook flows out of scope until they are rebuilt as completed method modules.

## Development

```bash
pnpm install
pnpm dev:web
pnpm dev:worker
```

Use `apps/web/src/lib/api.ts` for frontend-to-Worker calls. Keep Worker route behavior under `/api/*` unless a documented migration changes that contract.

## Validation

Run the checks that match the change. For repo-wide changes, run:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm --filter @apt-anet-integration/worker build
pnpm validate:ai
```

Use `pnpm validate:apt` when preparing an audit or release-readiness pass.

## Documentation

Update docs when behavior changes:

- `README.md` for setup, commands, and deployment-facing notes.
- `ARCHITECTURE.md` for system boundaries and route/storage changes.
- `DESIGN.md` for user experience, method navigation, and content patterns.
- `docs/apt/` for adoption decisions, audit evidence, and validation status.

## Security

- Never commit real secrets, `.dev.vars`, card data, or production Authorize.net credentials.
- Keep examples sandbox-first.
- Use hosted/tokenized flows where card data may be involved.
- Review logging before adding request/response details around payment flows.

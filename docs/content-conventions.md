# Content Conventions

Method content lives in `apps/web/src/content/<methodId>/` and is registered in that folder's `index.ts`. A file that no `index.ts` imports is never shown, so do not leave drafts or templates in these folders.

The sibling `apt-vas-integration-toolbox` uses the same slots, so the two toolboxes line up section by section.

## Folders

| Folder | Holds | Shown on |
|---|---|---|
| `guides/` | Numbered guides (slots below) | `/guides/:methodId` |
| `api-examples/` | One request/response example per file | `/api/:methodId` |
| `ai-prompts/` | Project assistant, jumpstart add-on, troubleshooter | `/ai/:methodId` |
| `diagrams/` | Mermaid diagrams, one flow per file | `/diagrams/:methodId` |
| `other/` | Audience guides (`merchant.md`, `developer.md`) | `/guides/:methodId` |

## Guide Slots

Use these numbers for new and updated guides. A method that genuinely has no content for a slot leaves it out. Do not add a placeholder file just to fill a number.

| Slot | File | Purpose |
|---|---|---|
| 01 | `01-overview.md` | What the method is, when to use it, and when not to |
| 02 | `02-quickstart.md` | The shortest path to a sandbox transaction |
| 03 | `03-implementation.md` | Full integration steps, client and server |
| 04 | `04-testing.md` | Sandbox setup, test cards, and decline triggers |
| 05 | `05-security.md` | PCI scope, credential handling, and anti-patterns |
| 06 | `06-errors.md` | Error codes and what to do about each |
| 07 | `07-faqs.md` | Short answers to recurring questions |
| 08 | `08-troubleshooting.md` | Symptom → cause → fix |
| 09 | `09-api-reference.md` | Fields, endpoints, and request/response shapes |
| 10 | `10-migration.md` | Moving to or from this method, including to VAS |
| 11 | `11-webhooks.md` | Notifications relevant to this method |

Existing guides that predate these slots keep their numbers until they are next edited, for example `dpm/guides/08-upgrade-dpm-to-accept-hosted.md`. Renumber when you touch them.

## Writing Rules

- Write for the sandbox. Do not claim production behavior that has not been verified.
- Mark simulated or stubbed behavior clearly.
- Never include real credentials, tokens, or card data. Use the published sandbox test cards.
- One numeric prefix per file in a folder. Duplicate prefixes make ordering unpredictable.
- Each method should have a non-empty `aiPrompt` (the starter prompt). Many method `index.ts` files still set `aiPrompt: ''`; fill these as the methods are next updated.

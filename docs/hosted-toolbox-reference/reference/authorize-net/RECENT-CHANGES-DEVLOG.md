# Recent Changes & Dev Log

This file tracks notable changes, migrations, and development notes for the project. Use it to keep a running log of important updates, breaking changes, and context for future maintainers.

---

## [2025-12-30] Documentation & Best Practices
- Added best practice notes for Cloudflare D1 & KV binding naming to README.md.
- Added API call structure enforcement note to README.md.
- Added unified iframeCommunicator utility stub to src/lib.
- Documented PaymentResponseDisplay unified pattern for technical details.

## [2025-12-26] Demo Page Modernization
- Refactored DemoPage.tsx for clarity, maintainability, and robust error handling.
- Removed duplicate navigation and page-level UI from PaymentForm.tsx.
- Ensured all page-level layout is handled by DemoPage.tsx.

## [2025-12-20] Project Rebrand & Cleanup
- Removed non-hosted endpoint references from the hosted-method source material.
- Modularized demo endpoint and standardized documentation.
- Updated naming conventions and replaced sensitive values with placeholders.

---

Add new entries at the top as changes are made. For detailed technical reference, see architecture.md, style-guide.md, and reference.md in this folder.

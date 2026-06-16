## Diagram Rendering & Display Best Practices

- **SVG Responsiveness:** Always render diagrams (e.g., Mermaid) as SVGs with `width: 100%` and `height: auto` to ensure they fit their container and are fully responsive.
- **No Fixed Heights:** Avoid setting fixed heights or min/max heights on diagram containers. Let the SVG/content determine the Card/container height.
- **No Horizontal Scroll:** Prevent horizontal scroll bars by ensuring the SVG and its container use `width: 100%` and `overflow: visible`.
- **Single Scrollbar:** If scrolling is needed (for very tall diagrams), allow only vertical scrolling by setting `overflow-y: auto` on a parent if necessary, but prefer letting the Card grow naturally.
- **ViewBox for Scaling:** Ensure SVGs have a `viewBox` attribute for proper scaling. If missing, add it programmatically based on original width/height.
- **No Double Scrollbars:** Never wrap diagrams in multiple scrollable containers. Only one scrollable area should be present if needed.
- **Padding:** Use padding on the Card or container for visual separation, but do not let it force extra space or scrolling.

These practices ensure diagrams are always readable, accessible, and visually consistent across devices and layouts.
# Accept Suite Toolbox: Design Patterns & Style Guide

## 1. React & UI Patterns

- **Functional Components:**
	- Use React function components with TypeScript for all UI.
	- Prefer hooks for state and side effects.

- **Component Structure:**
	- Place UI components in `src/components/` and `src/components/ui/`.
	- Use composable, reusable components (e.g., Card, Button, Badge).
	- Keep components focused and single-purpose.

- **Styling:**
	- Use Tailwind CSS utility classes for layout and style.
	- Use shadcn-ui for accessible, consistent UI primitives.
	- Avoid inline styles except for dynamic layout tweaks.

- **Responsiveness:**
	- Use flex/grid utilities and responsive classes for layouts.
	- Tables and cards should be horizontally scrollable on small screens.

## 2. API & Data Patterns

- **API Calls:**
	- Use helpers in `src/lib/api.ts` for all backend communication.
	- Never call backend services or databases directly from the client.

- **Data Flow:**
	- Use props and context for passing data between components.
	- Avoid global state unless necessary (prefer local state/hooks).

- **Type Safety:**
	- Use TypeScript interfaces/types for all data structures.
	- Validate API responses and handle errors gracefully.

## 3. AI Prompt & Content Patterns

- **Content Structure:**
	- All method docs, guides, API examples, AI prompts, and diagrams are organized under `src/content/<method>/` as markdown files.
	- To add or edit a method, update markdown files in the appropriate subfolder, update the method’s `index.ts`, and register it in `src/content/index.ts`.
	- Update compare cards in `src/data/` as needed.

- **Prompt Templates:**
	- Store AI prompt templates in `src/content/*/ai-prompts/`.
	- Use clear sections: `You must`, `Hard rules`, `Tips`, `Common mistakes`.
	- Parse and render prompts with `aiPromptParser.ts` and `AIPromptCard.tsx`.

- **Content Organization:**
	- Use markdown for docs and guides in `src/content/`.
	- Use JSON for structured data (e.g., feature matrix).

## 4. Style & Naming Conventions

- **File Naming:**
	- Use kebab-case for files, PascalCase for components, camelCase for variables.
	- Prefix Cloudflare resources and secrets with `apt-anet-integration`.

- **Code Style:**
	- Use named exports, avoid default exports unless necessary.
	- Prefer explicit return types for functions.
	- Keep files short and focused; split large files.

- **Comments & Docs:**
	- Use JSDoc/TSDoc for complex functions and types.
	- Add comments for non-obvious logic or business rules.

## 5. Security & Compliance

- **Never expose secrets or credentials in client code.**
- **Always enforce PCI boundaries in both code and documentation.**
- **Log only non-sensitive data for debugging.**

## 6. References

- [ARCHITECTURE.md](./ARCHITECTURE.md): Infrastructure & architecture overview
- [README.md](./README.md): Project setup and workflow
- [src/lib/api.ts](./src/lib/api.ts): API helpers
- [src/components/](./src/components/): UI components
- [src/content/](./src/content/): Prompts, docs, and guides

---
For new patterns or changes, update this file and reference specific files or sections. If any section is unclear or missing, please provide feedback for improvement.

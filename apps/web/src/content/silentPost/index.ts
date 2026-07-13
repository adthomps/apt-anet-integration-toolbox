// Silent Post Content Registry
// This file registers all guide/API-example/AI-prompt/diagram content for
// the Silent Post method card. See apps/web/src/data/methods/silentPost.ts
// for the MethodData object this content complements.

// Guides
import guideOverview from './guides/01-overview.md?raw';
import guideRegisteringUrl from './guides/02-registering-the-url.md?raw';
import guidePayloadReference from './guides/03-payload-reference.md?raw';
import guideSecurity from './guides/04-security-and-verification.md?raw';
import guideMigration from './guides/05-migration-to-webhooks.md?raw';

// API Examples
import apiExampleEndpoint from './api-examples/01-silent-post-endpoint.md?raw';
import apiExampleActivitySummary from './api-examples/02-activity-summary-endpoint.md?raw';
import apiExampleSamplePayload from './api-examples/03-sample-payload.md?raw';

// AI Prompts
import aiProjectAssistant from './ai-prompts/01-project-assistant.md?raw';

// Diagrams
import diagramFlow from './diagrams/01-silent-post-flow.md?raw';
import diagramMigration from './diagrams/02-migration-to-webhooks.md?raw';

export const silentPostContent = {
  id: 'silentPost',
  name: 'Silent Post',
  guides: [guideOverview, guideRegisteringUrl, guidePayloadReference, guideSecurity, guideMigration],
  apiExamples: {
    endpoint: apiExampleEndpoint,
    activitySummary: apiExampleActivitySummary,
    samplePayload: apiExampleSamplePayload,
  },
  aiPrompts: [aiProjectAssistant],
  diagrams: {
    flow: diagramFlow,
    migration: diagramMigration,
  },
  aiPrompt: '',
  aiSpecs: '',
};

export default silentPostContent;

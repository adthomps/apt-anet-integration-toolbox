// Guides — reuse the existing rest-api reference markdown files
import guide01 from '../reference/rest-api/01-overview.md?raw';
import guide02 from '../reference/rest-api/02-authentication.md?raw';
import guide03 from '../reference/rest-api/03-implementation.md?raw';
import guide04 from '../reference/rest-api/04-examples.md?raw';
import guide05 from '../reference/rest-api/05-troubleshooting.md?raw';
import aiPrompt01 from './ai-prompts/01-project-assistant.md?raw';
import diagram01 from './diagrams/01-webhook-event-flow.md?raw';

export const restApiContent = {
  apiExamples: [guide04],
  aiPrompt: '',
  aiSpecs: '',
  aiPrompts: [aiPrompt01] as string[],
  guides: [guide01, guide02, guide03, guide04, guide05],
  diagrams: [diagram01] as string[],
};

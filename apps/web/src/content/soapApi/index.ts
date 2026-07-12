// Guides — reuse the existing soap-api reference markdown files
import guide01 from '../reference/soap-api/01-overview.md?raw';
import guide02 from '../reference/soap-api/02-authentication.md?raw';
import guide03 from '../reference/soap-api/03-implementation.md?raw';
import guide04 from '../reference/soap-api/04-examples.md?raw';
import guide05 from '../reference/soap-api/05-troubleshooting.md?raw';
import aiPrompt01 from './ai-prompts/01-project-assistant.md?raw';
import diagram01 from './diagrams/01-soap-request-flow.md?raw';

export const soapApiContent = {
  apiExamples: [guide04],
  aiPrompt: '',
  aiSpecs: '',
  aiPrompts: [aiPrompt01] as string[],
  guides: [guide01, guide02, guide03, guide04, guide05],
  diagrams: [diagram01] as string[],
};

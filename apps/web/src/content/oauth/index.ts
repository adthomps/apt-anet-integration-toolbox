import guideOverview from './guides/01-overview.md?raw';
import apiExample01 from './api-examples/01-token-exchange.md?raw';
import aiPrompt01 from './ai-prompts/01-project-assistant.md?raw';
import diagram01 from './diagrams/01-oauth-authorization-flow.md?raw';

export const oauthContent = {
  apiExamples: [apiExample01] as string[],
  aiPrompt: '',
  aiSpecs: '',
  aiPrompts: [aiPrompt01] as string[],
  guides: [guideOverview],
  diagrams: [diagram01] as string[],
};

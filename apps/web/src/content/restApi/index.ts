// Guides — reuse the existing rest-api reference markdown files
import guide01 from '../reference/rest-api/01-overview.md?raw';
import guide02 from '../reference/rest-api/02-authentication.md?raw';
import guide03 from '../reference/rest-api/03-implementation.md?raw';
import guide04 from '../reference/rest-api/04-examples.md?raw';
import guide05 from '../reference/rest-api/05-troubleshooting.md?raw';

export const restApiContent = {
  apiExamples: [] as string[],
  aiPrompt: '',
  aiSpecs: '',
  aiPrompts: [] as string[],
  guides: [guide01, guide02, guide03, guide04, guide05],
  diagrams: [] as string[],
};

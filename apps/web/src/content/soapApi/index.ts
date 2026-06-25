// Guides — reuse the existing soap-api reference markdown files
import guide01 from '../reference/soap-api/01-overview.md?raw';
import guide02 from '../reference/soap-api/02-authentication.md?raw';
import guide03 from '../reference/soap-api/03-implementation.md?raw';
import guide04 from '../reference/soap-api/04-examples.md?raw';
import guide05 from '../reference/soap-api/05-troubleshooting.md?raw';

export const soapApiContent = {
  apiExamples: [] as string[],
  aiPrompt: '',
  aiSpecs: '',
  aiPrompts: [] as string[],
  guides: [guide01, guide02, guide03, guide04, guide05],
  diagrams: [] as string[],
};

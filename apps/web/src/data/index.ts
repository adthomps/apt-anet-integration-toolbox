import type { MethodData, ComparisonCard } from './types';
import { acceptjsMethod, acceptjsApiExamples as acceptjsApiExamplesModule } from './methods/acceptjs';
import { acceptuiMethod, acceptuiApiExamples as acceptuiApiExamplesModule } from './methods/acceptui';
import { accepthostedMethod, accepthostedApiExamples as accepthostedApiExamplesModule } from './methods/accepthosted';
import { acceptcustomerMethod, acceptcustomerApiExamples as acceptcustomerApiExamplesModule } from './methods/acceptcustomer';
import { simMethod } from './methods/sim';
import { dpmMethod } from './methods/dpm';
import { oauthMethod } from './methods/oauth';
import { simpleCheckoutMethod } from './methods/simpleCheckout';
import { invoicingMethod } from './methods/invoicing';
import { xmlJsonApiMethod } from './methods/xmlJsonApi';
import { soapApiMethod } from './methods/soapApi';
import { restApiMethod } from './methods/restApi';
import { nvpApiMethod } from './methods/nvpApi';
import { medusaMethod } from './methods/medusa';
import { silentPostMethod } from './methods/silentPost';
import { methodContent } from '../content';
import { referenceFamilyById, methodReferenceFamilyIds } from '../content/reference';
import { parseApiExamplesFromMarkdown } from '../lib/markdownParser';
import { parseAIPromptsFromMarkdown } from '../lib/aiPromptParser';
import { parseGuidesFromMarkdown } from '../lib/guideParser';

export type { MethodData, ApiExamples, AIStarterContent, ComparisonCard } from './types';

// Method registry: lightweight metadata per method. The single source of the method list.
// Methods excluded from homepage comparisonCards (demo variants of existing methods)
const DEMO_VARIANTS = new Set<string>();

export const methodData: Record<string, MethodData> = {
  acceptjs: acceptjsMethod,
  acceptui: acceptuiMethod,
  accepthosted: accepthostedMethod,
  acceptcustomer: acceptcustomerMethod,
  sim: simMethod,
  dpm: dpmMethod,
  oauth: oauthMethod,
  simpleCheckout: simpleCheckoutMethod,
  invoicing: invoicingMethod,
  xmlJsonApi: xmlJsonApiMethod,
  soapApi: soapApiMethod,
  restApi: restApiMethod,
  nvpApi: nvpApiMethod,
  medusa: medusaMethod,
  silentPost: silentPostMethod,
};

// Build comparison cards from MethodData for single source of truth (exclude demo variants)
export const comparisonCards: ComparisonCard[] = Object.entries(methodData)
  .filter(([id]) => !DEMO_VARIANTS.has(id))
  .map(([id, data]) => ({
  id,
  name: data.name,
  badge: data.badge,
  category: data.category,
  pciScope: (data as any).pciScope || data.badge?.text || '',
  description: data.description,
  displayMethods: (data as any).displayMethods || [],
  keyFeatures: (data as any).keyFeatures || [],
  bestUseCases: data.bestUseCases || [],
  hasDemo: data.hasDemo !== false,
  demoRoute: data.demoRoute,
}));

// Parse API examples, AI prompts, and guides from raw markdown content
export const apiExamples: Record<string, any> = Object.fromEntries(
  Object.entries(methodContent).map(([key, content]) => {
    let apiExamplesArr: string[] = [];
    if (Array.isArray(content.apiExamples)) {
      apiExamplesArr = content.apiExamples;
    } else if (content.apiExamples && typeof content.apiExamples === 'object') {
      apiExamplesArr = Object.values(content.apiExamples);
    }
    const examples = apiExamplesArr.length > 0 ? parseApiExamplesFromMarkdown(apiExamplesArr) : [];
    return [key, { flow: '', examples }];
  })
);

// Prefer API examples exported by method modules when available
try {
  if (acceptjsApiExamplesModule) apiExamples['acceptjs'] = acceptjsApiExamplesModule;
  if (acceptuiApiExamplesModule) apiExamples['acceptui'] = acceptuiApiExamplesModule;
  if (accepthostedApiExamplesModule) apiExamples['accepthosted'] = accepthostedApiExamplesModule;
  if (acceptcustomerApiExamplesModule) apiExamples['acceptcustomer'] = acceptcustomerApiExamplesModule;
} catch (e) {
  console.warn('Could not apply per-method API examples overrides:', e);
}

export const aiPromptsContent: Record<string, any> = Object.fromEntries(
  Object.entries(methodContent).map(([key, content]) => {
    const prompts = parseAIPromptsFromMarkdown(content.aiPrompts || []);
    return [key, { prompts }];
  })
);

export const guidesContent: Record<string, any> = Object.fromEntries(
  Object.entries(methodContent).map(([key, content]) => {
    let guidesArr: string[] = [];
    if (Array.isArray(content.guides)) {
      guidesArr = content.guides;
    } else if (content.guides && typeof content.guides === 'object') {
      guidesArr = Object.values(content.guides);
    }
    // Auto-append all reference family guides (non-auth first, auth last for grouping)
    const relatedFamilyIds = methodReferenceFamilyIds[key] || [];
    const orderedFamilyIds = [
      ...relatedFamilyIds.filter(id => id !== 'auth'),
      ...relatedFamilyIds.filter(id => id === 'auth'),
    ];
    for (const familyId of orderedFamilyIds) {
      const family = referenceFamilyById[familyId];
      if (family) {
        guidesArr = [...guidesArr, ...family.guides];
      }
    }
    const guides = parseGuidesFromMarkdown(guidesArr);
    return [key, { guides }];
  })
);

// AI starter content: provide top-level aiPrompt/aiSpecs as fallback
export const aiStarterContent: Record<string, any> = Object.fromEntries(
  Object.entries(methodContent).map(([key, content]) => [key, { prompt: content.aiPrompt || '', specs: content.aiSpecs || '' }])
);

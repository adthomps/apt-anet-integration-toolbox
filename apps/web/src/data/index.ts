import type { MethodData, ApiExamples, AIStarterContent, ComparisonCard } from './types';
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

// Lightweight method registry (no static imports of method modules so dynamic imports can code-split)

export const methods = [
  { id: 'acceptjs', name: 'AcceptJS' },
  { id: 'acceptui', name: 'AcceptUI' },
  { id: 'accepthosted', name: 'Accept Hosted' },
  { id: 'acceptcustomer', name: 'Accept Customer' },
  { id: 'sim', name: 'SIM' },
  { id: 'dpm', name: 'DPM' },
  { id: 'oauth', name: 'OAuth' },
  { id: 'simpleCheckout', name: 'Simple Checkout' },
  { id: 'invoicing', name: 'Invoicing' },
  { id: 'xmlJsonApi', name: 'XML / JSON API' },
  { id: 'soapApi', name: 'SOAP API' },
  { id: 'restApi', name: 'REST / Webhooks' },
  { id: 'nvpApi', name: 'AIM / NVP API' },
  { id: 'medusa', name: 'Medusa Commerce' },
  { id: 'silentPost', name: 'Silent Post' },
];

// Build comparison cards from MethodData for single source of truth (only one declaration)

// Dynamic loaders for full method modules
export async function loadMethodModule(name: string) {
  // Prefer returning statically-imported module pieces when available to avoid
  // importing the same module both statically and dynamically (which causes
  // bundlers to keep the module in the vendor chunk and emit warnings).
  try {
    switch (name) {
      case 'acceptjs':
        return {
          acceptjsMethod,
          acceptjsApiExamples: acceptjsApiExamplesModule,
        } as any;
      case 'acceptui':
        return {
          acceptuiMethod,
          acceptuiApiExamples: acceptuiApiExamplesModule,
        } as any;
      case 'accepthosted':
        return {
          accepthostedMethod,
          accepthostedApiExamples: accepthostedApiExamplesModule,
        } as any;
      case 'acceptcustomer':
        return {
          acceptcustomerMethod,
          acceptcustomerApiExamples: acceptcustomerApiExamplesModule,
        } as any;
      case 'sim':
        return { simMethod } as any;
      case 'dpm':
        return { dpmMethod } as any;
      case 'oauth':
        return { oauthMethod } as any;
      case 'simplecheckout':
      case 'simpleCheckout':
        return { simpleCheckoutMethod } as any;
      case 'invoicing':
        return { invoicingMethod } as any;
      case 'xmljsonapi':
      case 'xmlJsonApi':
        return { xmlJsonApiMethod } as any;
      case 'soapapi':
      case 'soapApi':
        return { soapApiMethod } as any;
      case 'restapi':
      case 'restApi':
        return { restApiMethod } as any;
      case 'nvpapi':
      case 'nvpApi':
        return { nvpApiMethod } as any;
      case 'medusa':
        return { medusaMethod } as any;
      case 'silentpost':
      case 'silentPost':
        return { silentPostMethod } as any;
      default:
        // No dynamic fallback to avoid bundling the same method modules both
        // statically and dynamically. If you add method modules beyond the
        // statically-imported set above, add them to this switch.
        return null;
    }
  } catch (e) {
    return null;
  }
}

export async function getMethodData(name: string): Promise<MethodData | null> {
  const mod = await loadMethodModule(name as string);
  if (!mod) return null;
  const key = Object.keys(mod).find(k => /Method$/.test(k));
  return key ? (mod as any)[key] as MethodData : null;
}

export async function getApiExamples(name: string): Promise<ApiExamples | null> {
  const mod = await loadMethodModule(name as string);
  if (!mod) return null;
  const key = Object.keys(mod).find(k => /ApiExamples$/i.test(k));
  return key ? (mod as any)[key] as ApiExamples : null;
}


export async function getAIStarterContent(name: string): Promise<AIStarterContent | null> {
  try {
    const content = (methodContent as any)?.[name];
    if (content) {
      if (content.aiPrompts && content.aiPrompts.length > 0) {
        const entry = content.aiPrompts[0];
        if (entry && typeof entry.load === 'function') {
          const md = await entry.load();
          const text = md && (md.default ?? md);
          return { prompt: String(text), specs: '' } as AIStarterContent;
        }
        // If aiPrompts is just an array of strings
        if (typeof entry === 'string') {
          return { prompt: String(entry), specs: '' } as AIStarterContent;
        }
      }
      if (content.aiPrompt) return { prompt: String(content.aiPrompt), specs: String(content.aiSpecs || '') } as AIStarterContent;
    }
  } catch (e) {
    console.error('Error loading AI starter content for', name, e);
  }
  return null;
}


export async function getAICopilotContent(name: string): Promise<string | null> {
  try {
    const content = (methodContent as any)?.[name];
    if (content && content.aiPrompts && content.aiPrompts.length > 0) {
      const entry = content.aiPrompts[0];
      if (entry && typeof entry.load === 'function') {
        const md = await entry.load();
        return String(md && (md.default ?? md));
      }
      if (typeof entry === 'string') {
        return String(entry);
      }
    }
    if (content && content.aiPrompt) return String(content.aiPrompt);
  } catch (e) {
    console.error('Error loading AI copilot content for', name, e);
  }
  return null;
}


export async function getAIChatGPTContent(name: string): Promise<string | null> {
  try {
    const content = (methodContent as any)?.[name];
    if (content && content.aiPrompts && content.aiPrompts.length > 0) {
      const entry = content.aiPrompts[0];
      if (entry && typeof entry.load === 'function') {
        const md = await entry.load();
        return String(md && (md.default ?? md));
      }
      if (typeof entry === 'string') {
        return String(entry);
      }
    }
    if (content && content.aiPrompt) return String(content.aiPrompt);
  } catch (e) {
    console.error('Error loading AI chatgpt content for', name, e);
  }
  return null;
}


export async function getMethodDoc(name: string): Promise<string | null> {
  // Try to load from statically imported module first
  const mod = await loadMethodModule(name as string);
  if (mod) {
    // Return any string export with 'doc' in the name
    const docKey = Object.keys(mod).find(k => /doc/i.test(k) && typeof (mod as any)[k] === 'string');
    if (docKey) return (mod as any)[docKey] as string;
  }
  // Fallback: load first available guide from content registry
  try {
    const content = (methodContent as any)?.[name];
    if (content && content.guides && content.guides.length > 0) {
      const entry = content.guides[0];
      if (entry && typeof entry.load === 'function') {
        const md = await entry.load();
        return String(md && (md.default ?? md));
      }
      if (typeof entry === 'string') {
        return String(entry);
      }
    }
  } catch (e) {
    console.error('Error loading method docs from content module for', name, e);
  }
  return null;
}

export type { MethodData, ApiExamples, AIStarterContent, ComparisonCard } from './types';

// Build methodData: lightweight metadata per method (used by MethodDetailPage)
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

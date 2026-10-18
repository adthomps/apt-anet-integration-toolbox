import type { MethodData, ComparisonCard } from './types';
import { acceptjsMethod } from './methods/acceptjs';
import { acceptuiMethod } from './methods/acceptui';
import { accepthostedMethod } from './methods/accepthosted';
import { acceptcustomerMethod } from './methods/acceptcustomer';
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

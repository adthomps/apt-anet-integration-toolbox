// Central content exports
import { acceptjsContent } from './acceptjs';
import { acceptuiContent } from './acceptui';
import { accepthostedContent } from './accepthosted';
import { acceptcustomerContent } from './acceptcustomer';
import simContent from './sim';
import dpmContent from './dpm';
import { oauthContent } from './oauth';
import simpleCheckoutContent from './simplecheckout';
import invoicingContent from './invoicing';
import { xmlJsonApiContent } from './xmlJsonApi';
import { soapApiContent } from './soapApi';
import { restApiContent } from './restApi';
import { nvpApiContent } from './nvpApi';
import { medusaContent } from './medusa';
import silentPostContent from './silentPost';

export interface MethodContent {
  apiExamples: string[] | Record<string, string>;
  aiPrompt: string;
  aiSpecs: string;
  aiPrompts?: string[];
  guides?: string[] | Record<string, string>;
  diagrams?: string[] | Record<string, string>;
}

export const methodContent: Record<string, MethodContent> = {
  acceptjs: acceptjsContent,
  acceptui: acceptuiContent,
  accepthosted: accepthostedContent,
  acceptcustomer: acceptcustomerContent,
  sim: simContent,
  dpm: dpmContent,
  oauth: oauthContent,
  simpleCheckout: simpleCheckoutContent,
  invoicing: invoicingContent,
  xmlJsonApi: xmlJsonApiContent,
  soapApi: soapApiContent,
  restApi: restApiContent,
  nvpApi: nvpApiContent,
  medusa: medusaContent,
  silentPost: silentPostContent,
};

// Re-export individual method content
export { acceptjsContent } from './acceptjs';
export { acceptuiContent } from './acceptui';
export { accepthostedContent } from './accepthosted';
export { acceptcustomerContent } from './acceptcustomer';
export { default as simContent } from './sim';
export { default as dpmContent } from './dpm';
export { oauthContent } from './oauth';
export { default as simpleCheckoutContent } from './simplecheckout';
export { default as invoicingContent } from './invoicing';
export { xmlJsonApiContent } from './xmlJsonApi';
export { soapApiContent } from './soapApi';
export { restApiContent } from './restApi';
export { nvpApiContent } from './nvpApi';
export { medusaContent } from './medusa';
export { default as silentPostContent } from './silentPost';

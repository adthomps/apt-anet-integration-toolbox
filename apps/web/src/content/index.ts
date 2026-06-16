// Central content exports
import { acceptjsContent } from './acceptjs';
import { acceptuiContent } from './acceptui';
import { accepthostedContent } from './accepthosted';
import { acceptcustomerContent } from './acceptcustomer';
import simContent from './sim';
import dpmContent from './dpm';
import simpleCheckoutContent from './simplecheckout';
import invoicingContent from './invoicing';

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
  simpleCheckout: simpleCheckoutContent,
  invoicing: invoicingContent,
};

// Re-export individual method content
export { acceptjsContent } from './acceptjs';
export { acceptuiContent } from './acceptui';
export { accepthostedContent } from './accepthosted';
export { acceptcustomerContent } from './acceptcustomer';
export { default as simContent } from './sim';
export { default as dpmContent } from './dpm';
export { default as simpleCheckoutContent } from './simplecheckout';
export { default as invoicingContent } from './invoicing';

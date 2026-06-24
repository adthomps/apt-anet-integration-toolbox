// Invoicing Product Content Registry
// This file registers all Invoicing product content for easy import and usage in the app.

import overviewGuide from './guides/01-overview.md?raw';
import quickstartGuide from './guides/02-quickstart.md?raw';
import implementationGuide from './guides/03-implementation.md?raw';
import testingGuide from './guides/04-testing.md?raw';
import securityGuide from './guides/05-security.md?raw';
import errorsGuide from './guides/06-errors.md?raw';
import faqsGuide from './guides/07-faqs.md?raw';
import troubleshootingGuide from './guides/08-troubleshooting.md?raw';
import apiReferenceGuide from './guides/09-api-reference.md?raw';

import createInvoiceExample from './api-examples/01-create-invoice.md?raw';
import sendInvoiceExample from './api-examples/02-send-invoice.md?raw';
import customerPaymentExample from './api-examples/03-customer-payment.md?raw';
import trackStatusExample from './api-examples/04-track-status.md?raw';
import errorHandlingExample from './api-examples/05-error-handling.md?raw';

import projectAssistantPrompt from './ai-prompts/01-project-assistant.md?raw';
import jumpstartAddonPrompt from './ai-prompts/02-jumpstart-addon.md?raw';
import troubleshooterPrompt from './ai-prompts/03-troubleshooter.md?raw';

import invoiceFlowDiagram from './diagrams/01-invoice-flow.md?raw';
import errorFlowDiagram from './diagrams/02-error-flow.md?raw';

const invoicingContent = {
  id: 'invoicing',
  name: 'Authorize.net Invoicing',
  guides: [
    overviewGuide,
    quickstartGuide,
    implementationGuide,
    testingGuide,
    securityGuide,
    errorsGuide,
    faqsGuide,
    troubleshootingGuide,
    apiReferenceGuide,
  ],
  apiExamples: [
    createInvoiceExample,
    sendInvoiceExample,
    customerPaymentExample,
    trackStatusExample,
    errorHandlingExample,
  ],
  aiPrompts: [
    projectAssistantPrompt,
    jumpstartAddonPrompt,
    troubleshooterPrompt,
  ],
  diagrams: [
    invoiceFlowDiagram,
    errorFlowDiagram,
  ],
  aiPrompt: '',
  aiSpecs: '',
};

export default invoicingContent;

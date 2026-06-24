// DPM Product Content Registry
// This file registers all DPM product content for easy import and usage in the app.

import overviewGuide from './guides/01-overview.md?raw';
import quickstartGuide from './guides/02-quickstart.md?raw';
import implementationGuide from './guides/03-implementation.md?raw';
import testingGuide from './guides/04-testing.md?raw';
import securityGuide from './guides/05-security.md?raw';
import errorsGuide from './guides/06-errors.md?raw';
import faqsGuide from './guides/07-faqs.md?raw';
import upgradeGuide from './guides/08-upgrade-dpm-to-accept-hosted.md?raw';
import troubleshootingGuide from './guides/09-troubleshooting.md?raw';
import apiReferenceGuide from './guides/10-api-reference.md?raw';

import dpmEndpointsExample from './api-examples/01-dpm-endpoints.md?raw';
import fingerprintExample from './api-examples/02-generate-fingerprint.md?raw';
import paymentFormExample from './api-examples/03-build-payment-form.md?raw';
import relayResponseExample from './api-examples/04-relay-response.md?raw';
import errorHandlingExample from './api-examples/05-error-handling.md?raw';
import testPaymentExample from './api-examples/06-test-payment.md?raw';

import projectAssistantPrompt from './ai-prompts/01-project-assistant.md?raw';
import jumpstartAddonPrompt from './ai-prompts/02-jumpstart-addon.md?raw';
import troubleshooterPrompt from './ai-prompts/03-troubleshooter.md?raw';

import dpmFlowDiagram from './diagrams/01-dpm-flow.md?raw';
import relayResponseDiagram from './diagrams/02-relay-response.md?raw';
import errorFlowDiagram from './diagrams/03-error-flow.md?raw';
import webhooksDiagram from './diagrams/04-webhook-flow.md?raw';
import migrationDiagram from './diagrams/05-migration.md?raw';


const dpmProductContent = {
  id: 'dpm',
  name: 'Authorize.net DPM',
  guides: [
    overviewGuide,
    quickstartGuide,
    implementationGuide,
    testingGuide,
    securityGuide,
    errorsGuide,
    faqsGuide,
    upgradeGuide,
    troubleshootingGuide,
    apiReferenceGuide,
  ],
  apiExamples: [
    dpmEndpointsExample,
    fingerprintExample,
    paymentFormExample,
    relayResponseExample,
    errorHandlingExample,
    testPaymentExample,
  ],
  aiPrompts: [
    projectAssistantPrompt,
    jumpstartAddonPrompt,
    troubleshooterPrompt,
  ],
  diagrams: [
    dpmFlowDiagram,
    relayResponseDiagram,
    errorFlowDiagram,
    webhooksDiagram,
    migrationDiagram,
  ],
  aiPrompt: '',
  aiSpecs: '',
};

export default dpmProductContent;

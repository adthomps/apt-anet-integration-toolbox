// SIM Content Registry
// This file registers all demo product content for easy import and usage in the app.

//Guides
import guideOverview from './guides/01-overview.md?raw';
import guideQuickstart from './guides/02-quickstart.md?raw';
import guideImplementation from './guides/03-implementation.md?raw';
import guideTesting from './guides/04-testing.md?raw';
import guideSecurity from './guides/05-security.md?raw';
import guideErrors from './guides/06-errors.md?raw';
import guideFaqs from './guides/07-faqs.md?raw';
import guideUpgradeSim from './guides/08-upgrade-sim-to-accept-hosted.md?raw';
import guideTroubleshooting from './guides/09-sim-troubleshooting.md?raw';
import guideApiReference from './guides/10-api-reference.md?raw';

//API Examples
import apiExampleEndpoints from './api-examples/01-sim-endpoints.md?raw';
import apiExampleFingerprint from './api-examples/02-generate-fingerprint-sha512.md?raw';
import apiExampleFormPost from './api-examples/03-build-sim-form-post.html.md?raw';
import apiExampleCheckoutLaunch from './api-examples/04-checkout-launch-patterns.md?raw';
import apiExampleReceiptLink from './api-examples/05-receipt-return-link-get.md?raw';
import apiExampleReceiptAutoRedirect from './api-examples/06-receipt-return-auto-redirect-get.md?raw';
import apiExampleReceiptAutoPost from './api-examples/07-receipt-return-auto-post.md?raw';
import apiExampleRelayResponse from './api-examples/08-relay-response-legacy.md?raw';
import apiExampleWebhook from './api-examples/09-webhook-payment-confirmation.md?raw';
import apiExampleErrors from './api-examples/10-common-sim-errors.md?raw';

//AI Examples
import aiProjectAssistant from './ai-prompts/01-project-assistant.md?raw';
import aiProjectJumpstart from './ai-prompts/02-jumpstart-addon.md?raw';
import aiTroubleshooter from './ai-prompts/03-troubleshooter.md?raw';

//Diagrams
import diagramReceipt from './diagrams/01-sim-receipt.md?raw';
import diagramRelayResponse from './diagrams/02-sim-relay-response.md?raw';
import diagramErrorFlow from './diagrams/03-error-flow.md?raw';
import diagramWebhook from './diagrams/04-webhook-flow.md?raw';
import diagramMigration from './diagrams/05-sim-migration.md?raw';


// Main Content Object
const simContent = {
  id: 'sim',
  name: 'Server Integration Method (SIM)',
  guides: [guideOverview, guideQuickstart, guideImplementation, guideTesting, guideSecurity, guideErrors, guideFaqs, guideUpgradeSim, guideTroubleshooting, guideApiReference],
  apiExamples: {
    endpoints: apiExampleEndpoints,
    fingerprint: apiExampleFingerprint,
    formPost: apiExampleFormPost,
    checkoutLaunch: apiExampleCheckoutLaunch,
    receiptLink: apiExampleReceiptLink,
    receiptAutoRedirect: apiExampleReceiptAutoRedirect,
    receiptAutoPost: apiExampleReceiptAutoPost,
    relayResponse: apiExampleRelayResponse,
    webhook: apiExampleWebhook,
    errors: apiExampleErrors,
  },
  aiPrompts: [
    aiProjectAssistant,
    aiProjectJumpstart,
    aiTroubleshooter,
  ],
  diagrams: {
    receipt: diagramReceipt,
    relayResponse: diagramRelayResponse,
    errorFlow: diagramErrorFlow,
    webhook: diagramWebhook,
    migration: diagramMigration,
  },
  aiPrompt: '',
  aiSpecs: '',
};

export default simContent;

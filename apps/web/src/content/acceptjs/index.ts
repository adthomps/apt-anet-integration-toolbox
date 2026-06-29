// API Examples - raw markdown imports
import loadAcceptjs from './api-examples/01-load-acceptjs.md?raw';
import dispatchDataCard from './api-examples/02-dispatchData-card.md?raw';
import dispatchDataBank from './api-examples/03-dispatchData-bank.md?raw';
import responseHandler from './api-examples/04-response-handler.md?raw';
import createTransaction from './api-examples/05-createTransactionRequest.md?raw';
import getMerchantDetails from './api-examples/06-getMerchantDetails.md?raw';
import commonErrorCodes from './api-examples/07-common-error-codes.md?raw';
import webhookNotification from './api-examples/08-webhook-notification.md?raw';

// AI Prompts - new structured format
import projectAssistant from './ai-prompts/01-project-assistant.md?raw';
import jumpstartAddon from './ai-prompts/02-jumpstart-addon.md?raw';
import troubleshooter from './ai-prompts/03-troubleshooter.md?raw';

// Audience guides (registered from other/)
import guideMerchant from './other/merchant.md?raw';
import guideDeveloper from './other/developer.md?raw';

// Guides - raw markdown imports
import guideOverview from './guides/01-overview.md?raw';
import guideQuickstart from './guides/02-quickstart.md?raw';
import guideImplementation from './guides/03-implementation.md?raw';
import guideTesting from './guides/04-testing.md?raw';
import guideSecurity from './guides/05-security.md?raw';
import guideErrors from './guides/06-errors.md?raw';
import guideFaqs from './guides/07-faqs.md?raw';
import guideApiReference from './guides/08-api-reference.md?raw';
import guideMigration from './guides/09-migration.md?raw';
import guideWebhooks from './guides/10-webhooks.md?raw';

// Diagrams - raw markdown imports
import diagramIntegrationFlow from './diagrams/01-integration-flow.md?raw';

export const acceptjsContent = {
  apiExamples: [loadAcceptjs, dispatchDataCard, dispatchDataBank, responseHandler, createTransaction, getMerchantDetails, commonErrorCodes, webhookNotification],
  aiPrompt: projectAssistant,
  aiSpecs: jumpstartAddon,
  aiPrompts: [projectAssistant, jumpstartAddon, troubleshooter],
  guides: [guideMerchant, guideDeveloper, guideOverview, guideQuickstart, guideImplementation, guideTesting, guideSecurity, guideErrors, guideFaqs, guideApiReference, guideMigration, guideWebhooks],
  diagrams: [diagramIntegrationFlow],
};

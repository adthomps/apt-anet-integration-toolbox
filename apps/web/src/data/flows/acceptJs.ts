import type { FlowDefinition, FlowStep } from '@/lib/flowPlayer';

const form = 'apps/web/src/components/AcceptJSForm.tsx';
const entry: FlowStep = { id: 'entry', from: 'customer', to: 'browser', title: 'Enter details in the merchant form',
  overview: 'A custom merchant form collects payment details for tokenization.',
  technical: 'Unlike Accept Hosted, the merchant page controls this form. Raw card or bank data must not be sent to the merchant backend. This walkthrough collects no data.',
  kind: 'local', status: 'processing', source: form };
const tokenize: FlowStep = { id: 'tokenize', from: 'browser', to: 'acceptjs', title: 'Request browser tokenization',
  overview: 'The page passes payment details to the provider-loaded Accept.js library.',
  technical: 'Accept.dispatchData uses browser authData and cardData or bankData. The transaction key is not a browser credential. The library handles tokenization with Authorize.net.',
  kind: 'request', status: 'processing', endpoint: 'Accept.dispatchData(secureData, responseHandler)', source: form };
const token: FlowStep = { id: 'token', from: 'acceptjs', to: 'browser', title: 'Receive opaqueData',
  overview: 'A successful callback supplies a payment token. No charge has happened yet.',
  technical: 'The toolbox clears sensitive fields after the callback and lets the developer review the token before processing. Tokenization success is distinct from payment approval.',
  kind: 'response', status: 'success', example: '{ "opaqueData": { "dataDescriptor": "COMMON.ACCEPT.INAPP.PAYMENT", "dataValue": "[SIMULATED_NONCE]" } }\nCallback excerpt; not a usable token.', source: form };
const submit: FlowStep = { id: 'submit', from: 'browser', to: 'server', title: 'Submit the token to the Worker',
  overview: 'The developer starts processing with the token and checkout information.',
  technical: 'AcceptJSForm submits opaqueData and customerInfo to /api/process-payment. It allows one processing attempt per token and blocks automatic retry after an unknown or held outcome.',
  kind: 'request', status: 'processing', endpoint: 'POST /api/process-payment', source: form };
const charge: FlowStep = { id: 'charge', from: 'server', to: 'gateway', title: 'Request a transaction',
  overview: 'The server submits a transaction using opaqueData instead of raw payment details.',
  technical: 'The Worker builds createTransactionRequest. The transaction key stays server-side. This simulation does not execute the request.',
  kind: 'request', status: 'processing', endpoint: 'Authorize.net: createTransactionRequest', source: 'apps/worker/src/routes/processPayment.js' };
const result = (declined: boolean): FlowStep => ({ id: 'result', from: 'gateway', to: 'server', title: declined ? 'Receive a decline' : 'Receive an approval',
  overview: declined ? 'The simulated transaction is declined. Tokenization did not guarantee approval.' : 'The simulated transaction response indicates approval.',
  technical: declined ? 'The Worker classifies declined outcomes separately from transport failures and unknown outcomes. An error envelope carries the payment status.' : 'The Worker returns success only for an approved paymentStatus; an API-level response alone does not establish payment approval.',
  kind: 'response', status: declined ? 'warning' : 'success', source: 'apps/worker/src/routes/processPayment.js' });
const display = (declined: boolean): FlowStep => ({ id: 'display', from: 'server', to: 'browser', title: declined ? 'Show the declined outcome' : 'Show the approved outcome',
  overview: declined ? 'The browser displays a failure result. Do not silently retry the charge.' : 'The browser displays the approved result. Settlement and fulfillment are outside this walkthrough.',
  technical: declined ? 'The form distinguishes approved success from failure details. A new attempt is a separate action; the consumed token is cleared.' : 'AcceptJSForm requires success and paymentStatus=approved before displaying success. This educational example is not a real gateway response.',
  kind: 'response', status: declined ? 'warning' : 'success', source: form });

export const acceptJsFlow: FlowDefinition = {
  id: 'acceptjs', title: 'Accept.js walkthrough', simulated: true,
  participants: [
    { id: 'customer', name: 'Customer', boundary: 'Payment entry' },
    { id: 'browser', name: 'Merchant browser', boundary: 'Merchant-controlled form' },
    { id: 'acceptjs', name: 'Accept.js library', boundary: 'Provider tokenization' },
    { id: 'server', name: 'Worker server', boundary: 'Merchant backend' },
    { id: 'gateway', name: 'Authorize.net API', boundary: 'Payment provider' },
  ],
  scenarios: [
    ...[false, true].map(declined => ({ id: declined ? 'declined' : 'approved', label: declined ? 'Transaction declined' : 'Transaction approved',
      summary: 'Tokenization and payment processing are separate actions. All shown outcomes are simulated.',
      steps: [entry, tokenize, token, submit, charge, result(declined), display(declined)] })),
    { id: 'tokenization-error', label: 'Tokenization failure', summary: 'An unsuccessful callback stops before token submission or charging.',
      steps: [entry, tokenize, { id: 'token-error', from: 'acceptjs', to: 'browser', title: 'Stop at tokenization error',
        overview: 'The form displays the callback error. No token is submitted to the Worker.',
        technical: 'When messages.resultCode is Error, AcceptJSForm reports the provider messages instead of storing opaqueData. Correct the reported problem before starting another tokenization attempt.',
        kind: 'response', status: 'error', source: form }] },
    { id: 'unknown', label: 'Transaction outcome unknown', summary: 'A transport failure is not evidence that the payment was declined.',
      steps: [entry, tokenize, token, submit, charge, { id: 'unknown', from: 'server', to: 'browser', title: 'Review the unknown outcome',
        overview: 'The browser requires review rather than automatically sending another charge.',
        technical: 'The Worker marks transport or unreadable-response failures unknown because a payment may have been processed. The form clears the token and requires review for unknown or held results. The walkthrough does not reconcile or retry.',
        kind: 'response', status: 'pending', source: `${form}; apps/worker/src/routes/processPayment.js` }] },
  ],
  references: [
    { label: 'Toolbox implementation guide', href: '/guides/acceptjs' },
    { label: 'Toolbox API examples', href: '/api/acceptjs' },
    { label: 'Authorize.net Accept.js', href: 'https://developer.authorize.net/api/reference/features/acceptjs.html' },
  ],
  notification: { title: 'Independent notification path',
    description: 'Configured Authorize.net event notifications are separate from the synchronous transaction response. This toolbox verifies and logs deliveries at POST /api/webhooks/authorize-net. It does not automatically fulfill orders, and playback does not simulate notification timing.',
    source: 'apps/worker/src/routes/webhookEvents.js' },
};

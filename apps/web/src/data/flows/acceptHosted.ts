import type { FlowDefinition, FlowStep } from '@/lib/flowPlayer';

const form = 'apps/web/src/components/AcceptHostedForm.tsx';
const status = 'apps/web/src/pages/PaymentResult.tsx; apps/worker/src/routes/paymentStatus.js (GET /payment-status)';
const request: FlowStep = { id: 'request', from: 'browser', to: 'server', title: 'Request a hosted session',
  overview: 'The browser asks the merchant server to prepare checkout. No card details are included.',
  technical: 'The toolbox sends checkout information and display mode to its Worker. The transaction key stays server-side.',
  kind: 'request', status: 'processing', endpoint: 'POST /api/accept-hosted-token', source: form };
const token: FlowStep = { id: 'token', from: 'server', to: 'gateway', title: 'Prepare the hosted form',
  overview: 'The server requests a form token from Authorize.net.',
  technical: 'The Worker builds getHostedPaymentPageRequest with transaction details and hosted settings. This walkthrough never sends it.',
  kind: 'request', status: 'processing', endpoint: 'Authorize.net: getHostedPaymentPageRequest', source: 'apps/worker/src/routes/acceptHosted.js' };
const returned: FlowStep = { id: 'returned', from: 'server', to: 'browser', title: 'Return a form token',
  overview: 'The browser receives a token for opening the hosted form.',
  technical: 'Authorize.net returns the token to the Worker, which returns token, gatewayUrl and referenceId. Use the token within its validity window.',
  kind: 'response', status: 'success', example: '{ "token": "[SIMULATED_FORM_TOKEN]", "referenceId": "[SIMULATED_REFERENCE]" }\nData excerpt only; not a complete response or usable token.',
  source: 'apps/worker/src/routes/acceptHosted.js' };
const open = (redirect: boolean): FlowStep => ({ id: 'open', from: 'browser', to: 'hosted', title: redirect ? 'Open full-page checkout' : 'Open the embedded checkout',
  overview: redirect ? 'A form POST navigates to the hosted payment page.' : 'A form POST opens the hosted payment form in an iframe.',
  technical: redirect ? 'Redirect mode uses a top-level form POST, without iFrameCommunicator.' : 'The provider form is embedded on the merchant page; iFrameCommunicator relays supported messages to the parent.',
  kind: 'request', status: 'processing', endpoint: 'POST to environment-matched hosted payment URL', source: form });
const pay: FlowStep = { id: 'pay', from: 'hosted', to: 'gateway', title: 'Submit within the hosted form',
  overview: 'The customer submits payment details inside the provider-hosted form.',
  technical: 'Payment details stay within the hosted form. This educational scenario assumes submission; the walkthrough has no payment inputs.',
  kind: 'request', status: 'processing', source: 'apps/web/src/content/accepthosted/guides/03-implementation.md' };
const completion = (redirect: boolean): FlowStep => ({ id: 'completion', from: 'hosted', to: 'browser', title: redirect ? 'Return using Continue' : 'Receive the iframe message',
  overview: redirect ? 'After the hosted receipt, Continue navigates to the merchant result page.' : 'The communicator relays a transaction response and the merchant closes the form.',
  technical: redirect ? 'The configured return URL includes a reference ID. Navigation does not prove approval; no iframe transaction message is used.' : 'The toolbox checks the message sender and action, closes the form, and opens /payment-result with available identifiers. Browser fields remain claims.',
  kind: 'response', status: 'pending', endpoint: redirect ? 'GET /payment-result?referenceId=[SIMULATED_REFERENCE]' : 'iFrameCommunicator: action=transactResponse', source: form });
const lookup: FlowStep = { id: 'lookup', from: 'browser', to: 'server', title: 'Read recorded payment status',
  overview: 'The result page starts pending and asks the Worker for its recorded outcome.',
  technical: 'GET /api/payment-status reads D1/KV records, without a fresh gateway lookup. The separate /api/transaction-details route is not called by this result-page path.',
  kind: 'request', status: 'pending', endpoint: 'GET /api/payment-status?referenceId=[SIMULATED_REFERENCE]', source: status };
const approved: FlowStep = { id: 'approved', from: 'server', to: 'browser', title: 'Show a recorded approval',
  overview: 'If an approved record is available, the result page can show approval. This example is simulated.',
  technical: 'This scenario assumes an approved record already exists. It does not prove settlement or perform fulfillment; a final record may be unavailable.',
  kind: 'response', status: 'success', source: status };
const pending: FlowStep = { id: 'pending', from: 'server', to: 'browser', title: 'Keep an unresolved result pending',
  overview: 'Without a final recorded outcome, the page cannot promise payment success.',
  technical: 'The result page polls stored status. Missing or pending records can leave it unresolved. Review the merchant system before another attempt; this simulation does not reconcile or retry.',
  kind: 'response', status: 'pending', source: status };

export const acceptHostedFlow: FlowDefinition = {
  id: 'accepthosted', title: 'Accept Hosted walkthrough', simulated: true,
  participants: [
    { id: 'browser', name: 'Merchant browser', boundary: 'Merchant page' },
    { id: 'server', name: 'Worker server', boundary: 'Merchant backend' },
    { id: 'hosted', name: 'Hosted payment form', boundary: 'Authorize.net' },
    { id: 'gateway', name: 'Authorize.net API', boundary: 'Payment provider' },
  ],
  scenarios: [
    ...[false, true].map(redirect => ({ id: redirect ? 'redirect-complete' : 'iframe-complete',
      label: redirect ? 'Redirect completion' : 'Iframe completion',
      summary: 'Simulated completion with an existing approved status record. Browser return and recorded outcome are separate.',
      steps: [request, token, returned, open(redirect), pay, completion(redirect), lookup, approved] })),
    ...[false, true].map(redirect => ({ id: redirect ? 'redirect-cancel' : 'iframe-cancel',
      label: redirect ? 'Redirect cancellation' : 'Iframe cancellation',
      summary: 'Cancel before submission. This is not a refund or void.',
      steps: [request, token, returned, open(redirect), { id: 'cancel', from: 'hosted', to: 'browser', title: 'Cancel before submitting',
        overview: redirect ? 'The Cancel button returns to the configured cancellation page.' : 'The cancel message closes the iframe and shows a cancellation notice.',
        technical: redirect ? 'The toolbox sets /policies/cancel-policy as cancelUrl. Navigation does not reverse a transaction or update payment status.' : 'AcceptHostedForm handles action=cancel by closing the form and clearing its token. It does not issue a charge or refund.',
        kind: 'response' as const, status: 'cancelled' as const, source: form }] })),
    { id: 'session-error', label: 'Session request failure', summary: 'A failed session request stops before the hosted form opens.',
      steps: [request, token, { id: 'session-error', from: 'server', to: 'browser', title: 'Stop on session failure',
        overview: 'The browser shows an error instead of opening a payment form.',
        technical: 'The form catches token request errors. Resolve the reported setup or input problem before requesting a new session; no automatic payment retry is demonstrated.',
        kind: 'response', status: 'error', source: form }] },
    { id: 'expired-token', label: 'Expired form token', summary: 'Provider guidance: an expired token cannot open the hosted form.',
      steps: [request, token, returned, open(false), { id: 'expired', from: 'hosted', to: 'browser', title: 'Form token has expired',
        overview: 'The provider displays an error if the form is opened with an expired token.',
        technical: 'Illustrative provider behavior: display the form within 15 minutes of token issuance. Start a new checkout session; this simulation sends no tokens.',
        kind: 'response', status: 'error', source: 'Authorize.net Accept Hosted: Requesting the Form Token' }] },
    { id: 'record-pending', label: 'Recorded status still pending', summary: 'Browser completion does not guarantee a final recorded result.',
      steps: [request, token, returned, open(false), pay, completion(false), lookup, pending] },
  ],
  references: [
    { label: 'Toolbox implementation guide', href: '/guides/accepthosted' },
    { label: 'Toolbox API examples', href: '/api/accepthosted' },
    { label: 'Authorize.net Accept Hosted', href: 'https://developer.authorize.net/api/reference/features/accept-hosted.html' },
  ],
  notification: { title: 'Independent notification path',
    description: 'When configured, Authorize.net sends events independently to POST /api/webhooks/authorize-net. This toolbox verifies signatures and logs events. Arrival is not required to advance this browser walkthrough, and order fulfillment is not implemented here.',
    source: 'apps/worker/src/routes/webhookEvents.js' },
};

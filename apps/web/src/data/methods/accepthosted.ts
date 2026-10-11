import { Globe, ArrowRight, ShieldCheck, CreditCard, Repeat, Server, Webhook } from 'lucide-react';
import type { MethodData, ApiExamples, ComparisonCard, AIStarterContent } from '../types';

export const accepthostedMethod: MethodData & { displayMethods?: string[]; keyFeatures?: string[]; pciScope?: string } = {
  name: 'Accept Hosted',
  category: 'hosted',
  vasCounterparts: [
    { id: 'unifiedCheckout', role: 'primary', note: 'Recommended hosted target (migration catalog: hosted-checkout-to-unified-checkout, Conditional).' },
    { id: 'saHostedCheckout', role: 'alternate', note: 'Closest structural match, but a VAS Enterprise reference.' },
  ],
  featureMatrix: { group: 'hosted-modern', label: 'Accept Hosted' },
  badge: { type: 'saq-a', text: 'SAQ A' },
  description: 'Flexible hosted payment with multiple display methods and customer profile support. No card data touches your servers.',
  tags: ['Hosted Page', 'Profiles'],
  displayMethods: [
    'Full Page Redirect',
    'Lightbox Popup',
    'Embedded iFrame'
  ],
  keyFeatures: [
    'No card data on your servers',
    'Multiple display options (redirect / popup / iFrame)',
    'Customer profile support',
    'iFrameCommunicator cross-domain messaging',
  ],
  pciScope: 'No card data on your servers (lowest PCI scope)',
  howItWorks: {
    steps: [
      { icon: Globe, label: 'Get Token (API)' },
      { icon: ArrowRight, label: '' },
      { icon: ShieldCheck, label: 'Display Hosted Page' },
      { icon: ArrowRight, label: '' },
      { icon: CreditCard, label: 'Customer Pays' },
      { icon: ArrowRight, label: '' },
      { icon: Repeat, label: 'Webhook/Return' },
    ]
  },
  integrationDetails: [
    'Server generates hosted payment token',
    'Choose display method (redirect/lightbox/iFrame)',
    'Configure iFrameCommunicator if using overlay',
    'Customer completes payment on hosted form',
    'Handle return/message based on display method',
    'Webhook confirms transaction status',
    'Use distinct success/cancel URLs for clarity',
  ],
  integrationArchitecture: {
    flow: 'Your Server → Get Token → Display Hosted Page → Customer Pays → Webhook/Return',
    components: [
      { name: 'Your Server (Backend)', icon: Server, description: 'Requests hosted payment token from API' },
      { name: 'Hosted Payment Page', icon: ShieldCheck, description: 'Authorize.net-hosted form (redirect/iframe/lightbox)' },
      { name: 'iFrameCommunicator', icon: Globe, description: 'Handles cross-origin messaging for embedded modes' },
      { name: 'Webhook Endpoint', icon: Webhook, description: 'Receives transaction confirmation events' },
    ],
    dataFlow: 'All payment data is collected on Authorize.net hosted pages. Your server only handles tokens and webhooks.',
    supports: ['Credit Cards', 'Customer Profiles', 'Recurring'],
  },
  availableOptions: [
    'Full Page Redirect (simplest)',
    'Lightbox Popup (overlay modal)',
    'Embedded iFrame (inline form)',
    'Customer profile creation',
    'Returning customer support',
    'Custom button and header text',
  ],
  bestUseCases: [
    'Enterprise applications',
    'Multi-step checkout flows',
    'Returning customer payments',
    'Maximum security required',
    'Flexible display requirements',
  ],
  securityCompliance: [
    'SAQ A compliant hosted collection',
    'No card data on your servers',
    'PCI DSS Level 1 compliant',
    'Webhook transaction verification',
    'Customer profile encryption',
    'Never include query params in cancelUrl',
  ],
  warnings: [
    'Do not include query parameters in cancelUrl (causes form to fail)',
    'Do not embed without iFrameCommunicator for lightbox/iframe modes',
    'Do not skip webhook verification for transaction confirmation',
    'Do not expose hosted payment tokens in client-side logs',
    'Token expires; regenerate on retries',
  ],
  apiSupport: {
    nvp: null,
    xmlJson: 'Required — getHostedPaymentPageRequest returns one-time page token; no SOAP equivalent for this call',
    soap: null,
    rest: 'REST Webhooks — authoritative payment confirmation; use instead of iFrameCommunicator postMessage alone',
  },
};

export const accepthostedApiExamples: ApiExamples = {
  flow: 'Get Token (API) → Redirect/iFrame/Lightbox → Customer Pays → Webhook/Return URL',
  examples: [
    {
      title: 'Get Hosted Payment Page Token',
      description: 'Request a hosted payment page token from Authorize.net.',
      language: 'json',
      code: `{
  "getHostedPaymentPageRequest": {
    "merchantAuthentication": {
      "name": "API_LOGIN_ID",
      "transactionKey": "TRANSACTION_KEY"
    },
    "transactionRequest": {
      "transactionType": "authCaptureTransaction",
      "amount": "99.99",
      "customer": {
        "email": "customer@example.com"
      }
    },
    "hostedPaymentSettings": {
      "setting": [
        {
          "settingName": "hostedPaymentReturnOptions",
          "settingValue": '{"showReceipt": true, "url": "https://example.com/receipt"}'
        },
        {
          "settingName": "hostedPaymentButtonOptions",
          "settingValue": '{"text": "Pay Now"}'
        }
      ]
    }
  }
}`
    },
    {
      title: 'Display Hosted Page (Redirect)',
      description: 'Redirect the customer to the hosted payment page.',
      language: 'javascript',
      code: `// Redirect to hosted payment page
const hostedPageUrl = "https://test.authorize.net/payment/payment";

// Create form and submit
const form = document.createElement('form');
form.method = 'POST';
form.action = hostedPageUrl;

const tokenInput = document.createElement('input');
tokenInput.type = 'hidden';
tokenInput.name = 'token';
tokenInput.value = 'TOKEN_FROM_API_RESPONSE';

form.appendChild(tokenInput);
document.body.appendChild(form);
form.submit();`
    },
    {
      title: 'Display Hosted Page (iFrame/Lightbox)',
      description: 'Embed the hosted page in an iFrame or lightbox.',
      language: 'html',
      code: `<!-- iFrame Communicator (save as iFrameCommunicator.html) -->
<html>
<head>
<script>
function receiveMessage(event) {
  if (event.data && event.data.action) {
    switch(event.data.action) {
      case "successfulSave":
        window.parent.postMessage({
          action: "paymentComplete",
          data: event.data
        }, "*");
        break;
      case "cancel":
        window.parent.postMessage({
          action: "paymentCancelled"
        }, "*");
        break;
    }
  }
}
window.addEventListener("message", receiveMessage, false);
</script>
</head>
<body></body>
</html>`
    },
    {
      title: 'Handle Webhook Notification',
      description: 'Process webhook events for transaction confirmation.',
      language: 'json',
      code: `{
  "notificationId": "abc123-def456",
  "eventType": "net.authorize.payment.authcapture.created",
  "eventDate": "2024-01-15T10:30:00Z",
  "webhookId": "webhook-id-123",
  "payload": {
    "responseCode": 1,
    "authCode": "ABC123",
    "transId": "123456789",
    "invoiceNumber": "INV-001",
    "accountType": "Visa",
    "accountNumber": "XXXX1111"
  }
}`
    }
  ]
};


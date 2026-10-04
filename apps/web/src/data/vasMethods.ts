// Method IDs and names from apt-vas-integration-toolbox (apps/web/src/data/index.ts).
// Keep in sync when that registry changes; used to label and link vasCounterparts.
export const vasMethodNames: Record<string, string> = {
  unifiedCheckout: 'Unified Checkout',
  microform: 'Microform Integration',
  saHostedCheckout: 'Secure Acceptance Hosted Checkout',
  saSilentOrderPost: 'Secure Acceptance Silent Order POST',
  restPayments: 'REST Payments API',
  simpleOrderApi: 'Simple Order API (SOAP/NVP)',
  apiAuth: 'API Auth (HTTP Signature, JWT, MLE)',
  tms: 'Token Management Service',
  payerAuth: 'Payer Authentication (3DS)',
  invoicing: 'Invoicing',
  payByLink: 'Pay by Link',
  recurringBilling: 'Recurring Billing',
  transactionReporting: 'Transaction Search and Reporting',
  echeck: 'eCheck (ACH)',
  fraudManagement: 'Fraud Management',
  webhooks: 'Webhooks',
  saMerchantPost: 'Secure Acceptance Merchant POST',
};

/** Base URL of the deployed VAS toolbox. Counterparts render as plain text when unset. */
export const vasToolboxUrl = (import.meta.env.VITE_VAS_TOOLBOX_URL as string | undefined)?.replace(/\/$/, '') || '';

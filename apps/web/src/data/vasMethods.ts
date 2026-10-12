// Mirror of the 14 registered VAS methods. Keep synchronized with apt-vas-integration-toolbox.
export const vasMethodNames: Record<string, string> = {
  apiAuth: 'API Auth (HTTP Signature, JWT, MLE)',
  echeck: 'eCheck (ACH)',
  fraudManagement: 'Fraud Management',
  invoicing: 'Invoicing',
  microform: 'Microform Integration',
  flexApi: 'Flex API v2',
  payByLink: 'Pay by Link',
  payerAuth: 'Payer Authentication (3DS)',
  recurringBilling: 'Recurring Billing',
  restPayments: 'REST Payments API',
  tms: 'Token Management Service',
  transactionReporting: 'Transaction Search and Reporting',
  unifiedCheckout: 'Unified Checkout',
  webhooks: 'Webhooks',
};

/** Base URL of the VAS toolbox; unset renders plain names. */
export const vasToolboxUrl = (import.meta.env.VITE_VAS_TOOLBOX_URL as string | undefined)?.replace(/\/$/, '') || '';

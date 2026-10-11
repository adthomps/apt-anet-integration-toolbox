// Owner-provided support decisions, 2026-10-11. Evidence remains pending.
export interface VasSupport { smbSupport: 'yes' | 'no' | 'unknown'; evidence: 'verified' | 'to-verify'; catalog?: {mappingId: string; status: string} }
export const vasSupport: Record<string, VasSupport> = {
  "apiAuth": {
    "smbSupport": "yes",
    "evidence": "to-verify",
    "catalog": {
      "mappingId": "authentication-to-smb-jwt",
      "status": "conditional"
    }
  },
  "echeck": {
    "smbSupport": "yes",
    "evidence": "to-verify"
  },
  "fraudManagement": {
    "smbSupport": "yes",
    "evidence": "to-verify"
  },
  "invoicing": {
    "smbSupport": "yes",
    "evidence": "to-verify",
    "catalog": {
      "mappingId": "invoices-to-smb-invoicing",
      "status": "unverified"
    }
  },
  "microform": {
    "smbSupport": "yes",
    "evidence": "to-verify",
    "catalog": {
      "mappingId": "custom-collection-to-microform",
      "status": "conditional"
    }
  },
  "payByLink": {
    "smbSupport": "yes",
    "evidence": "to-verify",
    "catalog": {
      "mappingId": "simple-checkout-to-pay-link",
      "status": "conditional"
    }
  },
  "payerAuth": {
    "smbSupport": "yes",
    "evidence": "to-verify"
  },
  "recurringBilling": {
    "smbSupport": "yes",
    "evidence": "to-verify",
    "catalog": {
      "mappingId": "subscriptions-to-smb-billing",
      "status": "conditional"
    }
  },
  "restPayments": {
    "smbSupport": "yes",
    "evidence": "to-verify",
    "catalog": {
      "mappingId": "transactions-to-rest",
      "status": "unverified"
    }
  },
  "tms": {
    "smbSupport": "yes",
    "evidence": "to-verify",
    "catalog": {
      "mappingId": "profiles-to-smb-customers",
      "status": "unverified"
    }
  },
  "transactionReporting": {
    "smbSupport": "yes",
    "evidence": "to-verify",
    "catalog": {
      "mappingId": "operations-to-smb-reporting",
      "status": "unverified"
    }
  },
  "unifiedCheckout": {
    "smbSupport": "yes",
    "evidence": "to-verify",
    "catalog": {
      "mappingId": "hosted-checkout-to-unified-checkout",
      "status": "conditional"
    }
  },
  "webhooks": {
    "smbSupport": "yes",
    "evidence": "to-verify",
    "catalog": {
      "mappingId": "callbacks-to-smb-events",
      "status": "unverified"
    }
  }
};

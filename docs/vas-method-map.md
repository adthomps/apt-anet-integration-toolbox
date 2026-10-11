# ANET to VAS mapping

The /vas-map page derives registered-method rows from vasCounterparts. The mirror names and support metadata match the VAS toolbox's 13 offered methods. SMB Support Yes is owner-provided; evidence remains to verify. Catalog readiness is preserved separately; no PCI or API parity claim follows from support.

- xmlJsonApi: restPayments (primary), apiAuth (alternate)
- invoicing: invoicing (primary)
- acceptjs: microform (primary), unifiedCheckout (alternate)
- dpm: microform (primary), unifiedCheckout (alternate)
- simpleCheckout: payByLink (primary)
- soapApi: restPayments (primary)
- nvpApi: restPayments (primary)
- acceptcustomer: tms (primary), unifiedCheckout (alternate)
- sim: unifiedCheckout (primary)
- acceptui: unifiedCheckout (primary)
- accepthosted: unifiedCheckout (primary)
- restApi: webhooks (primary)
- silentPost: webhooks (primary)

OAuth and Medusa: No mapping yet. Additional product rows mirror VAS productMappings.ts and have no integration pages. No support differs from No mapping yet and No ANET counterpart. Secure Acceptance and Simple Order are excluded from current VAS options.

Catalog maintainer follow-up: review SIM applicability to hosted-checkout-to-unified-checkout and Silent Post applicability to callbacks-to-smb-events. Preserve current Conditional/Unverified statuses. Browser rerun remains deferred following earlier declined authorization. No runtime/payment integration, migration or deployment changes.

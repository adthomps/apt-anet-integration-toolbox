/** Mapping-only products. Owner direction, 2026-10-11; all provider claims remain to verify. */
export interface ProductMapping {
  anetProduct?: string;
  vasProduct?: string;
  disposition: 'mapped' | 'no-support' | 'no-anet-counterpart';
  evidence: 'to-verify' | 'verified';
  note?: string;
}

export const productMappings: ProductMapping[] = [
  { anetProduct: 'Capture Only', disposition: 'no-support', evidence: 'to-verify' },
  { anetProduct: 'ECC / Unlinked Credit', vasProduct: 'Standalone Credit', disposition: 'mapped', evidence: 'to-verify' },
  { anetProduct: 'File Upload', disposition: 'no-support', evidence: 'to-verify' },
  { anetProduct: 'QuickBooks Download/Report', disposition: 'no-support', evidence: 'to-verify' },
  { anetProduct: 'Verified Merchant Seal', disposition: 'no-support', evidence: 'to-verify' },
  { anetProduct: 'VPOS Windows', disposition: 'no-support', evidence: 'to-verify' },
  { anetProduct: 'mPOS', vasProduct: 'mPOS', disposition: 'mapped', evidence: 'to-verify', note: 'New install/setup' },
  { anetProduct: 'OpenCart', vasProduct: 'OpenCart', disposition: 'mapped', evidence: 'to-verify', note: 'New install/setup' },
  { anetProduct: 'Shopify', vasProduct: 'Shopify', disposition: 'mapped', evidence: 'to-verify', note: 'New install/setup' },
  { anetProduct: 'Virtual Terminal', vasProduct: 'Virtual Terminal', disposition: 'mapped', evidence: 'to-verify' },
  { vasProduct: 'PrestaShop', disposition: 'no-anet-counterpart', evidence: 'to-verify', note: 'New install/setup' },
  { vasProduct: 'Adobe', disposition: 'no-anet-counterpart', evidence: 'to-verify', note: 'New install/setup' },
];

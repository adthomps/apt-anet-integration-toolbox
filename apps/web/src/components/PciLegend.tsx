import React from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

// Explains the PCI badges shown on method cards. Kept short: the feature matrix has the detail.
const PciLegend: React.FC = () => (
  <dl className="grid gap-2 text-sm sm:grid-cols-2 max-w-3xl">
    <div className="flex items-start gap-2">
      <ShieldCheck aria-hidden className="h-4 w-4 mt-0.5 shrink-0 text-success" />
      <div>
        <dt className="inline font-medium text-foreground">SAQ A: </dt>
        <dd className="inline text-muted-foreground">
          the provider&apos;s hosted page or fields collect card data. Smallest PCI scope.
        </dd>
      </div>
    </div>
    <div className="flex items-start gap-2">
      <ShieldAlert aria-hidden className="h-4 w-4 mt-0.5 shrink-0 text-warning" />
      <div>
        <dt className="inline font-medium text-foreground">SAQ A-EP: </dt>
        <dd className="inline text-muted-foreground">
          your page hosts the payment form or script. Larger PCI scope.
        </dd>
      </div>
    </div>
  </dl>
);

export default PciLegend;

import React from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

// Each group directly pairs its term and description; decorative icons belong inside the term.
const PciLegend: React.FC = () => (
  <dl className="grid gap-2 text-sm sm:grid-cols-2 max-w-3xl">
    <div className="relative pl-6">
      <dt className="inline font-medium text-foreground">
        <ShieldCheck aria-hidden className="absolute left-0 top-0.5 h-4 w-4 text-success" />
        SAQ A: </dt>
      <dd className="inline text-muted-foreground">
        the provider&apos;s hosted page or fields collect card data. Smallest PCI scope.
      </dd>
    </div>
    <div className="relative pl-6">
      <dt className="inline font-medium text-foreground">
        <ShieldAlert aria-hidden className="absolute left-0 top-0.5 h-4 w-4 text-warning" />
        SAQ A-EP: </dt>
      <dd className="inline text-muted-foreground">
        your page hosts the payment form or script. Larger PCI scope.
      </dd>
    </div>
  </dl>
);

export default PciLegend;

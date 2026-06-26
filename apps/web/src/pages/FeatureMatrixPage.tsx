import React from 'react';
import FeatureMatrixTable from '@/components/FeatureMatrixTable';
import { Card, CardContent } from '@/components/ui/card';

const FeatureMatrixPage: React.FC = () => (
  <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5 p-6">
    <div className="max-w-5xl mx-auto space-y-6">

      <div className="space-y-1">
        <h1 className="text-3xl font-bold">API Feature Matrix</h1>
        <p className="text-muted-foreground">
          Compare capabilities and PCI posture across all Authorize.net integration methods and API protocols.
        </p>
      </div>

      <Card className="border-primary/20 shadow-md">
        <CardContent className="p-6">
          <FeatureMatrixTable />
        </CardContent>
      </Card>

    </div>
  </div>
);

export default FeatureMatrixPage;

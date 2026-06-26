import React from 'react';
import { Button } from '@/components/ui/button';
// import { Markdown } from '@/lib/markdown';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';


import FeatureMatrixTable from '@/components/FeatureMatrixTable';


import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

const FeatureMatrixPage: React.FC = () => {
  const navigate = useNavigate();
  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/'); // fallback to home/compare page
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/5 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <Button variant="ghost" size="sm" onClick={handleBack} className="gap-1 -ml-2">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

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
};

export default FeatureMatrixPage;

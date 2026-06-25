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
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/5 p-4">
      <div className="w-full">
        <div className="flex items-center gap-2 mb-4 max-w-7xl mx-auto">
          <Button variant="ghost" size="sm" onClick={handleBack} className="px-2">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <span className="text-lg font-semibold text-primary/80">Feature Matrix</span>
        </div>
        <Card className="border-primary/20 shadow-md">
          <CardContent className="p-4">
            <FeatureMatrixTable />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FeatureMatrixPage;

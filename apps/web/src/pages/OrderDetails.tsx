import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Receipt } from 'lucide-react';
import CopyButton from '@/components/ui/copy-button';

const OrderDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const handleCopy = () => {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-1 -ml-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div className="flex bg-muted rounded-lg p-1">
            <Button variant="ghost" size="sm" onClick={() => navigate('/')}>Home</Button>
          </div>
        </div>

        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-primary" />
              Order Details
            </CardTitle>
            <CardDescription>Reference ID and basic metadata</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Order Reference</label>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="font-mono">{id}</Badge>
                {id && <CopyButton text={id} label="Copy" successLabel="Copied" />}
              </div>
              <p className="text-xs text-muted-foreground">Use this ID to look up the order in your system.</p>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={() => navigate('/')}>Return to Home</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default OrderDetails;

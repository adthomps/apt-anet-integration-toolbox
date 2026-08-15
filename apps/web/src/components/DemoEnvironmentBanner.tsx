import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ShieldCheck, AlertTriangle, Code, FlaskConical } from 'lucide-react';
import type { GatewaySelection } from '@/hooks/use-flavor';

export type HostedPaymentSecurityVariant = 'captcha-enabled' | 'non-captcha';

interface DemoEnvironmentBannerProps {
  gatewaySelection: GatewaySelection;
  gatewaySelectionLabel: string;
  environmentName: 'sandbox' | 'production';
  setGatewaySelection: (value: GatewaySelection) => void;
  debugMode: boolean;
  onDebugModeChange: (value: boolean) => void;
  hostedPaymentSecurityVariant?: HostedPaymentSecurityVariant;
  onHostedPaymentSecurityVariantChange?: (value: HostedPaymentSecurityVariant) => void;
}

const DemoEnvironmentBanner: React.FC<DemoEnvironmentBannerProps> = ({
  gatewaySelection,
  gatewaySelectionLabel,
  environmentName,
  setGatewaySelection,
  debugMode,
  onDebugModeChange,
  hostedPaymentSecurityVariant,
  onHostedPaymentSecurityVariantChange,
}) => {
  const isSandbox = environmentName === 'sandbox';

  return (
    <div className="space-y-3">
      {/* Environment selector card — color shifts by environment */}
      <Card
        className={
          isSandbox
            ? 'border-success/30 bg-success/5'
            : 'border-warning/40 bg-warning/8'
        }
      >
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              {isSandbox ? (
                <FlaskConical className="h-5 w-5 text-success" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-warning" />
              )}
              <div>
                <CardTitle className="text-base">
                  {isSandbox ? 'Sandbox mode' : 'Production mode'}
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  {isSandbox
                    ? 'Sandbox — test transactions that may approve, decline, or error depending on the card and data used'
                    : 'Production — transactions route to a real account but will not authorize successfully in this demo'}
                </CardDescription>
              </div>
            </div>
            <Badge
              variant="outline"
              className={
                isSandbox
                  ? 'bg-success/10 text-success border-success/30 text-xs'
                  : 'bg-warning/10 text-warning border-warning/40 text-xs'
              }
            >
              {isSandbox ? (
                <ShieldCheck className="h-3 w-3 mr-1" />
              ) : (
                <AlertTriangle className="h-3 w-3 mr-1" />
              )}
              {gatewaySelectionLabel}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Environment selector */}
          <div className="flex items-center gap-4 flex-wrap">
            <Label htmlFor="demo-gateway-selection" className="text-sm shrink-0 w-24">
              Environment
            </Label>
            <Select
              value={gatewaySelection}
              onValueChange={(value) => setGatewaySelection(value as GatewaySelection)}
            >
              <SelectTrigger id="demo-gateway-selection" className="w-56">
                <SelectValue placeholder="Select environment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sandbox-general">Sandbox — General</SelectItem>
                <SelectItem value="production-general">Production — General</SelectItem>
              </SelectContent>
            </Select>

            {hostedPaymentSecurityVariant && onHostedPaymentSecurityVariantChange && (
              <>
                <Label htmlFor="hosted-payment-security-variant" className="text-sm shrink-0">
                  Accept Hosted variant
                </Label>
                <Select
                  value={hostedPaymentSecurityVariant}
                  onValueChange={(value) =>
                    onHostedPaymentSecurityVariantChange(value as HostedPaymentSecurityVariant)
                  }
                >
                  <SelectTrigger id="hosted-payment-security-variant" className="w-52">
                    <SelectValue placeholder="Select hosted variant" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="captcha-enabled">CAPTCHA enabled</SelectItem>
                    <SelectItem value="non-captcha">Non-CAPTCHA</SelectItem>
                  </SelectContent>
                </Select>
              </>
            )}

            {/* Debug toggle inline */}
            <div className="flex items-center gap-2 ml-auto">
              <Switch
                id="demo-debug-mode"
                checked={debugMode}
                onCheckedChange={onDebugModeChange}
              />
              <Label
                htmlFor="demo-debug-mode"
                className="flex items-center gap-1.5 cursor-pointer text-sm text-muted-foreground"
              >
                <Code className="h-3.5 w-3.5" />
                Debug mode
              </Label>
              {debugMode && (
                <Badge variant="outline" className="text-xs">Active</Badge>
              )}
            </div>
          </div>

          {/* Sandbox: test card reminder */}
          {isSandbox && (
            <div className="flex items-start gap-2 text-xs text-success/90 bg-success/10 rounded-md px-3 py-2 border border-success/20">
              <FlaskConical className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span>
                Sandbox transactions may approve, decline, or return specific error responses depending on the test card or ACH number used — see the test data reference below the form. Real card numbers will be rejected.
              </span>
            </div>
          )}

          {/* Production: corrected warning */}
          {!isSandbox && (
            <Alert className="border-warning/40 bg-warning/5 text-warning">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                <strong>Production credentials active.</strong> Transactions submitted here will route to a real Authorize.net production account, but will not result in a successful authorization in this demo. Do not submit real payment data for testing purposes.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DemoEnvironmentBanner;

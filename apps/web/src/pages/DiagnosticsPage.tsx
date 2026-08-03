import React, { useCallback, useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ShieldCheck, ShieldAlert, RefreshCw, KeyRound, Fingerprint, Radio } from 'lucide-react';
import { getJSON, postJSON } from '@/lib/api';

type EnvironmentName = 'sandbox' | 'production';

type CheckStatus = 'idle' | 'loading' | 'pass' | 'fail' | 'error';

type CheckResult = {
  status: CheckStatus;
  resultCode?: string | null;
  code?: string | null;
  text?: string | null;
  message?: string;
};

const IDLE_RESULT: CheckResult = { status: 'idle' };

function statusBadge(status: CheckStatus) {
  if (status === 'pass') {
    return (
      <Badge className="gap-1 bg-success/15 text-success border-success/30">
        <ShieldCheck className="h-3.5 w-3.5" /> Pass
      </Badge>
    );
  }
  if (status === 'fail' || status === 'error') {
    return (
      <Badge variant="destructive" className="gap-1">
        <ShieldAlert className="h-3.5 w-3.5" /> {status === 'error' ? 'Error' : 'Fail'}
      </Badge>
    );
  }
  if (status === 'loading') {
    return (
      <Badge variant="outline" className="gap-1">
        <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Running
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="gap-1">
      <Radio className="h-3.5 w-3.5" /> Not run
    </Badge>
  );
}

const EnvironmentDiagnosticsCard: React.FC<{ environmentName: EnvironmentName }> = ({ environmentName }) => {
  const [config, setConfig] = useState<any>(null);
  const [configError, setConfigError] = useState('');
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [transactionKeyResult, setTransactionKeyResult] = useState<CheckResult>(IDLE_RESULT);
  const [clientKeyResult, setClientKeyResult] = useState<CheckResult>(IDLE_RESULT);

  const loadConfig = useCallback(async () => {
    setLoadingConfig(true);
    setConfigError('');
    try {
      const resp = await getJSON(
        `/get-auth-config?environmentName=${environmentName}&gatewayFlavor=general&includeCredentialDiagnostics=true`
      );
      if (resp?.success === false) {
        setConfigError(resp.error || 'Failed to resolve credentials');
        setConfig(resp);
      } else {
        setConfig(resp);
      }
    } catch (err: any) {
      setConfigError(err?.message || 'Failed to resolve credentials');
    } finally {
      setLoadingConfig(false);
    }
  }, [environmentName]);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  const runTransactionKeyTest = async () => {
    setTransactionKeyResult({ status: 'loading' });
    try {
      const data = await postJSON(`/test-auth?environmentName=${environmentName}`, {});
      const messages = data?.response?.messages ?? data?.details?.response?.messages;
      const first = messages?.message?.[0];
      if (data?.success !== false && messages?.resultCode === 'Ok') {
        setTransactionKeyResult({ status: 'pass', resultCode: messages.resultCode, code: first?.code, text: first?.text });
      } else {
        setTransactionKeyResult({
          status: 'fail',
          resultCode: messages?.resultCode ?? null,
          code: first?.code ?? data?.errorEnvelope?.code ?? null,
          text: first?.text ?? data?.error ?? 'Transaction key test failed.',
        });
      }
    } catch (err: any) {
      setTransactionKeyResult({ status: 'error', message: err?.message || 'Request failed' });
    }
  };

  const runClientKeyTest = async () => {
    setClientKeyResult({ status: 'loading' });
    try {
      const data = await postJSON(`/diagnostics/client-key-test?environmentName=${environmentName}`, {});
      if (data?.success !== false && data?.passed) {
        setClientKeyResult({ status: 'pass', resultCode: data.resultCode, code: data.code, text: data.text });
      } else {
        setClientKeyResult({
          status: 'fail',
          resultCode: data?.resultCode ?? null,
          code: data?.code ?? data?.errorEnvelope?.code ?? null,
          text: data?.text ?? data?.error ?? 'Client key test failed.',
        });
      }
    } catch (err: any) {
      setClientKeyResult({ status: 'error', message: err?.message || 'Request failed' });
    }
  };

  const credentialSet = environmentName === 'production' ? 'PROD' : 'CAS';
  const selectedKeys = config?.data?.credentialDiagnostics?.selectedKeys ?? config?.details?.selectedKeys;
  const jsUrl = config?.data?.environment?.jsUrl;
  const apiLoginId = config?.data?.apiLoginId;
  const clientKey = config?.data?.clientKey;

  return (
    <Card className="border-primary/20 shadow-md flex-1 min-w-0">
      <CardHeader>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <CardTitle className="flex items-center gap-2">
              {environmentName === 'production' ? 'Production' : 'Sandbox'}
              <Badge variant="outline">{credentialSet}</Badge>
            </CardTitle>
            <CardDescription>
              Resolved from <code className="text-xs">ANET_*_{credentialSet}</code> secrets.
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" className="gap-1" disabled={loadingConfig} onClick={() => void loadConfig()}>
            <RefreshCw className={`h-4 w-4 ${loadingConfig ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Layer 1: secret resolution */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Secret resolution</p>
          {configError ? (
            <p className="text-sm text-destructive">{configError}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div>
                <p className="text-muted-foreground">apiLoginId key</p>
                <p className="font-mono">{selectedKeys?.apiLoginId ?? '—'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">transactionKey key</p>
                <p className="font-mono">{selectedKeys?.transactionKey ?? '—'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">clientKey key</p>
                <p className="font-mono">{selectedKeys?.clientKey ?? '—'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">jsUrl</p>
                <p className="font-mono break-all">{jsUrl ?? '—'}</p>
              </div>
            </div>
          )}
          {apiLoginId && (
            <p className="text-xs text-muted-foreground">
              apiLoginId: <span className="font-mono">{apiLoginId}</span>
            </p>
          )}
          {clientKey && (
            <p className="text-xs text-muted-foreground break-all">
              clientKey: <span className="font-mono">{clientKey}</span>
            </p>
          )}
        </div>

        <Separator />

        {/* Layer 2: transaction key pairing */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5" /> Transaction key pairing
            </p>
            {statusBadge(transactionKeyResult.status)}
          </div>
          <p className="text-xs text-muted-foreground">
            Direct <code className="text-xs">authenticateTestRequest</code> — validates apiLoginId + Transaction Key
            server-to-server, independent of Accept.js/AcceptUI.
          </p>
          <Button size="sm" variant="secondary" onClick={() => void runTransactionKeyTest()} disabled={transactionKeyResult.status === 'loading'}>
            Run test
          </Button>
          {(transactionKeyResult.status === 'fail' || transactionKeyResult.status === 'pass') && (
            <p className="text-xs">
              {transactionKeyResult.resultCode} {transactionKeyResult.code ? `(${transactionKeyResult.code})` : ''} — {transactionKeyResult.text}
            </p>
          )}
          {transactionKeyResult.status === 'error' && <p className="text-xs text-destructive">{transactionKeyResult.message}</p>}
        </div>

        <Separator />

        {/* Layer 3: client key pairing */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
              <Fingerprint className="h-3.5 w-3.5" /> Client key pairing
            </p>
            {statusBadge(clientKeyResult.status)}
          </div>
          <p className="text-xs text-muted-foreground">
            Direct <code className="text-xs">securePaymentContainerRequest</code> with Authorize.net's published test
            card — validates apiLoginId + Public Client Key, the exact pairing Accept.js/AcceptUI check client-side.
            Tokenization only; no funds move.
          </p>
          <Button size="sm" variant="secondary" onClick={() => void runClientKeyTest()} disabled={clientKeyResult.status === 'loading'}>
            Run test
          </Button>
          {(clientKeyResult.status === 'fail' || clientKeyResult.status === 'pass') && (
            <p className="text-xs">
              {clientKeyResult.resultCode} {clientKeyResult.code ? `(${clientKeyResult.code})` : ''} — {clientKeyResult.text}
            </p>
          )}
          {clientKeyResult.status === 'error' && <p className="text-xs text-destructive">{clientKeyResult.message}</p>}
        </div>
      </CardContent>
    </Card>
  );
};

const DiagnosticsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <KeyRound className="h-7 w-7 text-primary" />
            Credential Diagnostics
          </h1>
          <p className="text-muted-foreground max-w-3xl">
            Troubleshooting tool for AcceptJS/AcceptUI "invalid API Login ID or Client Key" errors. Checks three
            independent layers per environment: which secret names actually resolved, whether apiLoginId + Transaction
            Key are valid together, and whether apiLoginId + Public Client Key are valid together. These last two are
            validated separately by Authorize.net even though both are tied to the same apiLoginId — a pairing failure
            in one does not imply a failure in the other.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <EnvironmentDiagnosticsCard environmentName="sandbox" />
          <EnvironmentDiagnosticsCard environmentName="production" />
        </div>
      </div>
    </div>
  );
};

export default DiagnosticsPage;

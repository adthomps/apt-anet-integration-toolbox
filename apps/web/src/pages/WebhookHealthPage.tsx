import React, { useCallback, useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Activity, RefreshCw, ShieldCheck, ShieldAlert, Radio } from 'lucide-react';
import { getJSON, postJSON } from '@/lib/api';

type HealthStatus = 'healthy' | 'degraded' | 'unknown';

type WebhookHealth = {
  status: HealthStatus;
  reason?: string | null;
  lastEventAt?: string | null;
  eventsLast24h: number;
  signatureFailuresLast24h: number;
  lastSelfTest?: {
    at: string;
    httpStatus: number | null;
    signatureValid: boolean;
  } | null;
};

type WebhookEvent = {
  id?: number;
  notification_id?: string | null;
  notificationId?: string | null;
  event_type?: string | null;
  eventType?: string | null;
  source: string;
  signature_present?: boolean | number | null;
  signaturePresent?: boolean | null;
  signature_valid?: boolean | number | null;
  signatureValid?: boolean | null;
  http_status?: number | null;
  httpStatus?: number | null;
  received_at?: string;
  receivedAt?: string;
};

type SelfTestResult = {
  reachable: boolean;
  targetUrl?: string;
  httpStatus?: number;
  latencyMs?: number;
  signatureConfigured?: boolean;
  error?: string;
};

const statusBadge = (status: HealthStatus) => {
  if (status === 'healthy') {
    return (
      <Badge className="gap-1 bg-success/15 text-success border-success/30">
        <ShieldCheck className="h-3.5 w-3.5" /> Healthy
      </Badge>
    );
  }
  if (status === 'degraded') {
    return (
      <Badge variant="destructive" className="gap-1">
        <ShieldAlert className="h-3.5 w-3.5" /> Degraded
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="gap-1">
      <Radio className="h-3.5 w-3.5" /> Unknown
    </Badge>
  );
};

function formatTimestamp(value?: string | null) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

function readBool(value: boolean | number | null | undefined) {
  if (value === null || typeof value === 'undefined') return null;
  return Boolean(value);
}

const WebhookHealthPage: React.FC = () => {
  const [health, setHealth] = useState<WebhookHealth | null>(null);
  const [events, setEvents] = useState<WebhookEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [selfTestRunning, setSelfTestRunning] = useState(false);
  const [selfTestResult, setSelfTestResult] = useState<SelfTestResult | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [healthResp, eventsResp] = await Promise.all([
        getJSON('/webhooks/health'),
        getJSON('/webhooks/events?limit=25'),
      ]);

      if (healthResp?.success === false) {
        setLoadError(healthResp.error || 'Failed to load webhook health');
      } else {
        setHealth(healthResp as WebhookHealth);
      }

      if (eventsResp?.success !== false) {
        setEvents((eventsResp?.events as WebhookEvent[]) || []);
      }
    } catch (err: any) {
      setLoadError(err?.message || 'Failed to load webhook health');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const runSelfTest = useCallback(async () => {
    setSelfTestRunning(true);
    setSelfTestResult(null);
    try {
      const resp = await postJSON('/webhooks/self-test', {});
      if (resp?.success === false) {
        setSelfTestResult({ reachable: false, error: resp.error || 'Self-test request failed' });
      } else {
        setSelfTestResult(resp as SelfTestResult);
      }
      await loadData();
    } catch (err: any) {
      setSelfTestResult({ reachable: false, error: err?.message || 'Self-test request failed' });
    } finally {
      setSelfTestRunning(false);
    }
  }, [loadData]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Activity className="h-7 w-7 text-primary" />
              Webhook Health
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Recent activity and reachability status for the Authorize.net Webhooks (event notification) receiver at{' '}
              <code className="text-xs">/api/webhooks/authorize-net</code>. This endpoint is independent of any single
              integration method — any UI or API action that triggers a subscribed event type can deliver here.
            </p>
          </div>
          <Button variant="outline" size="sm" className="gap-1 shrink-0" disabled={loading} onClick={() => void loadData()}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {loadError && (
          <Card className="border-destructive/40">
            <CardContent className="p-4 text-sm text-destructive">{loadError}</CardContent>
          </Card>
        )}

        <Card className="border-primary/20 shadow-md">
          <CardHeader>
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <CardTitle>Status</CardTitle>
                <CardDescription>Summarized from the last 24 hours of delivered events.</CardDescription>
              </div>
              {health ? statusBadge(health.status) : statusBadge('unknown')}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div>
                <p className="text-xs text-muted-foreground">Last event received</p>
                <p className="text-sm font-medium">{formatTimestamp(health?.lastEventAt)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Events (24h)</p>
                <p className="text-sm font-medium">{health?.eventsLast24h ?? 0}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Signature failures (24h)</p>
                <p className="text-sm font-medium">{health?.signatureFailuresLast24h ?? 0}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Last self-test</p>
                <p className="text-sm font-medium">{formatTimestamp(health?.lastSelfTest?.at)}</p>
              </div>
            </div>
            {health?.reason && (
              <p className="mt-3 text-xs text-muted-foreground">Reason: {health.reason}</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-primary/20 shadow-md">
          <CardHeader>
            <CardTitle>Reachability self-test</CardTitle>
            <CardDescription>
              Sends a synthetic signed event from the Worker to its own public webhook URL and reports whether the
              round trip succeeded — confirming the endpoint is deployed, reachable over HTTPS, and processing
              events end to end.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={() => void runSelfTest()} disabled={selfTestRunning} className="gap-2">
              <RefreshCw className={`h-4 w-4 ${selfTestRunning ? 'animate-spin' : ''}`} />
              {selfTestRunning ? 'Running self-test…' : 'Run self-test'}
            </Button>

            {selfTestResult && (
              <div
                className={`rounded-md border p-3 text-sm ${
                  selfTestResult.reachable ? 'border-success/30 bg-success/10' : 'border-destructive/30 bg-destructive/10'
                }`}
              >
                <p className="font-medium">
                  {selfTestResult.reachable ? 'Reachable' : 'Not reachable'}
                  {typeof selfTestResult.httpStatus === 'number' ? ` — HTTP ${selfTestResult.httpStatus}` : ''}
                </p>
                {typeof selfTestResult.latencyMs === 'number' && (
                  <p className="text-xs text-muted-foreground">Round-trip latency: {selfTestResult.latencyMs}ms</p>
                )}
                {selfTestResult.targetUrl && (
                  <p className="text-xs text-muted-foreground break-all">Target: {selfTestResult.targetUrl}</p>
                )}
                {typeof selfTestResult.signatureConfigured === 'boolean' && !selfTestResult.signatureConfigured && (
                  <p className="text-xs text-muted-foreground">
                    WEBHOOK_SIGNATURE_KEY is not configured — the self-test ran without a signed payload.
                  </p>
                )}
                {selfTestResult.error && <p className="text-xs text-destructive">{selfTestResult.error}</p>}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-primary/20 shadow-md">
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Most recent deliveries and self-tests, newest first.</CardDescription>
          </CardHeader>
          <CardContent>
            {events.length === 0 ? (
              <p className="text-sm text-muted-foreground">No webhook activity recorded yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Received</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Event type</TableHead>
                    <TableHead>Notification ID</TableHead>
                    <TableHead>Signature</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {events.map((event, index) => {
                    const signatureValid = readBool(event.signature_valid ?? event.signatureValid);
                    const signaturePresent = readBool(event.signature_present ?? event.signaturePresent);
                    return (
                      <TableRow key={event.id ?? `${event.notification_id ?? event.notificationId}-${index}`}>
                        <TableCell className="text-xs">{formatTimestamp(event.received_at ?? event.receivedAt)}</TableCell>
                        <TableCell>
                          <Badge variant={event.source === 'self_test' ? 'secondary' : 'outline'}>
                            {event.source === 'self_test' ? 'Self-test' : 'Live'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs">{event.event_type ?? event.eventType ?? '—'}</TableCell>
                        <TableCell className="font-mono text-xs">
                          {event.notification_id ?? event.notificationId ?? '—'}
                        </TableCell>
                        <TableCell>
                          {signatureValid === null ? (
                            <span className="text-xs text-muted-foreground">
                              {signaturePresent === false ? 'Missing' : 'n/a'}
                            </span>
                          ) : signatureValid ? (
                            <Badge className="bg-success/15 text-success border-success/30">Valid</Badge>
                          ) : (
                            <Badge variant="destructive">Invalid</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default WebhookHealthPage;

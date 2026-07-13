import React, { useCallback, useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Activity, RefreshCw, ShieldCheck, ShieldAlert, Radio, ChevronRight, ChevronDown } from 'lucide-react';
import { getJSON } from '@/lib/api';

const EVENTS_LIMIT = 25;

type HealthStatus = 'healthy' | 'degraded' | 'unknown';

type SilentPostHealth = {
  status: HealthStatus;
  reason?: string | null;
  lastEventAt?: string | null;
  eventsLast24h: number;
  errorsLast24h: number;
};

type SilentPostEvent = {
  id?: number;
  reference_id?: string | null;
  referenceId?: string | null;
  trans_id?: string | null;
  transId?: string | null;
  response_code?: string | null;
  responseCode?: string | null;
  status?: string | null;
  credential_set?: string | null;
  credentialSet?: string | null;
  auth_code?: string | null;
  authCode?: string | null;
  account_number?: string | null;
  accountNumber?: string | null;
  account_type?: string | null;
  accountType?: string | null;
  received_at?: string;
  receivedAt?: string;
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

const credentialSetBadge = (value?: string | null) => {
  if (!value) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }
  if (value === 'PROD') {
    return <Badge className="bg-primary/15 text-primary border-primary/30">Production</Badge>;
  }
  if (value === 'CAS') {
    return <Badge variant="outline">Sandbox/CAS</Badge>;
  }
  return <Badge variant="secondary">{value}</Badge>;
};

const responseCodeBadge = (value?: string | null) => {
  if (!value) return <span className="text-xs text-muted-foreground">—</span>;
  if (value === '1') return <Badge className="bg-success/15 text-success border-success/30">Approved</Badge>;
  if (value === '2') return <Badge variant="destructive">Declined</Badge>;
  if (value === '3') return <Badge variant="destructive">Error</Badge>;
  if (value === '4') return <Badge variant="outline">Held</Badge>;
  return <Badge variant="secondary">{value}</Badge>;
};

function formatTimestamp(value?: string | null) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

const eventRowKey = (event: SilentPostEvent, index: number) =>
  String(event.id ?? `${event.trans_id ?? event.transId ?? 'evt'}-${index}`);

const SilentPostActivityPage: React.FC = () => {
  const [health, setHealth] = useState<SilentPostHealth | null>(null);
  const [events, setEvents] = useState<SilentPostEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [healthResp, eventsResp] = await Promise.all([
        getJSON('/silent-post/health'),
        getJSON(`/silent-post/events?limit=${EVENTS_LIMIT}`),
      ]);

      if (healthResp?.success === false) {
        setLoadError(healthResp.error || 'Failed to load silent post health');
      } else {
        setHealth(healthResp as SilentPostHealth);
      }

      if (eventsResp?.success !== false) {
        setEvents((eventsResp?.events as SilentPostEvent[]) || []);
      } else {
        setLoadError(eventsResp.error || 'Failed to load silent post activity');
      }
    } catch (err: any) {
      setLoadError(err?.message || 'Failed to load silent post activity');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/5 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Activity className="h-7 w-7 text-primary" />
              Silent Post Activity
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Recent deliveries to the Silent Post receiver at <code className="text-xs">/api/silent-post</code>.
              Each event is tagged with the credential set (CAS/PROD) inferred from the delivery's{' '}
              <code className="text-xs">x_login</code> field. Click a row to see the full response detail. For the
              authoritative status of a specific order, use <code className="text-xs">/api/payment-status</code>.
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
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <p className="text-xs text-muted-foreground">Last event received</p>
                <p className="text-sm font-medium">{formatTimestamp(health?.lastEventAt)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Events (24h)</p>
                <p className="text-sm font-medium">{health?.eventsLast24h ?? 0}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Errors (24h)</p>
                <p className="text-sm font-medium">{health?.errorsLast24h ?? 0}</p>
              </div>
            </div>
            {health?.reason && (
              <p className="mt-3 text-xs text-muted-foreground">Reason: {health.reason}</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-primary/20 shadow-md">
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Latest {EVENTS_LIMIT} deliveries, newest first. Click a row for full details.</CardDescription>
          </CardHeader>
          <CardContent>
            {events.length === 0 ? (
              <p className="text-sm text-muted-foreground">No silent post activity recorded yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-8" />
                    <TableHead>Received</TableHead>
                    <TableHead>Environment</TableHead>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Response</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {events.map((event, index) => {
                    const key = eventRowKey(event, index);
                    const isExpanded = expandedKey === key;
                    const authCode = event.auth_code ?? event.authCode;
                    const accountNumber = event.account_number ?? event.accountNumber;
                    const accountType = event.account_type ?? event.accountType;

                    return (
                      <React.Fragment key={key}>
                        <TableRow
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => setExpandedKey(isExpanded ? null : key)}
                          aria-expanded={isExpanded}
                        >
                          <TableCell className="w-8">
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            )}
                          </TableCell>
                          <TableCell className="text-xs">{formatTimestamp(event.received_at ?? event.receivedAt)}</TableCell>
                          <TableCell>{credentialSetBadge(event.credential_set ?? event.credentialSet)}</TableCell>
                          <TableCell className="font-mono text-xs">{event.trans_id ?? event.transId ?? '—'}</TableCell>
                          <TableCell className="font-mono text-xs">{event.reference_id ?? event.referenceId ?? '—'}</TableCell>
                          <TableCell>{responseCodeBadge(event.response_code ?? event.responseCode)}</TableCell>
                        </TableRow>
                        {isExpanded && (
                          <TableRow className="bg-muted/30 hover:bg-muted/30">
                            <TableCell colSpan={6} className="p-0">
                              <div className="space-y-3 p-4">
                                <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                                  <div>
                                    <p className="text-muted-foreground">Status</p>
                                    <p className="font-medium">{event.status ?? '—'}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Auth code</p>
                                    <p className="font-medium">{authCode || '—'}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Account</p>
                                    <p className="font-medium">
                                      {accountType || accountNumber ? `${accountType ?? ''} ${accountNumber ?? ''}`.trim() : '—'}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Credential set</p>
                                    <p className="font-medium">{event.credential_set ?? event.credentialSet ?? '—'}</p>
                                  </div>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  No full payload is stored for Silent Post deliveries (unsigned, form-encoded — see the
                                  Security &amp; Verification guide). For the authoritative record, look up{' '}
                                  <code className="text-xs">
                                    /api/payment-status?referenceId={event.reference_id ?? event.referenceId ?? ''}
                                  </code>
                                  .
                                </p>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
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

export default SilentPostActivityPage;

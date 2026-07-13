import React, { useCallback, useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Activity, RefreshCw, ShieldCheck, ShieldAlert, Radio, ChevronRight, ChevronDown } from 'lucide-react';
import { getJSON } from '@/lib/api';
import { CopyButton } from '@/components/CopyButton';

const EVENTS_LIMIT = 25;
const ALL_ENVIRONMENTS = 'all';
const ALL_EVENT_TYPES = 'all';

type HealthStatus = 'healthy' | 'degraded' | 'unknown';

type WebhookHealth = {
  status: HealthStatus;
  reason?: string | null;
  lastEventAt?: string | null;
  eventsLast24h: number;
  signatureFailuresLast24h: number;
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
  credential_set?: string | null;
  credentialSet?: string | null;
  http_status?: number | null;
  httpStatus?: number | null;
  payload?: string | null;
  error_message?: string | null;
  errorMessage?: string | null;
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

function formatPayload(raw?: string | null): { text: string; isJson: boolean } {
  if (!raw) return { text: '(no payload recorded)', isJson: false };
  try {
    const parsed = JSON.parse(raw);
    return { text: JSON.stringify(parsed, null, 2), isJson: true };
  } catch {
    return { text: raw, isJson: false };
  }
}

const eventRowKey = (event: WebhookEvent, index: number) =>
  String(event.id ?? `${event.notification_id ?? event.notificationId ?? 'evt'}-${index}`);

const WebhookHealthPage: React.FC = () => {
  const [health, setHealth] = useState<WebhookHealth | null>(null);
  const [events, setEvents] = useState<WebhookEvent[]>([]);
  const [eventTypeOptions, setEventTypeOptions] = useState<string[]>([]);
  const [environmentFilter, setEnvironmentFilter] = useState(ALL_ENVIRONMENTS);
  const [eventTypeFilter, setEventTypeFilter] = useState(ALL_EVENT_TYPES);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const eventsParams = new URLSearchParams({ limit: String(EVENTS_LIMIT) });
      if (environmentFilter !== ALL_ENVIRONMENTS) eventsParams.set('credentialSet', environmentFilter);
      if (eventTypeFilter !== ALL_EVENT_TYPES) eventsParams.set('eventType', eventTypeFilter);

      const [healthResp, eventsResp, eventTypesResp] = await Promise.all([
        getJSON('/webhooks/health'),
        getJSON(`/webhooks/events?${eventsParams.toString()}`),
        getJSON('/webhooks/event-types'),
      ]);

      if (healthResp?.success === false) {
        setLoadError(healthResp.error || 'Failed to load webhook health');
      } else {
        setHealth(healthResp as WebhookHealth);
      }

      if (eventsResp?.success !== false) {
        setEvents((eventsResp?.events as WebhookEvent[]) || []);
      }

      if (eventTypesResp?.success !== false) {
        setEventTypeOptions((eventTypesResp?.eventTypes as string[]) || []);
      }
    } catch (err: any) {
      setLoadError(err?.message || 'Failed to load webhook health');
    } finally {
      setLoading(false);
    }
  }, [environmentFilter, eventTypeFilter]);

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
              Webhook Activity
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Recent activity for the Authorize.net Webhooks (event notification) receiver at{' '}
              <code className="text-xs">/api/webhooks/authorize-net</code>. This endpoint is independent of any single
              integration method — any UI or API action that triggers a subscribed event type can deliver here. One
              shared URL serves both the Authorize.net sandbox and production dashboards; each event below is tagged
              with the credential set (CAS/PROD) whose signature key matched. Filter by environment or event type, and
              click a row to see the full payload.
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
                <p className="text-xs text-muted-foreground">Signature failures (24h)</p>
                <p className="text-sm font-medium">{health?.signatureFailuresLast24h ?? 0}</p>
              </div>
            </div>
            {health?.reason && (
              <p className="mt-3 text-xs text-muted-foreground">Reason: {health.reason}</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-primary/20 shadow-md">
          <CardHeader>
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <CardTitle>Recent activity</CardTitle>
                <CardDescription>Latest {EVENTS_LIMIT} deliveries, newest first. Click a row for full details.</CardDescription>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Select value={environmentFilter} onValueChange={setEnvironmentFilter}>
                  <SelectTrigger className="w-[160px]" aria-label="Filter by environment">
                    <SelectValue placeholder="Environment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL_ENVIRONMENTS}>All environments</SelectItem>
                    <SelectItem value="PROD">Production</SelectItem>
                    <SelectItem value="CAS">Sandbox/CAS</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={eventTypeFilter} onValueChange={setEventTypeFilter}>
                  <SelectTrigger className="w-[200px]" aria-label="Filter by event type">
                    <SelectValue placeholder="Event type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL_EVENT_TYPES}>All event types</SelectItem>
                    {eventTypeOptions.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {events.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {environmentFilter !== ALL_ENVIRONMENTS || eventTypeFilter !== ALL_EVENT_TYPES
                  ? 'No webhook activity matches the current filters.'
                  : 'No webhook activity recorded yet.'}
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-8" />
                    <TableHead>Received</TableHead>
                    <TableHead>Environment</TableHead>
                    <TableHead>Event type</TableHead>
                    <TableHead>Notification ID</TableHead>
                    <TableHead>Signature</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {events.map((event, index) => {
                    const key = eventRowKey(event, index);
                    const isExpanded = expandedKey === key;
                    const signatureValid = readBool(event.signature_valid ?? event.signatureValid);
                    const signaturePresent = readBool(event.signature_present ?? event.signaturePresent);
                    const errorMessage = event.error_message ?? event.errorMessage;
                    const { text: payloadText, isJson } = formatPayload(event.payload);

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
                        {isExpanded && (
                          <TableRow className="bg-muted/30 hover:bg-muted/30">
                            <TableCell colSpan={6} className="p-0">
                              <div className="space-y-3 p-4">
                                <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                                  <div>
                                    <p className="text-muted-foreground">HTTP status</p>
                                    <p className="font-medium">{event.http_status ?? event.httpStatus ?? '—'}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Signature present</p>
                                    <p className="font-medium">{signaturePresent === null ? '—' : signaturePresent ? 'Yes' : 'No'}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Credential set</p>
                                    <p className="font-medium">{event.credential_set ?? event.credentialSet ?? '—'}</p>
                                  </div>
                                  <div>
                                    <p className="text-muted-foreground">Source</p>
                                    <p className="font-medium">{event.source ?? '—'}</p>
                                  </div>
                                </div>

                                {errorMessage && (
                                  <div className="rounded-md border border-destructive/30 bg-destructive/10 p-2 text-xs text-destructive">
                                    {errorMessage}
                                  </div>
                                )}

                                <div>
                                  <div className="mb-1 flex items-center justify-between">
                                    <p className="text-xs font-medium text-muted-foreground">
                                      Payload {isJson ? '(formatted JSON)' : '(raw)'}
                                    </p>
                                    <CopyButton value={payloadText} label="Copy payload" />
                                  </div>
                                  <pre className="max-h-80 overflow-auto rounded-md border bg-background p-3 text-xs">
                                    {payloadText}
                                  </pre>
                                </div>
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

export default WebhookHealthPage;

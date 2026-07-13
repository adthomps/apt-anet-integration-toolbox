import React, { useCallback, useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Activity, RefreshCw } from 'lucide-react';
import { getJSON } from '@/lib/api';

type SilentPostEvent = {
  id?: number;
  reference_id?: string | null;
  referenceId?: string | null;
  trans_id?: string | null;
  transId?: string | null;
  response_code?: string | null;
  responseCode?: string | null;
  credential_set?: string | null;
  credentialSet?: string | null;
  received_at?: string;
  receivedAt?: string;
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
  const [events, setEvents] = useState<SilentPostEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const eventsResp = await getJSON('/silent-post/events?limit=25');
      if (eventsResp?.success === false) {
        setLoadError(eventsResp.error || 'Failed to load silent post activity');
      } else {
        setEvents((eventsResp?.events as SilentPostEvent[]) || []);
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
              Summary level only — date, transaction ID, response, and which credential set (CAS/PROD) the
              delivery's <code className="text-xs">x_login</code> matched. For full payload detail, check
              individual orders via <code className="text-xs">/api/payment-status</code>.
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
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Most recent deliveries, newest first.</CardDescription>
          </CardHeader>
          <CardContent>
            {events.length === 0 ? (
              <p className="text-sm text-muted-foreground">No silent post activity recorded yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Received</TableHead>
                    <TableHead>Environment</TableHead>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Response</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {events.map((event, index) => (
                    <TableRow key={eventRowKey(event, index)}>
                      <TableCell className="text-xs">{formatTimestamp(event.received_at ?? event.receivedAt)}</TableCell>
                      <TableCell>{credentialSetBadge(event.credential_set ?? event.credentialSet)}</TableCell>
                      <TableCell className="font-mono text-xs">{event.trans_id ?? event.transId ?? '—'}</TableCell>
                      <TableCell className="font-mono text-xs">{event.reference_id ?? event.referenceId ?? '—'}</TableCell>
                      <TableCell>{responseCodeBadge(event.response_code ?? event.responseCode)}</TableCell>
                    </TableRow>
                  ))}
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

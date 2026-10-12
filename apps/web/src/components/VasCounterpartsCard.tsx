import React from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { vasSupport } from '@/data/vasSupport';
import { vasMethodNames, vasToolboxUrl } from '@/data/vasMethods';
import type { MethodData, VasCounterpart } from '@/data/types';

const ROLE_LABEL: Record<VasCounterpart['role'], string> = {
  primary: 'Primary',
  alternate: 'Alternate',
  legacy: 'Legacy match',
};

const ROLE_CLASS: Record<VasCounterpart['role'], string> = {
  primary: 'bg-success/10 text-success border-success/30',
  alternate: 'bg-primary/10 text-primary border-primary/30',
  legacy: 'bg-muted text-muted-foreground border-muted-foreground/30',
};

export const VasName: React.FC<{ id: string }> = ({ id }) => {
  const name = vasMethodNames[id] ?? id;
  if (!vasToolboxUrl || !vasMethodNames[id]) return <span className="font-medium text-foreground">{name}</span>;
  return (
    <a
      href={`${vasToolboxUrl}/overview/${id}`}
      className="font-medium text-primary hover:underline"
      target="_blank"
      rel="noreferrer"
    >
      {name}
      <span className="sr-only"> (opens the VAS toolbox in a new tab)</span>
    </a>
  );
};

export const VasEvidence: React.FC<{id: string}> = ({id}) => {
  const support = vasSupport[id];
  return <p className="mt-1 text-xs text-muted-foreground">SMB Support: {support?.smbSupport === 'yes' ? 'Yes' : support?.smbSupport === 'no' ? 'No' : 'Unknown'}. Evidence: {support?.evidence === 'verified' ? 'Verified' : 'To verify'} ({support?.basis ?? 'owner-provided; applicability to verify'}). Migration readiness: {support?.catalog?.status ?? 'No catalog mapping linked'}.{support?.sourceUrl && <> <a href={support.sourceUrl} target="_blank" rel="noreferrer" className="text-primary underline focus-visible:ring-2 focus-visible:ring-ring">Listing source<span className="sr-only"> (opens in a new tab)</span></a></>}</p>;
};

/** Where this Authorize.Net method goes on Visa Acceptance Solutions (SMB). Hidden until assessed. */
const VasCounterpartsCard: React.FC<{ method: MethodData }> = ({ method }) => {
  const counterparts = method.vasCounterparts;
  if (!counterparts) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2" className="text-base flex items-center gap-2">
          <ArrowLeftRight aria-hidden className="h-4 w-4 text-primary" />
          Moving to VAS
        </CardTitle>
        <CardDescription>
          {method.vasCounterpartNote ??
            'Planning aid. SMB support does not establish API parity, merchant entitlement or migration readiness.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {counterparts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No VAS SMB counterpart mapped yet.</p>
        ) : (
          <ul className="space-y-3">
            {counterparts.map((cp) => (
              <li key={cp.id} className="text-sm">
                <div className="flex items-center gap-2 flex-wrap">
                  <VasName id={cp.id} />
                  <Badge variant="outline" className={ROLE_CLASS[cp.role]}>{ROLE_LABEL[cp.role]}</Badge>
                </div>
                <VasEvidence id={cp.id} />
                {cp.note && <p className="mt-1 text-muted-foreground">{cp.note}</p>}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};

export default VasCounterpartsCard;

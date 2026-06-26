import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import data from '@/content/feature-matrix.json';

type MatrixRow = Record<string, string>;
const rows = data as MatrixRow[];

// ── Column definitions ──────────────────────────────────────────────────────

interface Col { key: string; label: string }

// Hosted — Modern Accept Suite
const MODERN_HOSTED_COLS: Col[] = [
  { key: 'acceptJs',       label: 'Accept.js' },
  { key: 'acceptUi',       label: 'Accept UI' },
  { key: 'acceptHosted',   label: 'Accept Hosted' },
  { key: 'acceptCustomer', label: 'Accept Customer' },
];

// Hosted — Legacy Hosted Methods
const LEGACY_HOSTED_COLS: Col[] = [
  { key: 'sim',            label: 'SIM' },
  { key: 'dpm',            label: 'DPM' },
  { key: 'simpleCheckout', label: 'Simple Checkout' },
  { key: 'invoicing',      label: 'Invoicing' },
];

// Direct — Modern
const MODERN_DIRECT_COLS: Col[] = [
  { key: 'xmlJsonApi', label: 'XML / JSON API' },
  { key: 'restApi',    label: 'REST / Webhooks' },
];

// Direct — Legacy
const LEGACY_DIRECT_COLS: Col[] = [
  { key: 'soapApi', label: 'SOAP API' },
  { key: 'nvpApi',  label: 'AIM / NVP API' },
];

// ── Table renderer ───────────────────────────────────────────────────────────

interface TableProps {
  cols: Col[];
}

const MatrixTable: React.FC<TableProps> = ({ cols }) => {
  const renderCell = (row: MatrixRow, colKey: string) => (
    <td
      key={colKey}
      className="px-3 py-2 border-b border-border text-muted-foreground align-top text-sm"
    >
      {row[colKey] ?? '—'}
    </td>
  );

  return (
    <div className="w-full overflow-x-auto rounded-lg border border-border">
      <table className="min-w-full bg-background">
        <thead className="bg-muted sticky top-0 z-20">
          <tr>
            <th className="px-3 py-2 font-semibold text-primary border-b border-border text-left whitespace-nowrap sticky left-0 bg-muted z-30 min-w-[180px]">
              Feature
            </th>
            {cols.map((col) => (
              <th
                key={col.key}
                className="px-3 py-2 font-semibold text-primary border-b border-border text-left whitespace-nowrap min-w-[160px] text-sm"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.feature} className="even:bg-muted/30 hover:bg-primary/10 transition-colors">
              <td className="px-3 py-2 border-b border-border font-medium text-foreground whitespace-nowrap align-top text-sm sticky left-0 bg-background z-10 min-w-[180px]">
                {row.feature}
              </td>
              {cols.map((col) => renderCell(row, col.key))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// ── Section heading ───────────────────────────────────────────────────────────

interface SectionProps {
  title: string;
  description: string;
  badge?: string;
  badgeClass?: string;
}

const TableSection: React.FC<SectionProps & { children: React.ReactNode }> = ({
  title, description, badge, badgeClass = 'bg-primary/10 text-primary border-primary/20', children,
}) => (
  <div className="space-y-3">
    <div className="flex items-center gap-3 flex-wrap">
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {badge && (
        <span className={`text-xs font-medium px-2 py-0.5 rounded border ${badgeClass}`}>{badge}</span>
      )}
    </div>
    <p className="text-sm text-muted-foreground">{description}</p>
    {children}
  </div>
);

// ── Main component ───────────────────────────────────────────────────────────

const FeatureMatrixTable: React.FC = () => (
  <div className="w-full">
    <div className="mb-6">
      <div className="text-xl font-bold">Authorize.net Integration Feature Matrix</div>
      <div className="text-muted-foreground text-sm mt-1">
        Compare capabilities and PCI posture across all Authorize.net integration methods and API protocols.
      </div>
    </div>

    <Tabs defaultValue="hosted">
      <TabsList className="mb-6">
        <TabsTrigger value="hosted">Hosted Solutions</TabsTrigger>
        <TabsTrigger value="direct">Direct APIs</TabsTrigger>
      </TabsList>

      {/* ── Hosted Solutions ── */}
      <TabsContent value="hosted" className="space-y-10">
        <TableSection
          title="Modern Accept Suite"
          badge="Recommended"
          badgeClass="bg-success/10 text-success border-success/20"
          description="Current Authorize.net hosted integration methods. Accept.js and Accept UI tokenize card data in the browser; Accept Hosted and Accept Customer redirect to or embed Authorize.net-hosted forms. All reduce PCI scope to SAQ A or SAQ A-EP."
        >
          <MatrixTable cols={MODERN_HOSTED_COLS} />
        </TableSection>

        <TableSection
          title="Legacy Hosted Methods"
          badge="Legacy"
          badgeClass="bg-muted text-muted-foreground border-muted-foreground/20"
          description="Older hosted integration patterns still supported but receiving no new features. SIM is the predecessor to Accept Hosted; DPM is the predecessor to Accept.js. Migrate new integrations to the Accept Suite."
        >
          <MatrixTable cols={LEGACY_HOSTED_COLS} />
        </TableSection>
      </TabsContent>

      {/* ── Direct APIs ── */}
      <TabsContent value="direct" className="space-y-10">
        <TableSection
          title="Modern Direct APIs"
          badge="Recommended"
          badgeClass="bg-success/10 text-success border-success/20"
          description="The XML/JSON API is the primary Authorize.net API for all payment processing, CIM, ARB, and reporting. REST/Webhooks provides event-driven notifications (HMAC-SHA512 verified) and OAuth 2.0 for ISV/partner integrations."
        >
          <MatrixTable cols={MODERN_DIRECT_COLS} />
        </TableSection>

        <TableSection
          title="Legacy Direct APIs"
          badge="Legacy"
          badgeClass="bg-muted text-muted-foreground border-muted-foreground/20"
          description="SOAP API is the legacy WSDL-based predecessor to the XML/JSON API. AIM/NVP API covers legacy Name-Value Pair POST patterns (AIM, SIM, DPM). Both are supported but receive no new features — use XML/JSON API for all new integrations."
        >
          <MatrixTable cols={LEGACY_DIRECT_COLS} />
        </TableSection>
      </TabsContent>
    </Tabs>
  </div>
);

export default FeatureMatrixTable;

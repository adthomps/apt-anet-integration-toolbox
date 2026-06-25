import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import data from '@/content/feature-matrix.json';

type MatrixRow = Record<string, string>;
const rows = data as MatrixRow[];

// ── Column definitions ──────────────────────────────────────────────────────

interface Col { key: string; label: string }
interface ColGroup { label: string; cols: Col[] }

// Tab 1 — Hosted Solutions (8 method columns in two groups)
const HOSTED_GROUPS: ColGroup[] = [
  {
    label: 'Modern Accept Suite',
    cols: [
      { key: 'acceptJs',       label: 'Accept.js' },
      { key: 'acceptUi',       label: 'Accept UI' },
      { key: 'acceptHosted',   label: 'Accept Hosted' },
      { key: 'acceptCustomer', label: 'Accept Customer' },
    ],
  },
  {
    label: 'Legacy Hosted Methods',
    cols: [
      { key: 'sim',            label: 'SIM' },
      { key: 'dpm',            label: 'DPM' },
      { key: 'simpleCheckout', label: 'Simple Checkout' },
      { key: 'invoicing',      label: 'Invoicing' },
    ],
  },
];

// Tab 2 — Direct APIs (4 API protocol columns)
const DIRECT_COLS: Col[] = [
  { key: 'xmlJsonApi', label: 'XML/JSON API' },
  { key: 'soapApi',    label: 'SOAP API' },
  { key: 'restApi',    label: 'REST / Webhooks' },
  { key: 'nvpApi',     label: 'AIM / NVP API' },
];

// ── Table renderer ───────────────────────────────────────────────────────────

interface TableProps {
  /** Flat column list (used when groups is absent) */
  cols?: Col[];
  /** Column groups — renders a superheader row when provided */
  groups?: ColGroup[];
  /** Compact mode: tighter cells and smaller min-width to help wide tables fit */
  compact?: boolean;
}

const MatrixTable: React.FC<TableProps> = ({ cols: flatCols, groups, compact = false }) => {
  const cols: Col[] = flatCols ?? (groups ?? []).flatMap((g) => g.cols);

  const cellPad   = compact ? 'px-2 py-1.5' : 'px-3 py-2';
  const cellText  = compact ? 'text-xs'      : 'text-sm';
  const colMinW   = compact ? 'min-w-[108px]' : 'min-w-[160px]';
  const featMinW  = compact ? 'min-w-[140px]' : 'min-w-[160px]';

  const renderCell = (row: MatrixRow, colKey: string) => (
    <td
      key={colKey}
      className={`${cellPad} border-b border-border text-muted-foreground align-top ${cellText}`}
    >
      {row[colKey] ?? '—'}
    </td>
  );

  const renderRow = (row: MatrixRow) => (
    <tr key={row.feature} className="even:bg-muted/30 hover:bg-primary/10 transition-colors">
      <td className={`${cellPad} border-b border-border font-medium text-foreground whitespace-nowrap align-top ${cellText} sticky left-0 bg-background z-10 ${featMinW}`}>
        {row.feature}
      </td>
      {cols.map((col) => renderCell(row, col.key))}
    </tr>
  );

  return (
    <div className="w-full overflow-x-auto rounded-lg border border-border">
      <table className="min-w-full bg-background">
        <thead className="bg-muted sticky top-0 z-20">
          {/* Group superheader row */}
          {groups && (
            <tr>
              <th className={`${cellPad} border-b border-border sticky left-0 bg-muted z-30 ${featMinW}`} />
              {groups.map((group) => (
                <th
                  key={group.label}
                  colSpan={group.cols.length}
                  className={`${cellPad} text-xs font-semibold uppercase tracking-wider text-muted-foreground border-b border-border text-center bg-muted/80`}
                >
                  {group.label}
                </th>
              ))}
            </tr>
          )}
          {/* Column header row */}
          <tr>
            <th className={`${cellPad} font-semibold text-primary border-b border-border text-left whitespace-nowrap sticky left-0 bg-muted z-30 ${featMinW}`}>
              Feature
            </th>
            {cols.map((col) => (
              <th
                key={col.key}
                className={`${cellPad} font-semibold text-primary border-b border-border text-left whitespace-nowrap ${colMinW} text-sm`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => renderRow(row))}
        </tbody>
      </table>
    </div>
  );
};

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
      <TabsList className="mb-4">
        <TabsTrigger value="hosted">Hosted Solutions</TabsTrigger>
        <TabsTrigger value="direct">Direct APIs</TabsTrigger>
      </TabsList>

      <TabsContent value="hosted">
        <div className="mb-3">
          <p className="text-sm text-muted-foreground">
            Integration methods where Authorize.net (or a hosted form/button) collects payment data.
            SIM is the predecessor to Accept Hosted; DPM is the predecessor to Accept.js.
          </p>
        </div>
        <MatrixTable groups={HOSTED_GROUPS} compact />
      </TabsContent>

      <TabsContent value="direct">
        <div className="mb-3">
          <p className="text-sm text-muted-foreground">
            The Authorize.net API protocol families used to build complete payment workflows.
          </p>
        </div>
        <MatrixTable cols={DIRECT_COLS} />
      </TabsContent>
    </Tabs>
  </div>
);

export default FeatureMatrixTable;

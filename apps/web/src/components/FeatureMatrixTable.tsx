import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import data from '@/content/feature-matrix.json';

type MatrixRow = Record<string, string>;
const rows = data as MatrixRow[];

// ── Column definitions ──────────────────────────────────────────────────────

interface Col { key: string; label: string }
interface ColGroup { label: string; cols: Col[] }

// Tab 1 — Hosted Solutions
// All methods where Authorize.net (or a hosted button/page) handles payment collection.
// Grouped: Modern Accept Suite | Legacy Hosted Methods
const HOSTED_GROUPS: ColGroup[] = [
  {
    label: 'Modern Accept Suite',
    cols: [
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

// Tab 2 — Direct APIs
// Accept.js (developer tokenization library, modern AIM replacement) +
// the three Authorize.net API protocol families.
const DIRECT_COLS: Col[] = [
  { key: 'acceptJs',    label: 'Accept.js' },
  { key: 'xmlJsonApi',  label: 'XML/JSON API' },
  { key: 'soapApi',     label: 'SOAP API' },
  { key: 'restApi',     label: 'REST / Webhooks' },
];

// Feature rows that belong in the "API Support" section (rendered with a divider)
const API_SECTION_FEATURES = new Set([
  'NVP API (form POST)',
  'XML/JSON API (Authorize.net API)',
  'SOAP API',
  'REST API / Webhooks',
]);

// ── Table renderer ───────────────────────────────────────────────────────────

interface TableProps {
  /** Flat column list (used when groups is absent) */
  cols?: Col[];
  /** Column groups — renders a superheader row when provided */
  groups?: ColGroup[];
}

const MatrixTable: React.FC<TableProps> = ({ cols: flatCols, groups }) => {
  // Derive flat col list from groups if not supplied directly
  const cols: Col[] = flatCols ?? (groups ?? []).flatMap((g) => g.cols);

  const mainRows = rows.filter((r) => !API_SECTION_FEATURES.has(r.feature));
  const apiRows  = rows.filter((r) =>  API_SECTION_FEATURES.has(r.feature));

  const renderCell = (row: MatrixRow, colKey: string) => (
    <td
      key={colKey}
      className="px-3 py-2 border-b border-border text-muted-foreground align-top text-sm"
    >
      {row[colKey] ?? '—'}
    </td>
  );

  const renderRow = (row: MatrixRow, idx: number) => (
    <tr key={row.feature} className="even:bg-muted/30 hover:bg-primary/10 transition-colors">
      <td className="px-3 py-2 border-b border-border font-medium text-foreground whitespace-nowrap align-top text-sm sticky left-0 bg-background z-10">
        {row.feature}
      </td>
      {cols.map((col) => renderCell(row, col.key))}
    </tr>
  );

  return (
    <div className="w-full overflow-x-auto rounded-lg border border-border">
      <table className="min-w-full bg-background text-sm">
        <thead className="bg-muted sticky top-0 z-20">
          {/* Group superheader row (only when groups are defined) */}
          {groups && (
            <tr>
              <th className="px-3 py-1.5 border-b border-border sticky left-0 bg-muted z-30 min-w-[160px]" />
              {groups.map((group) => (
                <th
                  key={group.label}
                  colSpan={group.cols.length}
                  className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground border-b border-border text-center bg-muted/80"
                >
                  {group.label}
                </th>
              ))}
            </tr>
          )}
          {/* Column header row */}
          <tr>
            <th className="px-3 py-2 font-semibold text-primary border-b border-border text-left whitespace-nowrap sticky left-0 bg-muted z-30 min-w-[160px]">
              Feature
            </th>
            {cols.map((col) => (
              <th
                key={col.key}
                className="px-3 py-2 font-semibold text-primary border-b border-border text-left whitespace-nowrap min-w-[160px]"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {/* Core feature rows */}
          {mainRows.map((row, i) => renderRow(row, i))}

          {/* API Support section divider */}
          {apiRows.length > 0 && (
            <tr className="bg-primary/5">
              <td
                colSpan={cols.length + 1}
                className="px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary border-y border-primary/20"
              >
                API Support
              </td>
            </tr>
          )}

          {/* API Support rows */}
          {apiRows.map((row, i) => renderRow(row, mainRows.length + i + 1))}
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
        Compare capabilities, PCI posture, and API support across all Authorize.net integration methods and API protocols.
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
            All integration methods where Authorize.net (or a hosted button/page) collects payment data.
            SIM is the predecessor to Accept Hosted; DPM is the predecessor to Accept.js.
          </p>
        </div>
        <MatrixTable groups={HOSTED_GROUPS} />
      </TabsContent>

      <TabsContent value="direct">
        <div className="mb-3">
          <p className="text-sm text-muted-foreground">
            Accept.js (developer tokenization library — the modern AIM replacement) and the underlying
            Authorize.net API protocol families used to build complete payment workflows.
          </p>
        </div>
        <MatrixTable cols={DIRECT_COLS} />
      </TabsContent>
    </Tabs>
  </div>
);

export default FeatureMatrixTable;

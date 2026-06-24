import React from 'react';
import data from '@/content/feature-matrix.json';

type MatrixRow = Record<string, string>;

// Column groups
const HOSTED_COLS = ['acceptJs', 'acceptUi', 'acceptHosted', 'acceptCustomer'];
const LEGACY_COLS = ['sim', 'dpm', 'simpleCheckout', 'invoicing'];

const COL_LABELS: Record<string, string> = {
  acceptJs: 'Accept.js',
  acceptUi: 'Accept UI',
  acceptHosted: 'Accept Hosted',
  acceptCustomer: 'Accept Customer',
  sim: 'SIM',
  dpm: 'DPM',
  simpleCheckout: 'Simple Checkout',
  invoicing: 'Invoicing',
};

// Feature rows to show in the API Support section (rendered with a section header)
const API_FEATURES = [
  'NVP API (form POST)',
  'XML/JSON API (Authorize.net API)',
  'SOAP API equivalent',
  'REST Webhooks',
];

// Build typed rows from JSON
const rows = data as MatrixRow[];

interface MatrixTableProps {
  title: string;
  subtitle: string;
  cols: string[];
}

const MatrixTable: React.FC<MatrixTableProps> = ({ title, subtitle, cols }) => {
  const mainRows = rows.filter((r) => !API_FEATURES.includes(r.feature));
  const apiRows = rows.filter((r) => API_FEATURES.includes(r.feature));

  const renderRow = (row: MatrixRow, i: number) => (
    <tr
      key={i}
      className="even:bg-muted/30 hover:bg-primary/10 focus-within:bg-primary/10 outline-none transition-colors"
      tabIndex={0}
    >
      <td className="px-3 py-2 border-b border-border font-medium text-foreground whitespace-nowrap align-top text-sm">
        {row.feature}
      </td>
      {cols.map((col) => (
        <td
          key={col}
          className="px-3 py-2 border-b border-border text-muted-foreground align-top text-sm"
        >
          {row[col] ?? '—'}
        </td>
      ))}
    </tr>
  );

  return (
    <div className="mb-10">
      <div className="mb-3">
        <div className="text-lg font-bold text-foreground">{title}</div>
        <div className="text-muted-foreground text-sm mt-0.5">{subtitle}</div>
      </div>
      <div className="w-full overflow-x-auto rounded-lg border border-border">
        <table className="min-w-full bg-background text-sm" aria-label={title}>
          <thead className="bg-muted sticky top-0 z-10">
            <tr>
              <th className="px-3 py-2 font-semibold text-primary border-b border-border text-left whitespace-nowrap" scope="col">
                Feature
              </th>
              {cols.map((col) => (
                <th
                  key={col}
                  className="px-3 py-2 font-semibold text-primary border-b border-border text-left whitespace-nowrap"
                  scope="col"
                >
                  {COL_LABELS[col] ?? col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Main feature rows */}
            {mainRows.map((row, i) => renderRow(row, i))}

            {/* API Support section header */}
            {apiRows.length > 0 && (
              <tr className="bg-primary/5">
                <td
                  colSpan={cols.length + 1}
                  className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-primary border-b border-primary/20"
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
    </div>
  );
};

const FeatureMatrixTable: React.FC = () => {
  return (
    <div className="w-full">
      <div className="mb-6">
        <br />
        <div className="text-xl font-bold">Authorize.net Integration Feature Matrix</div>
        <div className="text-muted-foreground text-sm mt-1">
          Compare capabilities, PCI posture, and API support for each Authorize.net integration method.
        </div>
      </div>

      <MatrixTable
        title="Accept Suite — Hosted & Modern Solutions"
        subtitle="Accept.js, Accept UI, Accept Hosted, Accept Customer (CIM)"
        cols={HOSTED_COLS}
      />

      <MatrixTable
        title="Legacy & Direct Integration Methods"
        subtitle="SIM, DPM, Simple Checkout, Invoicing"
        cols={LEGACY_COLS}
      />
    </div>
  );
};

export default FeatureMatrixTable;

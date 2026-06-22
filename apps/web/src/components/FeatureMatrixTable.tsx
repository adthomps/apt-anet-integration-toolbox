import React from 'react';

import data from '@/content/feature-matrix.json';

// Dynamically detect all unique keys in the data
const allKeys = Array.from(
  data.reduce((set: Set<string>, row: Record<string, any>) => {
    Object.keys(row).forEach((k) => set.add(k));
    return set;
  }, new Set<string>())
);

// Generate column labels from keys (simple prettify)
const prettify = (key: string) =>
  key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .replace(/_/g, ' ')
    .trim();

const FeatureMatrixTable: React.FC = () => {
  return (
    <div className="w-full">
      <div className="mb-4">
        <br />
        <div className="text-xl font-bold">Authorize.net Integration Feature Matrix</div>
        <div className="text-muted-foreground text-sm mt-1">
          Compare capabilities, PCI posture, and recommended use cases for each Accept Suite integration method.
        </div>
      </div>
      <div className="w-full overflow-x-auto">
        <table className="min-w-full border border-border bg-background text-sm rounded-lg" aria-label="Feature Matrix Table">
          <thead className="bg-muted sticky top-0 z-10">
            <tr>
              {allKeys.map((key) => (
                <th
                  key={key}
                  className="px-3 py-2 font-semibold text-primary border-b border-border text-left whitespace-nowrap"
                  scope="col"
                  tabIndex={0}
                >
                  {prettify(key)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr
                key={i}
                className="even:bg-muted/30 hover:bg-primary/10 focus-within:bg-primary/10 outline-none transition-colors"
                tabIndex={0}
                aria-label={`Row ${i + 1}`}
              >
                {allKeys.map((key) => (
                  <td
                    key={key}
                    className="px-3 py-2 border-b border-border text-muted-foreground align-top whitespace-pre-line"
                  >
                    {row[key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FeatureMatrixTable;

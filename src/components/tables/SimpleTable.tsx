import React from 'react';
import { cx } from '@/utils';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  className?: string;
}

export function SimpleTable<T extends { id: string }>({
  columns,
  rows,
  onRowClick,
  empty = 'No records',
}: {
  columns: Column<T>[];
  rows: T[];
  onRowClick?: (row: T) => void;
  empty?: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left">
            {columns.map((c) => (
              <th key={c.key} className={cx('h-9 whitespace-nowrap bg-surface-sunken px-3 text-left text-[13px] font-semibold text-ink-muted', c.className)}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center text-sm text-ink-gray">{empty}</td>
            </tr>
          )}
          {rows.map((row) => (
            <tr
              key={row.id}
              onClick={() => onRowClick?.(row)}
              className={cx('border-b border-line bg-surface transition-colors', onRowClick && 'cursor-pointer hover:bg-surface-sunken')}
            >
              {columns.map((c) => (
                <td key={c.key} className={cx('h-[43px] px-3 py-2 align-middle text-ink', c.className)}>
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Metric tile used across reporting/marketing/payments starter screens. */
export function MiniStat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4 shadow-card">
      <p className="text-sm font-medium text-ink-gray">{label}</p>
      <p className="mt-1 text-2xl font-semibold leading-8 text-ink">{value}</p>
      {sub && <p className="mt-1 text-xs text-ink-gray">{sub}</p>}
    </div>
  );
}

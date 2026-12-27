import { useEffect, useState, type ReactNode } from 'react';
import { SearchX } from 'lucide-react';
import { EmptyState } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { cx } from '@/utils';
import { Dots, type Item } from './bits';

export interface Column<T> { head: string; cell: (row: T, i: number) => ReactNode; className?: string }

/** A table the way all lists of field services look: 61 high rows, three dots at the end, pages below. */
export function List<T extends { id: string }>({ rows, columns, onOpen, menu, mark, empty, tour }: {
  rows: T[]; columns: Column<T>[]; onOpen?: (row: T) => void; menu?: (row: T) => Item[];
  /** Rows that need somebody: soft yellow with an orange edge. */
  mark?: (row: T) => boolean;
  empty: { title: string; body?: string; action?: ReactNode }; tour: string;
}) {
  const [size, setSize] = useState('10'), [page, setPage] = useState(1), per = Number(size), pages = Math.max(1, Math.ceil(rows.length / per)), at = Math.min(page, pages), from = (at - 1) * per, shown = rows.slice(from, from + per);
  useEffect(() => setPage(1), [size]);
  if (!rows.length) return <div className="rounded-lg border border-line bg-surface shadow-card" data-tour={tour}><EmptyState icon={<SearchX />} title={empty.title} body={empty.body} action={empty.action} /></div>;
  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-line bg-surface shadow-card" data-tour={tour}>
        <table className="w-full border-collapse text-left">
          <thead><tr className="h-9 bg-surface-sunken text-sm font-semibold text-ink-muted"><th className="w-12 px-3 font-semibold">#</th>{columns.map((c) => <th key={c.head} className={cx('whitespace-nowrap px-3 font-semibold', c.className)}>{c.head}</th>)}{menu && <th className="w-12" aria-label="More" />}</tr></thead>
          <tbody>{shown.map((r, i) => (
            <tr key={r.id} data-id={r.id} onClick={onOpen && (() => onOpen(r))} tabIndex={onOpen ? 0 : undefined} onKeyDown={onOpen && ((e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onOpen(r); })}
              className={cx('h-[61px] border-t border-line text-sm outline-none focus-visible:bg-brand-soft', onOpen && 'cursor-pointer', mark?.(r) ? 'bg-[#fffcf5] shadow-[inset_3px_0_0_#f79009]' : onOpen && 'hover:bg-surface-sunken')}>
              <td className="px-3 text-ink-gray">{from + i + 1}</td>{columns.map((c) => <td key={c.head} className={cx('px-3', c.className)}>{c.cell(r, from + i)}</td>)}{menu && <td className="pr-2 text-right"><Dots items={menu(r)} tour={`${tour}.menu`} /></td>}
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-muted">
        <span>Showing {from + 1} to {from + shown.length} of {rows.length} results</span>
        <span className="flex items-center gap-3">Rows per page<SelectField label="Rows per page" value={size} onChange={setSize} options={['10', '20', '50'].map((v) => ({ value: v, label: v }))} className="w-16" /><span>{from + 1} - {from + shown.length} of {rows.length}</span>
          <span className="flex gap-1">{Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - at) < 3).map((n) => <button key={n} type="button" aria-label={`Page ${n}`} aria-current={n === at ? 'page' : undefined} onClick={() => setPage(n)} className={cx('h-8 min-w-[32px] rounded-md px-1 font-medium', n === at ? 'border border-[#2970ff] text-ink' : 'hover:bg-[#f2f4f7]')}>{n}</button>)}</span>
        </span>
      </div>
    </>
  );
}
/** Two lines in a cell. */
export const Two = ({ a, b }: { a: ReactNode; b?: ReactNode }) => <><span className="block truncate text-ink">{a}</span>{b && <span className="block truncate text-xs text-ink-gray">{b}</span>}</>;

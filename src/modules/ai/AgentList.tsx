/** The table both agent lists have: a tick box and three dots on each line, and the pages below. */
import { useState, type ReactNode } from 'react';
import { Folder as FolderIcon } from 'lucide-react';
import type { ID } from '@/types';
import { SelectField } from '@/components/ui/SelectField';
import { cx } from '@/utils';
import { Dots, type Item } from '@/modules/field/bits';
import { Dots as FolderDots, type Folder } from '@/modules/office/kit';
import { TD, TH } from './parts';

export interface Bulk { label: string; bad?: boolean; tour?: string; onPick: (ids: ID[]) => void }
export function AgentList<T extends { id: ID; name: string }>({ rows, head, cells, onOpen, items, bulk, empty, tour, long, tall, tops = [] }: { rows: T[]; head: string[]; cells: (row: T) => ReactNode; onOpen: (row: T) => void; items: (row: T) => Item[]; bulk: Bulk[]; empty: ReactNode; tour: string; /** The foot the way the phone agents have it. */ long?: boolean; /** High lines, as the agents of the chats have it. */ tall?: boolean; /** The folders, the first lines. */ tops?: Folder[] }) {
  const [size, setSize] = useState('10'), [page, setPage] = useState(1), [ticked, setTicked] = useState<ID[]>([]), per = Number(size), pages = Math.max(1, Math.ceil(rows.length / per)), at = Math.min(page, pages), from = (at - 1) * per, shown = rows.slice(from, from + per), on = ticked.filter((id) => rows.some((r) => r.id === id)), all = shown.length > 0 && shown.every((r) => on.includes(r.id)), side = 'h-8 rounded-md border border-line-strong px-3 font-medium text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle disabled:hover:bg-transparent';
  const flip = (id: ID) => setTicked(on.includes(id) ? on.filter((x) => x !== id) : [...on, id]), number = <button type="button" aria-current="page" aria-label={`Page ${at}`} onClick={() => setPage(1)} className="h-8 min-w-[32px] rounded-md border border-[#2970ff] px-1 font-medium text-brand-link">{at}</button>;
  return (
    <>
      {on.length > 0 && <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg bg-brand-soft px-3 py-2 text-sm text-ink" data-tour={`${tour}.bulk`}><span className="mr-2 font-medium">{on.length} ticked</span>{bulk.map((b) => <button key={b.label} type="button" data-tour={b.tour} onClick={() => { b.onPick(on); if (!b.bad) setTicked([]); }} className={cx('h-8 rounded-md border border-line-strong bg-surface px-3 text-13 font-semibold hover:bg-surface-sunken', b.bad ? 'text-bad' : 'text-ink-strong')}>{b.label}</button>)}<button type="button" onClick={() => setTicked([])} className="ml-auto text-13 font-medium text-brand-link hover:underline">Untick</button></div>}
      <div className="overflow-x-auto rounded-lg border border-line bg-surface">
        <table className={cx('w-full', tall && '[&_td]:h-16 [&_td]:py-0 [&_th+th]:border-l [&_th]:h-[43px] [&_th]:border-line [&_th]:text-sm [&_th]:text-ink')} data-tour={tour}><thead><tr><th className={cx(TH, 'w-11')}><input type="checkbox" className="tick block" aria-label="Tick all" checked={all} onChange={() => setTicked(all ? [] : shown.map((r) => r.id))} /></th>{head.map((h) => <th key={h} className={TH}>{h}</th>)}<th className={cx(TH, 'w-12')} aria-label="More" /></tr></thead>
          <tbody>{tops.map((f) => <tr key={f.id} data-id={f.id} onClick={f.open} className="cursor-pointer hover:bg-surface-sunken"><td className={TD} /><td className={cx(TD, 'font-medium')} colSpan={head.length}><span className="flex items-center gap-2"><FolderIcon size={17} className="text-ink-gray" />{f.name}</span></td><td className={cx(TD, 'text-right')}><FolderDots label={`More for ${f.name}`} items={f.menu} /></td></tr>)}
            {shown.map((r) => <tr key={r.id} data-id={r.id} onClick={() => onOpen(r)} className={cx('cursor-pointer', on.includes(r.id) ? 'bg-brand-soft' : 'hover:bg-surface-sunken')}><td className={TD} onClick={(e) => e.stopPropagation()}><input type="checkbox" className="tick block" aria-label={`Tick ${r.name}`} checked={on.includes(r.id)} onChange={() => flip(r.id)} /></td>{cells(r)}<td className={cx(TD, 'text-right')}><Dots items={items(r)} label={`More for ${r.name}`} tour={`${tour}.menu`} /></td></tr>)}
            {!rows.length && !tops.length && <tr><td colSpan={head.length + 2}>{empty}</td></tr>}</tbody></table>
      </div>
      {rows.length > 0 && <div className="mt-3 flex flex-wrap items-center justify-end gap-3 text-13 text-ink-strong" data-tour={`${tour}.foot`}>{long && <span className="mr-auto text-ink-muted">Showing {from + 1} to {from + shown.length} of {rows.length} results</span>}<span>Rows per page</span><SelectField label="Rows per page" value={size} onChange={(v) => { setSize(v); setPage(1); }} options={['10', '20', '50'].map((v) => ({ value: v, label: v }))} className="w-16" />{!long && <span>{from + 1} - {from + shown.length} of {rows.length}</span>}
        <span className="flex items-center gap-1.5">{(long || pages > 1) && <button type="button" disabled={at === 1} onClick={() => setPage(at - 1)} className={side}>Previous</button>}{number}{(long || pages > 1) && <button type="button" disabled={at === pages} onClick={() => setPage(at + 1)} className={side}>Next</button>}</span></div>}
    </>
  );
}

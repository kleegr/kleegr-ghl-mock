/** "Bulk actions": what was done to many records at once, for contacts, for opportunities and for each list of his own. */
import { useState } from 'react';
import { create } from 'zustand';
import { BarChart2, Calendar, EllipsisVertical, Search } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { perVisitor } from '@/utils/perVisitor';
import { Avatar } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { clock, dayYear } from '@/components/talk/channels';
import { dayKey } from '@/data/hours';

/** contacts, opportunities, or the id of one of his own lists. */
export type BulkArea = string;
interface Done { id: number; area: BulkArea; label: string; what: string; count: number; at: string; by: string }
export const useDone = perVisitor(create<{ list: Done[] }>(() => ({ list: [] })));
export const logBulk = (area: BulkArea, what: string, count: number, label?: string) => {
  const at = new Date();
  useDone.setState((s) => ({ list: [{ id: s.list.length + 1, area, what, count, label: label ?? `${what.toLowerCase().replace(/\s+/g, '-')}-${at.getMonth() + 1}-${at.getDate()}-${count}`, at: at.toISOString(), by: useStore.getState().users.find((u) => u.isCurrentUser)?.name ?? '' }, ...s.list] }));
};

export function BulkLog({ area }: { area: BulkArea }) {
  const all = useDone((s) => s.list).filter((d) => d.area === area);
  const users = useStore((s) => s.users);
  const [what, setWhat] = useState('');
  const [by, setBy] = useState('');
  const [open, setOpen] = useState<number | null>(null), [state, setState] = useState(''), [from, setFrom] = useState(dayKey(Date.now() - 183 * 86_400_000)), [to, setTo] = useState(dayKey(Date.now()));
  const rows = all.filter((d) => (!what || d.what === what) && (!by || d.by === by) && (!state || state === 'Complete') && dayKey(d.at) >= from && dayKey(d.at) <= to);
  return (
    <div className="h-full overflow-y-auto bg-surface-panel p-5">
      <h1 className="text-xl font-semibold text-ink">Bulk actions</h1>
      <p className="mt-1 text-sm text-ink-gray">Track progress and results for bulk actions.</p>
      <div className="mt-5 rounded-lg border border-line bg-surface p-4">
        <div className="flex flex-wrap items-center gap-3 text-13 text-ink-gray"><span>Filters</span>
<span className="flex h-8 divide-x divide-line rounded border border-line-strong text-sm text-ink">{([['From date', from, setFrom], ['To date', to, setTo]] as const).map(([label, v, set]) => <span key={label} className="flex items-center gap-2 px-2.5"><Calendar size={14} className="text-ink-gray" /><input type="date" aria-label={label} value={v} onChange={(e) => set(e.target.value || v)} className="bg-transparent text-sm outline-none" /></span>)}</span>
          <SelectField label="Status" className="w-40" value={state} options={[{ value: '', label: 'All statuses' }, ...['Complete', 'Running', 'Failed'].map((x) => ({ value: x, label: x }))]} onChange={setState} />
          <SelectField label="Action" className="w-44" value={what} options={[{ value: '', label: 'All actions' }, ...[...new Set(all.map((d) => d.what))].map((x) => ({ value: x, label: x }))]} onChange={setWhat} />
          <SelectField label="User" className="w-44" value={by} options={[{ value: '', label: 'All users' }, ...users.map((u) => ({ value: u.name, label: u.name }))]} onChange={setBy} />
        </div>
        <div className="mt-3 overflow-x-auto border border-line">
          <table className="w-full min-w-[860px] text-13 text-ink-strong">
            <thead><tr className="bg-surface-sunken text-left text-ink">{['Action label', 'Operation', 'Status', 'User', 'Created (EST)', 'Completed (EST)', 'Statistics', 'Actions'].map((h) => <th key={h} className="h-9 border-b border-r border-line px-3 font-semibold last:border-r-0">{h}</th>)}</tr></thead>
            <tbody>{rows.map((d) => { const when = <>{dayYear(d.at)} <span className="text-11 text-ink-gray">{clock(d.at)}</span></>; return (
              <tr key={d.id} className="[&>td]:h-9 [&>td]:border-r [&>td]:border-t [&>td]:border-line [&>td]:px-3">
                <td className="max-w-[220px] truncate text-ink-gray">{d.label}</td><td className="font-medium">{d.what}</td><td><span className="rounded bg-[#d1fadf] px-2 py-0.5 text-ink">Complete</span></td>
                <td><span className="flex items-center gap-2"><Avatar name={d.by} size="xs" className="!bg-[#d1e0ff]" />{d.by}</span></td><td>{when}</td><td>{when}</td>
                <td><button onClick={() => setOpen(open === d.id ? null : d.id)} aria-label="How many" title="How many" className="mx-auto flex items-center gap-1.5 hover:text-brand"><BarChart2 size={15} />{open === d.id && `${d.count} of ${d.count} done`}</button></td>
                <td><button aria-label="Take off the list" title="Take off the list" onClick={() => useDone.setState((s) => ({ list: s.list.filter((x) => x.id !== d.id) }))} className="mx-auto block hover:text-bad"><EllipsisVertical size={15} /></button></td>
              </tr>); })}</tbody>
          </table>
          {rows.length === 0 && <p className="flex flex-col items-center gap-2 py-12 text-sm text-ink-gray"><Search size={20} className="text-ink-subtle" />Nothing was done to many {area} at once yet. Tick a few, then change them in one go.</p>}
        </div>
        <p className="mt-3 text-13 text-ink-gray">Page 1</p>
      </div>
    </div>
  );
}

/** The panel at the right, 320 wide: what the calendar shows. */
import { useState } from 'react';
import { ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { useMore } from '../more';

/** null: every one of them. An empty list: nobody, so the calendar stands empty. */
export interface Shown { type: 'all' | 'appointments' | 'blocked'; users: ID[] | null; calendars: ID[] | null }
export const EVERYTHING: Shown = { type: 'all', users: null, calendars: null };
/** Who goes out to a customer stands on no calendar: a line of its own. */
export const VISITS = 'field-visits';

export function ManageView({ value, onChange, onClose }: { value: Shown; onChange: (v: Shown) => void; onClose: () => void }) {
  const users = useStore((s) => s.users), real = useStore((s) => s.calendars), road = useStore((s) => s.visits.length > 0), groups = useMore((s) => s.groups);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string[]>(['Users']), [every, setEvery] = useState(false);
  const fits = (w: string) => w.toLowerCase().includes(q.trim().toLowerCase());
  const calendars = [...real, ...(road ? [{ id: VISITS, name: 'Field visits', color: '#4e5ba6', group: undefined }] : [])], allUsers = users.map((u) => u.id), allCalendars = calendars.map((c) => c.id);
  const flip = (l: ID[], id: ID, all: ID[]) => { const next = l.includes(id) ? l.filter((x) => x !== id) : [...l, id]; return all.every((x) => next.includes(x)) ? null : next; }, whose = value.users ?? allUsers, which = value.calendars ?? allCalendars;
  /** A group is all of its calendars at once. */
  const inGroup = (g: string) => calendars.filter((c) => c.group === g).map((c) => c.id);
  const parts = [
    { name: 'Users', list: users.map((u) => ({ id: u.id, name: u.name, color: '' })), on: whose, set: (id: ID) => onChange({ ...value, users: flip(whose, id, allUsers) }) },
    { name: 'Calendars', list: calendars, on: which, set: (id: ID) => onChange({ ...value, calendars: flip(which, id, allCalendars) }) },
    // everything stands there: a group is then the only one, afterwards one more or one less
    { name: 'Groups', list: groups.filter((g) => inGroup(g).length).map((g) => ({ id: g, name: g, color: '' })), on: value.calendars ? groups.filter((g) => inGroup(g).length && inGroup(g).every((id) => which.includes(id))) : [], set: (g: ID) => { const l = inGroup(g), had = value.calendars ?? []; onChange({ ...value, calendars: l.every((id) => had.includes(id)) ? had.filter((id) => !l.includes(id)) : [...new Set([...had, ...l])] }); } },
  ];
  return (
    <aside data-tour="calendars.selector" aria-label="Manage view" className="flex h-full w-full flex-col overflow-y-auto border-l border-line bg-surface">
      <p className="flex h-[39px] shrink-0 items-center justify-between border-b border-line px-2 text-base font-semibold text-ink">Manage view<button onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded hover:bg-surface-sunken"><X size={17} /></button></p>
      <div className="px-4 pb-4 pt-2.5">
        <fieldset className="rounded bg-[#f5f8ff] px-4 pb-3.5 pt-3"><legend className="sr-only">View by type</legend><p className="mb-1 text-sm font-medium text-ink">View by type</p>{([['all', 'All'], ['appointments', 'Appointments'], ['blocked', 'Blocked slots']] as const).map(([k, l]) => <label key={k} className="flex h-[27px] cursor-pointer items-center gap-2 text-sm text-ink-strong"><input type="radio" name="calendar-type" checked={value.type === k} onChange={() => onChange({ ...value, type: k })} className="peer sr-only" /><span className={cx('grid h-[18px] w-[18px] place-items-center rounded-full border bg-surface peer-focus-visible:ring-2', value.type === k ? 'border-brand' : 'border-line-strong')}>{value.type === k && <i className="h-2 w-2 rounded-full bg-brand" />}</span>{l}</label>)}</fieldset>
        <p className="mt-5 flex items-center justify-between text-sm font-medium text-ink">Filters<button onClick={() => { onChange({ type: 'all', users: [], calendars: [] }); setQ(''); }} className="flex items-center gap-1 font-semibold text-brand-link"><X size={15} />Clear all</button></p>
        <label className="mt-2 flex h-[34px] items-center gap-2 rounded border border-line-strong px-2.5 text-ink-gray focus-within:border-brand"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search users, calendars, or groups" aria-label="Search users and calendars" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /></label>
        {parts.map((p) => { const on = open.includes(p.name); return (
          <div key={p.name} data-name={p.name} className="-mx-4 border-b border-line px-4 py-3 last:border-0">
            <button onClick={() => setOpen(on ? open.filter((x) => x !== p.name) : [...open, p.name])} aria-expanded={on} className="flex items-center gap-2 text-sm font-semibold text-ink">{on ? <ChevronUp size={14} /> : <ChevronDown size={14} />}{p.name}{p.on.length > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#d1e0ff] px-1 text-xs font-medium text-brand-link">{p.on.length}</span>}</button>
            {on && !p.list.length && <p className="mt-1.5 text-13 text-ink-gray">No group has a calendar in it yet.</p>}{on && <div className="mt-1.5">{p.list.filter((x) => fits(x.name)).slice(0, every || q || p.name !== 'Calendars' ? undefined : 5).map((x) => <label key={x.id} data-id={x.id} className="flex h-7 cursor-pointer items-center gap-2 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={p.on.includes(x.id)} onChange={() => p.set(x.id)} />{x.color && <i className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: x.color }} />}<span className="truncate">{x.name}</span></label>)}{p.name === 'Calendars' && !q && p.list.length > 5 && <button type="button" onClick={() => setEvery(!every)} className="mt-1 text-sm font-semibold text-brand-link">{every ? 'See less' : `See more (+${p.list.length - 5})`}</button>}</div>}
          </div>); })}
      </div>
    </aside>
  );
}

/** "Appointments": every booking in a table, rows 70 high, the status can be changed right there. Filters, order, columns and lists of his own come from the right. */
import { useEffect, useMemo, useState } from 'react';
import { ArrowDownUp, Calendar, ChevronRight, Columns3, EllipsisVertical, Filter, Lock, Plus, Search, SlidersHorizontal, Trash2, X } from 'lucide-react';
import type { ID } from '@/types';
import { out } from '@/canvas/home';
import { useStore } from '@/store/useStore';
import { kindOf } from '@/store/calendars';
import { usePref } from '@/modules/settings/usePref';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { Choose, OldFoot, OldMenu, OldRow, OldSide } from '@/components/ui/Pop';
import { useGo } from '@/components/shell/useGo';
import { cx, fullName } from '@/utils';
import { rangeWords, titled } from '../time';
import { COLUMNS, FIELDS, firstRule, ownersOf, read, rowsOf, seesOf, usual, whole, type Look, type Rule, type Saved, type Tab } from '../list';
import { consentOf } from '../consent';
import { ConsentWindow } from './ConsentWindow';
import { StatusPick } from './StatusPick';

const DOTS = ['#7a6fbe', '#5fb3a8', '#b5656b', '#7f7fd5', '#c08a5a', '#c05fa8'], same = (a: Look, b: Look) => JSON.stringify([a.rules, a.sort, a.up, a.columns]) === JSON.stringify([b.rules, b.sort, b.up, b.columns]);
const TABS: [Tab, string][] = [['upcoming', 'Upcoming'], ['cancelled', 'Cancelled'], ['all', 'All']];

export function AppointmentList({ onOpen, onNew, onEdit }: { onOpen: (id: ID) => void; onNew: () => void; onEdit: (id: ID) => void }) {
  const s = useStore(), go = useGo();
  const [tab, setTab] = useState<Tab | string>('upcoming'), [kind, setKind] = useState('meetings'), [q, setQ] = useState('');
  const [kept, keep] = usePref('visits.list', ''), [mine, keepMine] = usePref('visits.lists', '');
  const lists = useMemo(() => read<Saved[]>(mine, []), [mine]), own = lists.find((l) => l.id === tab), look = useMemo(() => read<Look>(kept, usual()), [kept]), base: Look = own ?? usual(), changed = !same(look, base);
  const [side, setSide] = useState<'filters' | 'sort' | 'columns' | 'list' | null>(null), [menu, setMenu] = useState<ID | null>(null), [consent, setConsent] = useState<ID | null>(null), [ask, setAsk] = useState<ID | null>(null), [page, setPage] = useState(1);
  const setLook = (l: Look) => { keep(same(l, usual()) ? '' : JSON.stringify({ rules: l.rules, sort: l.sort, up: l.up, columns: l.columns })); setPage(1); };
  const turn = (t: string) => { setTab(t); setLook(lists.find((l) => l.id === t) ?? usual()); };
  useEffect(() => { if (!menu) return; const shut = (e: PointerEvent) => { if (!(e.target as Element).closest('[data-pop]')) setMenu(null); }; window.addEventListener('pointerdown', shut); return () => window.removeEventListener('pointerdown', shut); }, [menu]);
  const k = useMemo(() => seesOf(s), [s.contacts, s.calendars, s.users]); // eslint-disable-line react-hooks/exhaustive-deps
  const service = (id: ID) => { const c = k.calendars.get(id); return kindOf(c) === 'service' || /visit|service|repair/i.test(c?.name ?? ''); };
  const rows = rowsOf(s, k, own ? 'all' : (tab as Tab), look, q).filter((a) => kind === 'meetings' || service(a.calendarId));
  const cols = look.columns.map((id) => COLUMNS.find((c) => c.id === id)!).filter(Boolean), count = whole(look.rules).length + (own || tab === 'all' ? 0 : 1), pages = Math.max(1, Math.ceil(rows.length / 10)), at = Math.min(page, pages);
  const save = (name: string) => { const id = `list_${lists.length + 1}_${name.length}${Date.now() % 1000}`; keepMine(JSON.stringify([...lists, { ...look, id, name }])); setTab(id); setSide(null); s.pushToast({ title: `${name} is in the row now`, variant: 'success' }); };
  const pill = 'flex h-[30px] items-center gap-1.5 rounded-full border border-line px-2.5 text-sm font-medium text-ink-strong hover:bg-surface-sunken', gone = s.appointments.find((a) => a.id === ask);
  return (
    <div data-tour="calendars.agenda" className="h-full overflow-y-auto px-6 pb-6 pt-5">
      <div className="flex flex-wrap items-center gap-4"><h1 className="text-2xl font-semibold text-ink">Appointments</h1><SelectField label="Which ones" tall className="w-40" value={kind} options={[{ value: 'meetings', label: 'Meetings' }, { value: 'services', label: 'Services' }]} onChange={setKind} /><Button className="ml-auto !h-9" data-tour="calendars.bookButton" onClick={onNew}><Plus size={17} />New appointment</Button></div>
      <div className="mt-4 flex items-center gap-4 border-b border-line text-sm font-semibold">
        <div className="flex min-w-0 items-center gap-4 overflow-x-auto [scrollbar-width:none]">
          {[...TABS, ...lists.map((l): [string, string] => [l.id, l.name])].map(([id, l]) => <button key={id} onClick={() => turn(id)} aria-current={tab === id} className={cx('h-10 shrink-0 whitespace-nowrap border-b-2 px-1', tab === id ? 'border-brand text-[#1570ef]' : 'border-transparent text-ink-gray hover:text-ink')}>{l}</button>)}
          <button onClick={() => setSide('list')} className="flex h-10 shrink-0 items-center gap-1 whitespace-nowrap border-b-2 border-transparent text-ink-strong hover:text-ink"><Plus size={15} />Smart list</button>
        </div>
        <button onClick={() => setSide('list')} className="ml-auto flex shrink-0 items-center gap-1.5 whitespace-nowrap text-ink-strong"><SlidersHorizontal size={14} />Customize list{changed && <i title="Not saved yet" className="h-1.5 w-1.5 rounded-full bg-[#f79009]" />}</button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button onClick={() => setSide('filters')} className={pill}><Filter size={13} />Advanced filters ( {count} )</button><button onClick={() => setSide('sort')} className={pill}><ArrowDownUp size={13} />Sort by ( 1 )</button>
        <label className="ml-auto flex h-10 w-[240px] items-center gap-2 rounded-lg border border-line px-3 text-ink-gray focus-within:border-brand"><Search size={16} /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search by title" aria-label="Search by title" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /></label>
        <button onClick={() => setSide('columns')} className="flex items-center gap-1.5 text-sm font-semibold text-ink-strong"><Columns3 size={14} />Manage columns</button>
      </div>
      <div className={cx('mt-4 overflow-x-auto rounded-t-lg border border-line', menu && rows.length < 5 && 'min-h-[320px]')}>
        <table className="w-max min-w-full table-fixed text-sm text-ink-gray">
          <colgroup><col style={{ width: 84 }} /><col style={{ width: 224 }} />{cols.map((c) => <col key={c.id} style={{ width: c.wide }} />)}<col style={{ width: 84 }} /></colgroup>
          <thead><tr className="bg-surface-sunken text-left text-13 [&>th]:h-11 [&>th]:px-4 [&>th]:font-medium"><th className="!px-6">#</th><th>Title</th>{cols.map((c) => <th key={c.id}>{c.name}</th>)}<th className="sticky right-0 bg-surface-sunken" /></tr></thead>
          <tbody>{rows.slice((at - 1) * 10, at * 10).map((a, i, l) => { const c = k.contacts.get(a.contactId); return (
            <tr key={a.id} data-id={a.id} className="h-[70px] border-t border-line [&>td]:px-4">
              <td className="!px-6">{(at - 1) * 10 + i + 1}</td><td><span className="flex items-center gap-2"><Calendar size={16} className="shrink-0" /><span className="line-clamp-2">{titled(a, c)}</span></span></td>
              {cols.map(({ id, words }) => <td key={id}>{id === 'contact' ? c && <button onClick={() => go('/contacts', ['contact', c.id])} className="flex w-full items-center gap-1.5 rounded-full bg-[#f9fafb] px-1 py-0.5 text-left hover:text-brand"><i className="grid h-[17px] w-[17px] shrink-0 place-items-center rounded-full text-[10px] font-semibold not-italic text-white" style={{ background: DOTS[((c.firstName.charCodeAt(0) || 0) + c.lastName.length) % DOTS.length] }}>{(c.firstName || c.lastName)[0]}</i><span className="truncate">{fullName(c)}</span></button>
                : id === 'status' ? <StatusPick value={a.status} label={a.label} onPick={(status, label) => s.updateAppointment(a.id, { status, label })} />
                : id === 'time' ? `${new Date(a.startTime).toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })}, ${rangeWords(a).split(' – ')[0].padStart(8, '0')} (EST)`
                : id === 'owner' && ownersOf(a, k).length > 2 ? `${ownersOf(a, k)[0].name} and ${ownersOf(a, k).length - 1} more` : words(a, k)}</td>)}
              <td data-pop className={cx('sticky right-0 bg-surface', menu === a.id && 'z-10')}><button onClick={() => setMenu(menu === a.id ? null : a.id)} aria-label={`More for ${a.title}`} aria-expanded={menu === a.id} className="mx-auto grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-behind"><EllipsisVertical size={17} /></button>{menu === a.id && <OldMenu className={cx('right-6 w-44', i > 3 && i > l.length - 4 ? 'bottom-14' : 'top-14')}><div onClick={() => setMenu(null)}><OldRow onClick={() => onOpen(a.id)}>View details</OldRow><OldRow off={!consentOf(s, a)} onClick={() => setConsent(a.id)}>View consent</OldRow><OldRow onClick={() => onEdit(a.id)}>Edit</OldRow><OldRow onClick={() => onEdit(a.id)}>Reschedule</OldRow><OldRow onClick={() => setAsk(a.id)}>Delete</OldRow></div></OldMenu>}</td>
            </tr>); })}</tbody>
        </table>
        {rows.length === 0 && <div className="flex flex-col items-center py-16 text-center"><span className="grid h-12 w-12 place-items-center rounded-full bg-[#f2f4f7] text-ink-gray"><Calendar size={22} /></span><p className="mt-3 text-base font-medium text-ink">No appointments found</p><p className="mt-1 text-sm text-ink-muted">{q || whole(look.rules).length ? 'Try other words, or take a filter off.' : 'Appointments you book stand here.'}</p>{(q || whole(look.rules).length > 0) && <button onClick={() => { setQ(''); setLook({ ...look, rules: [] }); }} className="mt-3 text-sm font-semibold text-brand-link">Clear all</button>}</div>}
      </div>
      <p className="flex items-center justify-between rounded-b-lg border border-t-0 border-line px-6 py-3 text-sm font-medium text-ink-strong"><Button size="sm" variant="secondary" disabled={at < 2} onClick={() => setPage(at - 1)}>Previous</Button><span>Page {at} of {pages}</span><Button size="sm" variant="secondary" disabled={at >= pages} onClick={() => setPage(at + 1)}>Next</Button></p>
      {side === 'filters' && <Filters look={look} upcoming={!own && tab === 'upcoming'} onClose={() => setSide(null)} onApply={(rules) => { setLook({ ...look, rules }); setSide(null); }} />}
      {side === 'sort' && <Sort look={look} onClose={() => setSide(null)} onApply={(p) => { setLook({ ...look, ...p }); setSide(null); }} />}
      {side === 'columns' && <Columns look={look} onClose={() => setSide(null)} onApply={(columns) => { setLook({ ...look, columns }); setSide(null); }} />}
      {side === 'list' && <List name={own?.name ?? ''} look={look} changed={changed} onClose={() => setSide(null)} onGo={setSide} onDiscard={() => setLook(base)} onSave={save}
        onKeep={own && ((name) => { keepMine(JSON.stringify(lists.map((l) => (l.id === own.id ? { ...own, ...look, name } : l)))); setSide(null); })} onDrop={own && (() => { keepMine(lists.length > 1 ? JSON.stringify(lists.filter((l) => l.id !== own.id)) : ''); setTab('upcoming'); setLook(usual()); setSide(null); })} />}
      {consent && <ConsentWindow id={consent} onClose={() => setConsent(null)} />}
      {gone && <Sure what={titled(gone, k.contacts.get(gone.contactId))} onClose={() => setAsk(null)} onYes={() => { s.removeAppointment(gone.id); s.pushToast({ title: 'Appointment deleted', variant: 'success' }); setAsk(null); }} />}
    </div>
  );
}

const BOX = '[&>button]:!min-h-[40px] [&>button]:!border-line-strong [&>button]:!px-3 [&>button]:!text-sm';
function Filters({ look, upcoming, onApply, onClose }: { look: Look; upcoming: boolean; onApply: (l: Rule[]) => void; onClose: () => void }) {
  const s = useStore(), [l, setL] = useState<Rule[]>(look.rules), put = (i: number, r: Rule) => setL(l.map((x, n) => (n === i ? r : x)));
  return (
    <OldSide title="Advanced filters" width={500} tour="calendars.filterSide" onClose={onClose} footer={<><OldFoot onClick={onClose}>Cancel</OldFoot><OldFoot main off={whole(l).length !== l.length} onClick={() => onApply(l)}>Apply</OldFoot></>}>
      <p className="mb-4 text-sm text-ink-muted">Apply filters to appointments</p>
      {upcoming && <p className="mb-3 rounded-lg bg-[#f9fafb] p-3 text-sm text-ink-muted">Upcoming ones only: what's over stands under All.</p>}
      {l.map((r, i) => { const f = FIELDS.find((x) => x.id === r.field)!; return (
        <div key={i}>{i > 0 && <p className="py-2 text-center text-13 font-semibold text-ink-gray">AND</p>}
          <div className="space-y-2.5 rounded-lg border border-line bg-[#f9fafb] p-3">
            <div className="grid grid-cols-[1fr_1fr_36px] gap-2"><Choose label="Field" className={BOX} value={r.field} options={FIELDS.map((x) => ({ value: x.id, label: x.name }))} onPick={([v]) => v !== r.field && put(i, firstRule(v))} /><Choose label="Rule" className={BOX} value={r.op} options={f.ops.map(([value, label]) => ({ value, label }))} onPick={([op]) => put(i, { ...r, op })} /><button type="button" onClick={() => setL(l.filter((_, n) => n !== i))} aria-label="Take this filter off" className="grid h-10 place-items-center rounded text-ink-gray hover:text-bad"><Trash2 size={17} /></button></div>
            {f.day ? <input type="date" aria-label="Value" value={r.value[0] ?? ''} onChange={(e) => put(i, { ...r, value: [e.target.value] })} className="h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink outline-none focus:border-[#84adff]" /> : <Choose many label="Value" className={BOX} value={r.value} hint="Please select" options={f.options!(s).map(([value, label]) => ({ value, label }))} onPick={(value) => put(i, { ...r, value })} />}
          </div>
        </div>); })}
      <button type="button" onClick={() => setL([...l, firstRule(FIELDS.find((f) => !l.some((r) => r.field === f.id))?.id ?? 'time')])} className="mt-3 flex h-10 items-center gap-1.5 text-sm font-semibold text-brand-link"><Plus size={16} />Add filter</button>
    </OldSide>);
}
function Sort({ look, onApply, onClose }: { look: Look; onApply: (p: { sort: string; up: boolean }) => void; onClose: () => void }) {
  const [sort, setSort] = useState(look.sort), [up, setUp] = useState(look.up);
  return (
    <OldSide title="Sort by" width={500} onClose={onClose} footer={<><OldFoot onClick={onClose}>Cancel</OldFoot><OldFoot main onClick={() => onApply({ sort, up })}>Apply</OldFoot></>}>
      <p className="mb-4 text-sm text-ink-muted">The order of the appointments</p>
      <div className="grid grid-cols-2 gap-2"><Choose label="Sort by" className={BOX} value={sort} options={[{ value: 'title', label: 'Title' }, ...COLUMNS.map((c) => ({ value: c.id, label: c.name }))]} onPick={([v]) => setSort(v)} /><Choose label="Order" className={BOX} value={up ? 'up' : 'down'} options={[{ value: 'up', label: 'Ascending' }, { value: 'down', label: 'Descending' }]} onPick={([v]) => setUp(v === 'up')} /></div>
    </OldSide>);
}
function Columns({ look, onApply, onClose }: { look: Look; onApply: (l: string[]) => void; onClose: () => void }) {
  const [on, setOn] = useState(look.columns);
  return (
    <OldSide title="Manage columns" width={500} onClose={onClose} footer={<><OldFoot onClick={onClose}>Cancel</OldFoot><OldFoot main onClick={() => onApply(on)}>Apply</OldFoot></>}>
      <p className="mb-4 text-sm text-ink-muted">Manage columns for the appointment list view</p>
      <div className="rounded-lg border border-line"><p className="flex h-11 items-center gap-3 border-b border-line px-3 text-sm text-ink-gray"><Lock size={15} />Title</p>{COLUMNS.map((c) => <label key={c.id} className="flex h-11 cursor-pointer items-center gap-3 border-b border-line px-3 text-sm text-ink-strong last:border-0"><input type="checkbox" className="tick" checked={on.includes(c.id)} onChange={() => setOn(on.includes(c.id) ? on.filter((x) => x !== c.id) : [...on, c.id])} />{c.name}</label>)}</div>
    </OldSide>);
}
function List({ name: was, look, changed, onGo, onDiscard, onSave, onKeep, onDrop, onClose }: { name: string; look: Look; changed: boolean; onGo: (to: 'filters' | 'sort' | 'columns') => void; onDiscard: () => void; onSave: (name: string) => void; onKeep?: (name: string) => void; onDrop?: () => void; onClose: () => void }) {
  const [name, setName] = useState(was), n = whole(look.rules).length, row = 'flex h-14 w-full items-center gap-3 border-b border-line text-left text-sm font-medium text-ink-strong hover:text-brand-link', other = name.trim() && name.trim() !== was;
  const line = (label: string, words: string, to: 'filters' | 'sort' | 'columns', Sign: typeof Filter) => <button type="button" className={row} onClick={() => onGo(to)}><Sign size={16} />{label}<span className="ml-auto font-normal text-ink-gray">{words}</span><ChevronRight size={16} className="text-ink-gray" /></button>;
  return (
    <OldSide title="Customize list" width={500} tour="calendars.listSide" onClose={onClose} footer={<><OldFoot off={!changed} onClick={onDiscard}>Discard changes</OldFoot>{onKeep && <OldFoot onClick={() => onKeep(name.trim() || was)}>Save</OldFoot>}<OldFoot main off={!other} onClick={() => onSave(name.trim())}>Save as new</OldFoot></>}>
      <label className="block text-sm font-medium text-ink-strong">Name<input value={name} onChange={(e) => setName(e.target.value)} aria-label="Name of the list" placeholder="Tomorrow's estimates" className="mt-1.5 h-10 w-full rounded-lg border border-line-strong px-3 text-sm font-normal text-ink outline-none placeholder:text-ink-gray focus:border-[#84adff]" /></label>
      <div className="mt-4">{line('Advanced filters', `${n} ${n === 1 ? 'filter' : 'filters'}`, 'filters', Filter)}{line('Sort by', look.sort === 'title' ? 'Title' : COLUMNS.find((c) => c.id === look.sort)?.name ?? '', 'sort', ArrowDownUp)}{line('Columns', `${look.columns.length + 1} shown`, 'columns', Columns3)}</div>
      {onDrop && <button type="button" onClick={onDrop} className="mt-4 flex h-9 items-center gap-1.5 text-sm font-medium text-[#b42318]"><Trash2 size={15} />Delete this list</button>}
    </OldSide>);
}
function Sure({ what, onYes, onClose }: { what: string; onYes: () => void; onClose: () => void }) {
  return out(<div className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4" role="alertdialog" aria-modal="true" aria-label="Delete appointment"><div className="animate-pop w-full max-w-[400px] rounded-xl bg-surface p-6 shadow-pop"><p className="flex items-start justify-between text-lg font-semibold text-ink">Delete appointment<button onClick={onClose} aria-label="Close" className="-mt-1 grid h-8 w-8 place-items-center text-ink-gray"><X size={20} /></button></p><p className="mt-1 text-sm text-ink-muted">{what} goes off the calendar.</p><p className="mt-6 flex justify-end gap-3"><OldFoot onClick={onClose}>Cancel</OldFoot><button type="button" onClick={onYes} className="h-10 rounded-lg bg-[#d92d20] px-4 text-sm font-semibold text-white hover:bg-[#b42318]">Delete</button></p></div></div>);
}

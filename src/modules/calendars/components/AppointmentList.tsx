/** "Appointments": every booking in a table, rows 66 high, the status can be changed right there. */
import { useState } from 'react';
import { ArrowUpDown, Calendar, Columns3, EllipsisVertical, Filter, Plus, Search, SlidersHorizontal } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { and, isThere, kindOf } from '@/store/calendars';
import { Button } from '@/components/ui/primitives';
import { Drawer, Field } from '@/components/ui/Drawer';
import { SelectField } from '@/components/ui/SelectField';
import { useGo } from '@/components/shell/useGo';
import { cx, fullName } from '@/utils';
import { rangeWords, titled } from '../time';
import { StatusPick } from './StatusPick';

const COLUMNS = [['contact', 'Contact', 226], ['status', 'Status', 208], ['time', 'Appointment time', 288], ['calendar', 'Calendar', 200], ['owner', 'Appointment owner', 180], ['place', 'Location', 230]] as const;
type Key = (typeof COLUMNS)[number][0];
const DOTS = ['#7a6fbe', '#5fb3a8', '#b5656b', '#7f7fd5', '#c08a5a', '#c05fa8'];

export function AppointmentList({ onOpen, onNew, onEdit }: { onOpen: (id: ID) => void; onNew: () => void; onEdit: (id: ID) => void }) {
  const s = useStore();
  const go = useGo();
  const [tab, setTab] = useState<'upcoming' | 'cancelled' | 'all'>('upcoming');
  const [kind, setKind] = useState('meetings');
  const [q, setQ] = useState('');
  const [late, setLate] = useState(false);
  const [side, setSide] = useState<'filters' | 'columns' | null>(null);
  const [calendar, setCalendar] = useState('');
  const [owner, setOwner] = useState('');
  const [hidden, setHidden] = useState<Key[]>([]);
  const [menu, setMenu] = useState<ID | null>(null);
  const [page, setPage] = useState(1);
  const contactOf = (id: ID) => s.contacts.find((c) => c.id === id);
  const calendarOf = (id: ID) => s.calendars.find((c) => c.id === id);
  const rows = s.appointments.filter((a) => !a.blocked && (tab === 'all' || (tab === 'cancelled' ? a.status === 'cancelled' : a.status !== 'cancelled' && +new Date(a.endTime) > Date.now())) && (!calendar || a.calendarId === calendar) && (!owner || isThere(a, owner)) && (kind === 'meetings' || kindOf(calendarOf(a.calendarId)) === 'service' || /visit|service|repair/i.test(calendarOf(a.calendarId)?.name ?? '')) && `${a.title} ${contactOf(a.contactId) ? fullName(contactOf(a.contactId)!) : ''}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => a.startTime.localeCompare(b.startTime) * (late !== (tab !== 'upcoming') ? -1 : 1));
  const cols = COLUMNS.filter(([k]) => !hidden.includes(k));
  const count = 1 + (calendar ? 1 : 0) + (owner ? 1 : 0), pages = Math.max(1, Math.ceil(rows.length / 10)), at = Math.min(page, pages);
  const pill = 'flex h-[30px] items-center gap-1.5 rounded-full border border-line px-2.5 text-sm font-medium text-ink-strong hover:bg-surface-sunken';
  const row = 'flex h-9 w-full items-center px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken';
  return (
    <div data-tour="calendars.agenda" className="h-full overflow-y-auto px-6 pb-6 pt-5">
      <div className="flex flex-wrap items-center gap-4"><h1 className="text-2xl font-semibold text-ink">Appointments</h1><SelectField label="Which ones" tall className="w-40" value={kind} options={[{ value: 'meetings', label: 'Meetings' }, { value: 'services', label: 'Services' }]} onChange={setKind} /><Button className="ml-auto !h-9" data-tour="calendars.bookButton" onClick={onNew}><Plus size={17} />New appointment</Button></div>
      <div className="mt-4 flex items-center gap-4 border-b border-line text-sm font-semibold">
        {([['upcoming', 'Upcoming'], ['cancelled', 'Cancelled'], ['all', 'All']] as const).map(([k, l]) => <button key={k} onClick={() => { setTab(k); setPage(1); }} aria-current={tab === k} className={cx('-mb-px h-10 border-b-2 px-1', tab === k ? 'border-brand text-[#1570ef]' : 'border-transparent text-ink-gray hover:text-ink')}>{l}</button>)}
        <button onClick={() => setSide('columns')} className="ml-auto flex items-center gap-1.5 text-ink-strong"><SlidersHorizontal size={14} />Customize list</button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button onClick={() => setSide('filters')} className={pill}><Filter size={13} />Advanced filters ( {count} )</button><button onClick={() => setLate(!late)} title={late ? 'Latest first' : 'Soonest first'} className={pill}><ArrowUpDown size={13} />Sort by ( 1 )</button>
        <label className="ml-auto flex h-10 w-[240px] items-center gap-2 rounded-lg border border-line px-3 text-ink-gray focus-within:border-brand"><Search size={16} /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search by title" aria-label="Search by title" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /></label>
        <button onClick={() => setSide('columns')} className="flex items-center gap-1.5 text-sm font-semibold text-ink-strong"><Columns3 size={14} />Manage columns</button>
      </div>
      <div className="mt-4 overflow-x-auto rounded-t-lg border border-line">
        <table className="w-max min-w-full table-fixed text-sm text-ink-gray">
          <colgroup><col style={{ width: 108 }} /><col style={{ width: 200 }} />{cols.map(([k, , w]) => <col key={k} style={{ width: w }} />)}<col style={{ width: 84 }} /></colgroup>
          <thead><tr className="bg-surface-sunken text-left text-13 [&>th]:h-11 [&>th]:px-4 [&>th]:font-medium"><th className="!px-6">#</th><th>Title</th>{cols.map(([k, l]) => <th key={k}>{l}</th>)}<th /></tr></thead>
          <tbody>{rows.slice((at - 1) * 10, at * 10).map((a, i) => { const c = contactOf(a.contactId); return (
            <tr key={a.id} data-id={a.id} onClick={() => onOpen(a.id)} className="h-[70px] cursor-pointer border-t border-line hover:bg-surface-sunken [&>td]:px-4">
              <td className="!px-6">{(at - 1) * 10 + i + 1}</td><td><span className="flex items-center gap-2"><Calendar size={16} className="shrink-0" /><span className="line-clamp-2">{titled(a, c)}</span></span></td>
              {cols.map(([k]) => <td key={k}>{k === 'contact' ? c && <button onClick={(e) => { e.stopPropagation(); go('/contacts', ['contact', c.id]); }} className="flex w-full items-center gap-1.5 rounded-full bg-[#f9fafb] px-1 py-0.5 text-left hover:text-brand"><i className="grid h-[17px] w-[17px] shrink-0 place-items-center rounded-full text-[10px] font-semibold not-italic text-white" style={{ background: DOTS[(c.firstName.charCodeAt(0) + c.lastName.length) % DOTS.length] }}>{c.firstName[0]}</i><span className="truncate">{fullName(c)}</span></button>
                : k === 'status' ? <StatusPick value={a.status} onPick={(status) => s.updateAppointment(a.id, { status })} />
                : k === 'time' ? `${new Date(a.startTime).toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })}, ${rangeWords(a).split(' \u2013 ')[0].padStart(8, '0')} (EST)`
                : k === 'calendar' ? calendarOf(a.calendarId)?.name : k === 'owner' ? and(s.users.filter((u) => isThere(a, u.id)).map((u) => u.name)) : a.location}</td>)}
              <td className="relative" onClick={(e) => e.stopPropagation()}><button onClick={() => setMenu(menu === a.id ? null : a.id)} aria-label={`More for ${a.title}`} className="mx-auto grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-behind"><EllipsisVertical size={17} /></button>{menu === a.id && <span className="animate-pop absolute right-6 top-14 z-20 w-44 rounded-lg border border-line bg-surface py-1 shadow-pop" onClick={() => setMenu(null)}><button className={row} onClick={() => onOpen(a.id)}>View details</button><button className={row} onClick={() => onEdit(a.id)}>Edit</button><button className={row} onClick={() => s.removeAppointment(a.id)}>Delete</button></span>}</td>
            </tr>); })}</tbody>
        </table>
        {rows.length === 0 && <p className="py-16 text-center text-sm text-ink-gray">Nothing here. Book one with the blue button.</p>}
      </div>
      <p className="flex items-center justify-between rounded-b-lg border border-t-0 border-line px-6 py-3 text-sm font-medium text-ink-strong"><Button size="sm" variant="secondary" disabled={at < 2} onClick={() => setPage(at - 1)}>Previous</Button><span>Page {at} of {pages}</span><Button size="sm" variant="secondary" disabled={at >= pages} onClick={() => setPage(at + 1)}>Next</Button></p>
      <Drawer open={side === 'filters'} onClose={() => setSide(null)} title="Advanced filters" footer={<><button onClick={() => { setCalendar(''); setOwner(''); }} className="mr-auto text-sm font-medium text-brand-link">Clear all</button><Button onClick={() => setSide(null)}>Done</Button></>}><div className="space-y-4"><Field label="Calendar"><SelectField label="Calendar" className="w-full" value={calendar} options={[{ value: '', label: 'All calendars' }, ...s.calendars.map((c) => ({ value: c.id, label: c.name }))]} onChange={setCalendar} /></Field><Field label="Appointment owner"><SelectField label="Appointment owner" className="w-full" value={owner} options={[{ value: '', label: 'Anybody' }, ...s.users.map((u) => ({ value: u.id, label: u.name }))]} onChange={setOwner} /></Field></div></Drawer>
      <Drawer open={side === 'columns'} onClose={() => setSide(null)} title="Manage columns" footer={<Button onClick={() => setSide(null)}>Done</Button>}><div className="rounded border border-line">{COLUMNS.map(([k, l]) => <label key={k} className="flex h-11 cursor-pointer items-center gap-3 border-b border-line px-3 text-sm text-ink-strong last:border-0"><input type="checkbox" className="tick" checked={!hidden.includes(k)} onChange={() => setHidden(hidden.includes(k) ? hidden.filter((x) => x !== k) : [...hidden, k])} />{l}</label>)}</div></Drawer>
    </div>
  );
}

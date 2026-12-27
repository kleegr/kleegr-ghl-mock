import { useState } from 'react';
import { CalendarDays, CalendarX, ChevronDown, Columns3, Eye, Filter, Pencil, Plus, Save, Settings2, Trash2, X } from 'lucide-react';
import type { ID, Visit } from '@/types';
import type { VisitFilter } from '@/store/fieldRules';
import { useGo } from '@/components/shell/useGo';
import { Button, Tabs } from '@/components/ui/primitives';
import { newId } from '@/store/base';
import { useFocus } from '@/utils/useFocus';
import { useTab } from '@/utils/useTab';
import { Confirm, Customer, Head, Items, Page, Pop, type Item } from './bits';
import { List, Two, type Column } from './List';
import { Status } from './Status';
import { act, useField } from './useField';
import { over } from './visit';
import { DropVisit, VisitPanel } from './VisitPanel';
import { homeOf } from './ways';
import { Columns, Filters, howMany, ListName, NewVisit, passes } from './VisitTools';
import { address, between, clock, date, many, span, zone } from './words';

const TABS = [{ id: 'upcoming', label: 'Upcoming' }, { id: 'unassigned', label: 'Unassigned' }, { id: 'completed', label: 'Completed' }, { id: 'cancelled', label: 'Cancelled' }, { id: 'all', label: 'All' }];
const fits: Record<string, (v: Visit) => boolean> = { upcoming: (v) => !over(v), unassigned: (v) => !v.userIds.length && !over(v), completed: (v) => v.status === 'completed' || v.status === 'noshow', cancelled: (v) => v.status === 'cancelled' || v.status === 'invalid', all: () => true };
/** Those of the real one; the others can be switched on. */
const USUAL = ['contact', 'title', 'status', 'time', 'staff', 'job'];
const same = (a: VisitFilter, b: VisitFilter) => JSON.stringify(a) === JSON.stringify(b);

/** All visits as a list, with filters, his own lists and his own columns. The status is changed right in the row. */
export function Visits() {
  const d = useField(), go = useGo(), lists = d.rules.visitLists, [tab, setTab] = useTab('Visits', [...TABS, ...lists.map((l) => ({ id: l.id, label: l.name }))]), mine = lists.find((l) => l.id === tab), base = mine?.tab ?? (fits[tab] ? tab : 'upcoming');
  const [typed, setTyped] = useState<Record<string, VisitFilter>>({}), filter = typed[tab] ?? mine?.filter ?? {}, changed = !!mine && !same(filter, mine.filter), [open, setOpen] = useState<{ id: ID; edit?: boolean } | null>(null), [gone, setGone] = useState<Visit | null>(null), [win, setWin] = useState<'filters' | 'columns' | 'list' | 'rename' | 'drop' | 'new' | null>(null);
  useFocus('visit', (id) => { if (id) setOpen({ id }); });
  const back = base === 'completed' || base === 'cancelled' ? -1 : 1, rows = d.visits.filter((v) => fits[base](v) && passes(d, filter, v)).sort((a, b) => back * (+new Date(a.start) - +new Date(b.start))), rule = act().setFieldRules, setLists = (l: typeof lists) => rule({ visitLists: l });
  const all: (Column<Visit> & { id: string })[] = [
    { id: 'contact', head: 'Contact', cell: (v) => <Customer contact={d.customer(v.jobId)} face /> },
    { id: 'title', head: 'Title', cell: (v) => <span className="block max-w-[220px] truncate text-ink">{v.title}</span> },
    { id: 'status', head: 'Status', className: 'w-[180px]', cell: (v) => <Status visit={v} tour="field.visits.status" /> },
    { id: 'time', head: 'Visit time', className: 'whitespace-nowrap', cell: (v) => <Two a={date(v.start)} b={v.anytime ? 'Any time' : clock(v.start)} /> },
    { id: 'staff', head: 'Staff', cell: (v) => (v.userIds.length ? v.userIds.map((u) => d.user(u)?.name).filter(Boolean).join(', ') : <span className="text-warn">Nobody yet</span>) },
    { id: 'job', head: 'Linked to', cell: (v) => <button type="button" className="text-left hover:underline" onClick={(e) => { e.stopPropagation(); const j = d.job(v.jobId); if (j) go(...homeOf(j)); }}><Two a={<b className="font-semibold">{d.job(v.jobId)?.siteOf ? 'Request' : 'Job'}</b>} b={d.job(v.jobId)?.number} /></button> },
    { id: 'address', head: 'Service address', cell: (v) => <span className="block max-w-[220px] truncate">{address(d.customer(v.jobId)) || 'No address yet'}</span> },
    { id: 'phone', head: 'Phone', className: 'whitespace-nowrap', cell: (v) => d.customer(v.jobId)?.phone ?? '' },
    { id: 'long', head: 'Duration', cell: (v) => span(between(v.start, v.end)) },
    { id: 'checklist', head: 'Checklist', className: 'whitespace-nowrap', cell: (v) => (v.checklist.length ? `${v.checklist.filter((c) => c.done).length} of ${v.checklist.length}` : 'None') },
  ];
  const shown = (d.rules.visitColumns ?? USUAL).filter((id) => all.some((c) => c.id === id)), columns = shown.map((id) => all.find((c) => c.id === id)!);
  const keep = (): Item[] => (mine ? [...(changed ? [{ label: 'Save the filters to this list', icon: Save, tour: 'field.visits.list.update', onPick: () => { setLists(lists.map((l) => (l.id === mine.id ? { ...l, filter } : l))); setTyped((t) => ({ ...t, [tab]: filter })); } }] : []), { label: 'Rename', icon: Pencil, onPick: () => setWin('rename') }, { label: 'Delete the list', icon: Trash2, danger: true, onPick: () => setWin('drop') }] : [{ label: 'Save as a smart list', icon: Save, onPick: () => setWin('list') }, { label: 'Manage columns', icon: Columns3, onPick: () => setWin('columns') }]);
  return (
    <Page>
      <Head title="Visits" sub={zone()}>
        <Button variant="secondary" data-tour="field.visits.calendar" onClick={() => go('/field-services/schedule')}><CalendarDays size={16} />Calendar view</Button>
        <Button data-tour="field.visits.new" onClick={() => setWin('new')}><Plus size={16} />New</Button>
      </Head>
      <div className="mb-3 flex items-end gap-3 border-b border-line">
        <Tabs tabs={[...TABS, ...lists.map((l) => ({ id: l.id, label: l.name }))]} active={mine ? tab : base} onChange={setTab} className="min-w-0 !border-b-0" />
        <button type="button" data-tour="field.visits.list" onClick={() => setWin('list')} className="mb-2 inline-flex h-7 shrink-0 items-center gap-1 border-l border-line pl-3 text-sm font-semibold text-ink-strong hover:text-ink"><Plus size={14} />Smart list</button>
        <span className="mb-1.5 ml-auto shrink-0"><Pop label="Customize list" align="right" button={(toggle) => <button type="button" data-tour="field.visits.customize" onClick={toggle} className="inline-flex h-8 items-center gap-1.5 text-sm font-semibold text-ink-strong hover:text-ink"><Settings2 size={15} />Customize list<ChevronDown size={14} /></button>}>{(close) => <Items close={close} items={keep()} />}</Pop></span>
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2.5">
        <Button variant="secondary" className={howMany(filter) ? '!border-[#84adff] !bg-brand-soft !text-brand-link' : ''} data-tour="field.visits.filters" onClick={() => setWin('filters')}><Filter size={15} />Advanced filters{howMany(filter) ? ` (${howMany(filter)})` : ''}</Button>
        {howMany(filter) > 0 && <button type="button" onClick={() => setTyped((t) => ({ ...t, [tab]: {} }))} className="inline-flex h-9 items-center gap-1 text-sm font-medium text-ink-gray hover:text-ink"><X size={14} />Clear</button>}
        <button type="button" data-tour="field.visits.columns" onClick={() => setWin('columns')} className="ml-auto inline-flex h-9 items-center gap-1.5 text-sm font-semibold text-ink-strong hover:text-ink"><Columns3 size={15} />Manage columns</button>
      </div>
      <List key={tab} tour="field.visits" rows={rows} onOpen={(v) => setOpen({ id: v.id })} empty={howMany(filter) ? { title: 'No visits with these filters', action: <Button variant="secondary" onClick={() => setTyped((t) => ({ ...t, [tab]: {} }))}>Clear the filters</Button> } : { title: 'No visits here', body: 'A visit is one trip to a customer. It comes from a job.', action: <Button onClick={() => go('/field-services/jobs')}>Go to jobs</Button> }} columns={columns}
        menu={(v) => [{ label: 'Open', icon: Eye, onPick: () => setOpen({ id: v.id }) }, { label: 'Show on the schedule', icon: CalendarDays, onPick: () => go('/field-services/schedule', ['visit', v.id]) }, ...(over(v) ? [] : [{ label: 'Change time or staff', icon: Pencil, onPick: () => setOpen({ id: v.id, edit: true }) }, { label: 'Cancel visit', icon: CalendarX, onPick: () => act().setVisitStatus(v.id, 'cancelled') }]), { label: 'Delete', icon: Trash2, danger: true, line: true, onPick: () => setGone(v) }]} />
      {open && <VisitPanel key={open.id} id={open.id} edit={open.edit} onClose={() => setOpen(null)} />}
      {gone && <DropVisit v={gone} onClose={() => setGone(null)} />}
      {win === 'filters' && <Filters value={filter} onChange={(f) => setTyped((t) => ({ ...t, [tab]: f }))} onClose={() => setWin(null)} />}
      {win === 'columns' && <Columns all={all} now={shown} usual={USUAL} onChange={(visitColumns) => rule({ visitColumns })} onClose={() => setWin(null)} />}
      {win === 'list' && <ListName title="New smart list" start="" onClose={() => setWin(null)} onSave={(name) => { const id = newId('vl'); setLists([...lists, { id, name, tab: base, filter }]); setTyped((t) => ({ ...t, [tab]: mine?.filter ?? {} })); setTab(id); }} />}
      {win === 'rename' && mine && <ListName title="Rename the list" start={mine.name} onClose={() => setWin(null)} onSave={(name) => setLists(lists.map((l) => (l.id === mine.id ? { ...l, name } : l)))} />}
      {win === 'drop' && mine && <Confirm title="Delete this list?" yes="Delete" danger onClose={() => setWin(null)} onYes={() => { setTab(mine.tab); setLists(lists.filter((l) => l.id !== mine.id)); }}>{mine.name}. Only the list goes, {many(rows.length, 'visit')} in it {rows.length === 1 ? 'stays' : 'stay'}.</Confirm>}
      {win === 'new' && <NewVisit onClose={() => setWin(null)} onDone={(id) => setOpen({ id })} onJob={() => go('/field-services/jobs')} />}
    </Page>
  );
}

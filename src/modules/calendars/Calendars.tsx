/** Calendars: the bar on top, 70 high, then the day, the week or the month, and what is shown at the right. */
import { REAL } from '@/data/real';
import { useEffect, useMemo, useState, useContext } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight, EllipsisVertical, FileText, Filter, Lightbulb, Plus, Printer, Settings } from 'lucide-react';
import type { ID } from '@/types';
import { useStore, type StoreState } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { useShell } from '@/components/shell/useShell';
import { useFocus } from '@/utils/useFocus';
import { useLit } from '@/people/lit';
import { useTab } from '@/utils/useTab';
import { savePdf, saveTable } from '@/utils/saveFile';
import { cx, fullName } from '@/utils';
import { blocksOf, daysOf, midnight, minuteOf, plus, rangeWords, spanWords, visitBlocks, type Block, type View } from './time';
import { isThere, kindOf } from '@/store/calendars';
import { useGo } from '@/components/shell/useGo';
import { AppointmentList } from './components/AppointmentList';
import { BookWindow } from './components/BookWindow';
import { Details } from './components/Details';
import { Grid, type Column, type Pulled } from './components/Grid';
import { Moved } from './components/Moved';
import { Home } from '@/canvas/home';
import { ManageView, EVERYTHING, VISITS, type Shown } from './components/ManageView';
import { nowIndustry } from '@/store/industry';
import { Month } from './components/Month';
import { MeetingCalendars } from './MeetingCalendars';
import { Connections } from './more/Links';
import { Rentals, rentWords } from './more/Rentals';
import { Services } from './more/Services';
import { MonthPick, Tips } from './components/Bits';
import { veiled } from '@/acts/build/raise';

const PARTS = [{ id: 'calendar', label: 'Calendar View' }, { id: 'settings', label: 'Meeting Calendars' }, { id: 'appointments', label: 'Appointment List' }, { id: 'services', label: 'Services' }, { id: 'rentals', label: 'Rentals' }, { id: 'connections', label: 'Connections' }];
const VIEWS: Record<View, string> = { day: 'Day view', week: 'Week view', month: 'Month view' };

/** What's rented out in these days, in the shape of the calendar. By the day it stands in the morning of each day. */
function rentBlocks(s: Pick<StoreState, 'rented' | 'rentals' | 'users'>, from: number, to: number): Block[] {
  const me = s.users.find((u) => u.isCurrentUser)?.id; return s.rented.filter((x) => x.status !== 'cancelled' && +new Date(x.start) < to && +new Date(x.end) > from).flatMap((x): Block[] => {
    const r = s.rentals.find((q) => q.id === x.rentalId), one = (start: string, end: string, i: number): Block => ({ id: i ? `${x.id}_${i}` : x.id, calendarId: '', contactId: x.contactId, title: rentWords(r, x), startTime: start, endTime: end, status: x.status === 'back' ? 'showed' : 'confirmed', userId: me, visit: true, color: '#0e9384' });
    if (r?.per !== 'day') return [one(x.start, x.end, 0)]; const out: Block[] = []; for (let d = midnight(Math.max(from, +new Date(x.start))), i = 0; +d < Math.min(to, +new Date(x.end)); d = plus(d, 1), i++) if (d.getDay() !== 6) out.push(one(new Date(+d + 9 * 36e5).toISOString(), new Date(+d + 10 * 36e5).toISOString(), i)); return out;
  });
}
export function Calendars() {
  const s = useStore();
  const go = useGo();
  const tiny = useShell((x) => x.tiny);
  const [part, setPart] = useTab('Calendars', PARTS);
  // alone and big on the empty canvas: one day, and at most two people in it
  const cut = !!useContext(Home);
  const [view, setView] = useState<View>(() => (veiled('days') ? 'week' /* it's being built in front of somebody: the whole week fills up */ : cut || tiny || (!REAL && nowIndustry()?.byDay) ? 'day' : 'week'));
  const [anchor, setAnchor] = useState(() => midnight(Date.now()));
  const [kind, setKind] = useState<'Meetings' | 'Services' | 'Rentals'>('Meetings');
  const [shown, setShown] = useState<Shown>(EVERYTHING);
  // it stands open beside the calendar, where there's room for both
  const [panel, setPanel] = useState(() => !cut && !useShell.getState().narrow && !useShell.getState().slim);
  const [menu, setMenu] = useState<'view' | 'kind' | 'more' | 'date' | null>(null);
  const [open, setOpen] = useState<ID | null>(null), [tips, setTips] = useState(false);
  const [pulled, setPulled] = useState<Pulled | null>(null), [book, setBook] = useState<{ day?: Date; minute?: number; minutes?: number; userId?: ID; calendarId?: ID; edit?: ID } | null>(null);
  useEffect(() => { if (!menu) return; const shut = (e: PointerEvent) => { if (!(e.target as Element).closest('[data-pop]')) setMenu(null); }; window.addEventListener('pointerdown', shut); return () => window.removeEventListener('pointerdown', shut); }, [menu]);
  useFocus(['appointment', 'day'], (id, what) => {
    setPart('calendar');
    const a = useStore.getState().appointments.find((x) => x.id === id);
    if (a) { setAnchor(midnight(+new Date(a.startTime))); setOpen(a.id); }
    else if (what === 'day' && id && /^\d{4}-\d\d-\d\d/.test(id)) { setAnchor(midnight(+new Date(`${id.slice(0, 10)}T12:00`))); if (/ month$/.test(id)) setView('month'); else if (view === 'month') setView('week'); }
    else if (id === 'book') setBook({});
  });

  const lit = useLit(), litAt = lit.hours[0] ?? +new Date(s.appointments.find((a) => a.id === lit.visit)?.startTime ?? 0);
  useEffect(() => { if (!litAt) return; setPart('calendar'); setOpen(null); setBook(null); setKind('Meetings'); setShown(EVERYTHING); if (cut || useShell.getState().narrow) setPanel(false); if (view === 'month') setView('week'); setAnchor(midnight(litAt)); }, [litAt]); // eslint-disable-line react-hooks/exhaustive-deps

  const visits = /visit|service|repair|install|job/i;
  const days = useMemo(() => daysOf(view, anchor), [view, anchor]);
  const list = useMemo(() => {
    const from = +days[0], to = +plus(days[days.length - 1], 1);
    if (kind === 'Rentals') return rentBlocks(s, from, to);
    const service = new Set(s.calendars.filter((c) => kindOf(c) === 'service' || visits.test(c.name)).map((c) => c.id)), mine = (a: { userId?: ID; withIds?: ID[] }) => !shown.users || shown.users.some((u) => isThere(a, u));
    const list = s.appointments.filter((a) => +new Date(a.startTime) >= from && +new Date(a.startTime) < to && (shown.type === 'all' || (shown.type === 'blocked') === !!a.blocked) && mine(a) && (!shown.calendars || shown.calendars.includes(a.calendarId)) && (kind === 'Meetings' || service.has(a.calendarId)));
    // who goes out stands on the field schedule; under Services it stands here too, and what customers booked themselves always does
    const road = shown.type === 'blocked' || (shown.calendars && !shown.calendars.includes(VISITS)) ? [] : visitBlocks(s, '#4e5ba6', from, to, kind === 'Meetings').filter(mine);
    return [...blocksOf(list, s.calendars), ...road];
  }, [s.appointments, s.calendars, s.visits, s.jobs, s.rented, s.rentals, days, shown, kind]); // eslint-disable-line react-hooks/exhaustive-deps
  const people = kind === 'Rentals' ? s.users.filter((u) => u.isCurrentUser) : s.users.filter((u) => (shown.users ? shown.users.includes(u.id) : list.some((a) => isThere(a, u.id)) || u.isCurrentUser));
  const busy = (id: ID) => list.filter((a) => isThere(a, id)).length + (list.some((a) => a.id === lit.visit && isThere(a, id)) ? 100 : 0), /* everybody who has something that day stands there, so "five appointments" are five on the glass: four side by side fit a phone */ has = cut ? people.filter((u) => busy(u.id)) : people, most = tiny ? 4 : 6, few = !has.length ? people.slice(0, 2) : cut && has.length > most ? [...has].sort((a, b) => busy(b.id) - busy(a.id)).slice(0, most) : has;
  const columns: Column[] = view === 'day' ? few.map((user) => ({ id: user.id, day: days[0], user, head: user.name })) : days.slice(0, 7).map((d) => ({ id: d.toDateString(), day: d, head: `${d.getDate()} ${d.toLocaleDateString('en-US', { weekday: 'short' })}` }));
  const step = (n: number) => setAnchor(view === 'day' ? plus(anchor, n) : view === 'week' ? plus(anchor, 7 * n) : new Date(anchor.getFullYear(), anchor.getMonth() + n, 1));
  /** A visit opens on the field schedule, where everything about it stands. */
  const show = (id: ID) => (kind === 'Rentals' ? setPart('rentals') : s.visits.some((v) => v.id === id) ? go('/field-services/schedule', ['visit', id]) : setOpen(id));
  const toFile = () => { saveTable('calendar', [['Title', 'Contact', 'Date', 'Time', 'Calendar', 'Status'], ...list.map((a) => { const c = s.contacts.find((x) => x.id === a.contactId); return [a.title, c ? fullName(c) : '', new Date(a.startTime).toLocaleDateString('en-US'), rangeWords(a), s.calendars.find((x) => x.id === a.calendarId)?.name ?? 'Field services', a.status]; })]); s.pushToast({ title: `${list.length} appointments saved`, variant: 'success' }); };

  const toPdf = () => { savePdf('calendar', `${s.account.name}, ${spanWords(view, anchor)}`, list.map((a) => { const c = s.contacts.find((x) => x.id === a.contactId); return `${new Date(a.startTime).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}   ${rangeWords(a)}   ${a.title}${c ? `, ${fullName(c)}` : ''}`; })); s.pushToast({ title: `${list.length} appointments saved`, variant: 'success' }); };

  const box = 'flex h-9 shrink-0 items-center rounded-lg border border-line-strong bg-surface text-sm font-medium text-ink-strong hover:bg-surface-sunken';
  const pop = 'animate-pop absolute top-full z-40 mt-1 rounded-lg border border-line bg-surface py-1 shadow-pop';
  const row = 'flex h-9 w-full items-center gap-2 px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken';
  const press = (m: typeof menu) => () => setMenu(menu === m ? null : m);

  return (
    <div data-tour="calendars.page" className="h-full bg-surface">
      {part === 'settings' ? <MeetingCalendars /> : part === 'services' ? <Services /> : part === 'rentals' ? <Rentals /> : part === 'connections' ? <Connections /> : part === 'appointments' ? <AppointmentList onOpen={setOpen} onNew={() => setBook({})} onEdit={(edit) => setBook({ edit })} /> : (
        <div className="flex h-full min-h-0 flex-col">
          <div className="flex min-h-[70px] shrink-0 flex-wrap items-center gap-2.5 border-b border-line px-4 pb-2.5 pt-6">
            <button onClick={() => setAnchor(midnight(Date.now()))} className={cx(box, 'px-3.5')}>Today</button>
            <span className="flex h-9 w-[240px] items-center rounded-lg border border-line-strong text-sm font-medium text-ink-strong"><button onClick={() => step(-1)} aria-label="Previous period" className="grid h-full w-9 place-items-center rounded-l-lg hover:bg-surface-sunken"><ChevronLeft size={16} /></button><span data-pop className="relative min-w-0 flex-1"><button type="button" onClick={press('date')} aria-label="Pick a date" aria-expanded={menu === 'date'} className="h-full w-full truncate text-center">{spanWords(view, anchor)}</button>{menu === 'date' && <MonthPick value={anchor} onPick={(d) => { setAnchor(midnight(+d)); setMenu(null); }} />}</span><button onClick={() => step(1)} aria-label="Next period" className="grid h-full w-9 place-items-center rounded-r-lg hover:bg-surface-sunken"><ChevronRight size={16} /></button></span>
            <span data-pop data-tour="calendars.viewToggle" className="relative"><button onClick={press('view')} aria-expanded={menu === 'view'} className={cx(box, 'w-[120px] justify-between px-3')}>{VIEWS[view]}<ChevronDown size={16} className="text-ink-gray" /></button>{menu === 'view' && <span className={cx(pop, 'left-0 w-36')}>{(Object.keys(VIEWS) as View[]).map((v) => <button key={v} className={cx(row, v === view && 'bg-[#f2f4f7] text-[#155eef]')} onClick={() => { setView(v); setMenu(null); }}><span className="flex-1">{VIEWS[v]}</span>{v === view && <Check size={15} />}</button>)}</span>}</span>
            <span data-pop className="relative"><button onClick={press('kind')} aria-expanded={menu === 'kind'} className="flex h-9 w-[120px] items-center justify-between rounded-lg border border-[#84adff] bg-[#f5f8ff] px-3 text-sm font-medium text-[#155eef]">{kind}<ChevronDown size={16} /></button>{menu === 'kind' && <span className={cx(pop, 'left-0 w-36')}>{(['Meetings', 'Services', 'Rentals'] as const).map((k) => <button key={k} className={cx(row, k === kind && 'bg-[#f2f4f7] text-[#155eef]')} onClick={() => { setKind(k); setMenu(null); }}><span className="flex-1">{k}</span>{k === kind && <Check size={15} />}</button>)}</span>}</span>
            <div className="ml-auto flex items-center gap-3">
              <button onClick={() => setPanel(!panel)} aria-pressed={panel} className={cx(box, 'gap-2 border-[#84adff] px-3 font-semibold !text-[#155eef]')}><Filter size={15} />Manage view</button>
              <span data-pop className="relative"><button onClick={press('more')} aria-label="More options" className={cx(box, 'w-9 justify-center')}><EllipsisVertical size={17} /></button>{menu === 'more' && <span className={cx(pop, 'right-0 w-52')} onClick={() => setMenu(null)}><button className={row} onClick={() => setPart('settings')}><Settings size={15} />Calendar view settings</button><button className={row} onClick={() => setTips(true)}><Lightbulb size={15} />Scheduling tips</button><span className="my-1 block h-px bg-line" /><button className={row} onClick={toPdf}><Printer size={15} />Export to PDF</button><button className={row} onClick={toFile}><FileText size={15} />Export to CSV</button></span>}</span>
              <Button data-tour="calendars.bookButton" className="!h-9 !rounded-lg" onClick={() => setBook({})}><Plus size={17} />New</Button>
            </div>
          </div>
          <div className="relative flex min-h-0 flex-1">
            <div className="min-w-0 flex-1">
              {view === 'month' ? <Month anchor={anchor} list={list} onOpen={show} onDay={(d) => { setAnchor(d); setView('day'); }} onNew={(day) => setBook({ day })} onPulled={setPulled} /> : <Grid key={view} columns={columns} list={list} onOpen={show} onNew={(day, minute, userId, minutes) => setBook({ day, minute, userId, minutes })} onPulled={setPulled} wide={view === 'week'} />}
            </div>
            {pulled && <Moved key={`${pulled.id}${pulled.was.startTime}`} {...pulled} onClose={() => setPulled(null)} />}
            {panel && <div className="absolute inset-y-0 right-0 z-30 w-[320px] max-w-full shrink-0 lg:static"><ManageView value={shown} onChange={setShown} onClose={() => setPanel(false)} /></div>}
          </div>
        </div>
      )}
      {tips && <Tips onClose={() => setTips(false)} />}
      {open && <Details id={open} onClose={() => setOpen(null)} onOpen={setOpen} onEdit={() => { setBook({ edit: open }); setOpen(null); }} onAdd={(a) => { setBook({ day: midnight(+new Date(a.startTime)), minute: minuteOf(a.startTime), calendarId: a.calendarId }); setOpen(null); }} />}
      {book && <BookWindow start={book.day && { day: book.day, minute: book.minute, minutes: book.minutes, userId: book.userId, calendarId: book.calendarId }} edit={s.appointments.find((a) => a.id === book.edit)} onClose={() => setBook(null)} />}
    </div>
  );
}

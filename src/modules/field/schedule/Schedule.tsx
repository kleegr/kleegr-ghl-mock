import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DndContext, DragOverlay, pointerWithin, type Modifier } from '@dnd-kit/core';
import { Ban, CalendarX2, ChevronLeft, ChevronRight, Inbox, Map as MapIcon, MoreVertical, Plus, Route as RouteIcon, Smartphone, UserCheck, UserX, Wrench, X } from 'lucide-react';
import type { ID, User, Visit } from '@/types';
import { addDays, dayKey, MIN, startOfDay, workday } from '@/data/hours';
import { dayRoute, findTimes, servicesOf } from '@/store/fieldMath';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Button, EmptyState } from '@/components/ui/primitives';
import { useFocus } from '@/utils/useFocus';
import { cx } from '@/utils';
import { BlockTime } from '../BlockTime';
import { Choose, Face, Items, Pop, scale, Tick, type Item } from '../bits';
import { FindTime } from '../FindTime';
import { FieldMap } from '../map/FieldMap';
import { NewJob, NewRequest } from '../NewJob';
import { backAgain, SickDialog } from '../SickDialog';
import { act, useField, useNow } from '../useField';
import { cannot, inTheWay } from '../visit';
import { VisitCard } from '../VisitCard';
import { VisitPanel } from '../VisitPanel';
import { WorkerPhone } from '../WorkerPhone';
import { between, clock, first, hours, longDay, many, nameOf, shortDay, VISIT_GROUPS } from '../words';
import { DayBoard } from './DayBoard';
import { useDrag, type Target, type What } from './drag';
import { JobFace, JobsToSchedule, waiting } from './JobsToSchedule';
import { shown, type Filters } from './lanes';
import { RouteView } from './RouteView';
import { WeekBoard } from './WeekBoard';

type Asked = 'job' | 'request' | 'block' | null;
interface News { words: string; warn?: boolean; visitId?: ID; back?: () => void; later?: number; told?: boolean }
const square = 'grid h-9 w-11 place-items-center rounded border shadow-xs';
const straight: Modifier = ({ transform }) => { const k = scale(); return { ...transform, x: transform.x / k, y: transform.y / k }; };
/** The day a route or a phone is asked for: "u_3|2026-12-29". */
const readDay = (id?: string): [ID, number] => { const [u, k] = (id ?? '').split('|'); return [u, k ? startOfDay(+new Date(`${k}T12:00`)) : workday(0)]; };

export function Schedule() {
  const d = useField(), now = useNow(), go = useGo(), root = useRef<HTMLDivElement>(null), [params] = useSearchParams(), part = params.get('tab');
  const [day, setDay] = useState(() => workday(0, Date.now(), d.account.hours)), [view, setView] = useState<'day' | 'week'>('day'), [filters, setFilters] = useState<Filters>({ status: 'all', area: 'all', hidden: [] }), [roads, setRoads] = useState(true);
  const [map, setMap] = useState(true), [side, setSide] = useState<'jobs' | 'phone' | null>(part === 'jobs' ? 'jobs' : null), [phone, setPhone] = useState<ID>(''), [route, setRoute] = useState<{ user: ID; ready?: boolean } | null>(null);
  const [picked, setPicked] = useState<ID>(), [panel, setPanel] = useState<{ id: ID; edit?: boolean } | null>(null), [asked, setAsked] = useState<Asked>(null), [find, setFind] = useState<ID | null>(null), [sick, setSick] = useState<ID | null>(null), [news, setNews] = useState<News | null>(null);
  usePagePath('Schedule');
  useEffect(() => { if (part === 'jobs') setSide('jobs'); }, [part]);

  const show = (t: number | string) => setDay(startOfDay(+new Date(t)));
  useFocus(['visit', 'job', 'day', 'route', 'worker'], (id, kind) => {
    const v = kind === 'visit' ? act().visits.find((x) => x.id === id) : kind === 'job' ? act().visits.filter((x) => x.jobId === id).sort((a, b) => +new Date(b.start) - +new Date(a.start))[0] : undefined;
    setPanel(null); setAsked(null); setSick(null);
    if (kind === 'route') { const [u, t] = readDay(id); setDay(t); setRoute({ user: u, ready: true }); return; } setRoute(null);
    if (kind === 'worker') { const [u, t] = readDay(id); setDay(t); setView('day'); setPhone(u); setSide('phone'); setPicked(undefined); act().setFieldRules({ phoneSeen: true }); return; }
    if (v) { show(v.start); setFilters({ status: 'all', area: 'all', hidden: [] }); setPicked(v.id); return; } if (kind === 'job') { setSide('jobs'); return; } if (kind === 'day' && id) { show(`${id}T12:00`); setView('day'); setPicked(undefined); }
  });
  useEffect(() => { if (!news) return; const t = window.setTimeout(() => setNews(null), 14_000); return () => window.clearTimeout(t); }, [news]);

  const crew = d.crew.filter((u) => !filters.hidden.includes(u.id)), week = useMemo(() => { const s = addDays(day, -new Date(day).getDay()); return Array.from({ length: 7 }, (_, i) => addDays(s, i)); }, [day]), wait = waiting(d);
  const step = (n: number) => { setPicked(undefined); if (view === 'week') { setDay(addDays(day, n * 7)); return; } let t = addDays(day, n); for (let i = 0; i < 7 && !d.account.hours[new Date(t).getDay()] && !d.visits.some((v) => dayKey(v.start) === dayKey(t)); i++) t = addDays(t, n); setDay(t); };

  /** The next hour that fits on the same day for the same person, when two stand on top of each other. */
  const instead = (v: { id?: ID; jobId: ID }, userId: ID, t: Target, minutes: number) => findTimes(act(), { minutes, contactId: d.customer(v.jobId)?.id, serviceIds: servicesOf(d.job(v.jobId)), userIds: [userId], from: t.day, days: 1, except: v.id }).sort((a, b) => Math.abs(a.start - t.start) - Math.abs(b.start - t.start))[0]?.start;
  const drop = (what: What, to: Target) => {
    const v = what.kind === 'visit' ? d.visit(what.id) : undefined, jobId = v?.jobId ?? what.id, no = cannot(d, { start: to.start, minutes: what.minutes, userId: to.userId });
    if (v && +new Date(v.start) === to.start && (v.userIds[0] ?? null) === to.userId) return; if (no) { setNews({ words: no, warn: true }); return; }
    const way = inTheWay(d, to.userId ?? undefined, to.start, to.start + what.minutes * MIN, v?.id), later = way && to.userId ? instead({ id: v?.id, jobId }, to.userId, to, what.minutes) : undefined, who = nameOf(d.customer(jobId)); let id = v?.id, back: () => void;
    if (v) { const was: Partial<Visit> = { start: v.start, end: v.end, userIds: v.userIds, status: v.status }; act().moveVisit(v.id, { start: to.start, userId: to.userId }); back = () => act().updateVisit(v.id, was); }
    else { id = act().addVisit({ jobId, start: to.start, minutes: what.minutes, userIds: to.userId ? [to.userId] : [] }).id; back = () => act().removeVisit(id!); }
    setPicked(undefined); setNews({ words: `${way ? `${way} ` : ''}${who} is ${v ? 'now' : 'in'} ${shortDay(to.start)}, ${clock(to.start)}${to.userId ? ` with ${first(d.user(to.userId))}` : ', with nobody yet'}.`, warn: !!way, visitId: id, back, later });
  };
  const drag = useDrag(d, drop);

  const staffMenu = (u: User, button: (toggle: () => void) => React.ReactNode) => {
    const off = u.daysOff?.includes(dayKey(day)), items: Item[] = [
      { label: 'Best route', about: 'Same visits, shortest drive', icon: RouteIcon, tour: 'field.staff.route', onPick: () => setRoute({ user: u.id }) },
      { label: `${first(u)}'s phone`, about: 'What stands on it that day', icon: Smartphone, tour: 'field.staff.phone', onPick: () => { setPhone(u.id); setSide('phone'); act().setFieldRules({ phoneSeen: true }); } },
      off ? { label: 'Coming after all', about: 'Opens the day again', icon: UserCheck, onPick: () => backAgain(u.id, day) } : { label: "Isn't coming", about: 'Gives the visits to who is free', icon: UserX, tour: 'field.staff.sick', onPick: () => setSick(u.id) },
    ];
    return <Pop label={u.name} width={250} button={(toggle) => button(toggle)}>{(close) => <Items items={items} close={close} />}</Pop>;
  };

  if (route) return <RouteView key={route.ready ? `${route.user}${dayKey(day)}` : 'route'} userId={route.user} day={day} ready={route.ready} onChange={(user, t) => { setRoute({ user, ready: route.ready }); setDay(t); }} onBack={(words) => { setRoute(null); setView('day'); if (words) setNews({ words }); }} />;

  // what stands on the map
  const onMap = view === 'day' ? crew.map((u) => ({ u, stops: dayRoute(d, u, day, shown(d, day, u.id, filters)).stops })).filter((x) => x.stops.length) : crew.map((u) => ({ u, stops: week.flatMap((t) => dayRoute(d, u, t, shown(d, t, u.id, filters)).stops) })).filter((x) => x.stops.length);
  const pins = onMap.flatMap(({ u, stops }) => stops.filter((s) => s.contact?.spot).map((s) => ({ id: s.visit.id, spot: s.contact!.spot!, color: u.avatarColor, label: view === 'day' ? String(stops.indexOf(s) + 1) : undefined, name: `${nameOf(s.contact)}, ${shortDay(s.start)}, ${clock(s.start)}, ${u.name}`, on: picked === s.visit.id, done: s.visit.status === 'completed' || s.visit.status === 'noshow' })));
  const ways = view === 'day' ? onMap.filter(({ u }) => u.home).map(({ u, stops }) => ({ id: u.id, color: u.avatarColor, spots: [u.home!, ...stops.flatMap((s) => (s.contact?.spot ? [s.contact.spot] : [])), u.home!] })) : [], homes = view === 'day' ? onMap.filter(({ u }) => u.home).map(({ u }) => ({ spot: u.home!, color: u.avatarColor, name: `${u.name} starts here` })) : [];
  const total = onMap.reduce((t, x) => t + x.stops.length, 0), unplaced = total - pins.length, dragJob = drag.what?.kind === 'job' ? d.job(drag.what.id) : undefined, dragVisit = drag.what?.kind === 'visit' ? d.visit(drag.what.id) : undefined;
  const lower = map || side;

  return (
    <div ref={root} className="relative flex h-full min-h-[560px] flex-col gap-3 bg-[#eceff3] p-3 lg:p-4" data-tour="field.schedule" onMouseDown={(e) => { if (picked && !(e.target as HTMLElement).closest('[data-card],[data-id],[data-pin],[role=menu]')) setPicked(undefined); }}>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <Button variant="secondary" className="!rounded !font-medium" data-tour="field.today" onClick={() => { setPicked(undefined); setDay(workday(0, Date.now(), d.account.hours)); }}>Today</Button>
        <span className="flex h-9 items-center rounded border border-line-strong bg-surface shadow-xs"><button type="button" aria-label="Before" data-tour="field.before" onClick={() => step(-1)} className="grid h-full w-9 place-items-center text-ink-strong hover:bg-surface-sunken"><ChevronLeft size={16} /></button><b className="min-w-[136px] text-center text-sm font-medium text-ink">{view === 'day' ? longDay(day) : `${shortDay(week[0]).split(', ')[1]} – ${shortDay(week[6]).split(', ')[1].replace(new Date(week[0]).getMonth() === new Date(week[6]).getMonth() ? /^\w+ / : /^$/, '')}, ${new Date(week[6]).getFullYear()}`}</b><button type="button" aria-label="After" data-tour="field.after" onClick={() => step(1)} className="grid h-full w-9 place-items-center text-ink-strong hover:bg-surface-sunken"><ChevronRight size={16} /></button></span>
        <Choose label="View" tour="field.view" value={view} onChange={(v) => { setView(v); setPicked(undefined); }} options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }]} width={140} />
        <Choose label="Visits" tour="field.filter.status" value={filters.status} onChange={(status) => setFilters((f) => ({ ...f, status }))} options={[{ value: 'all', label: 'All visits' }, ...VISIT_GROUPS.flatMap((g) => g.of).map((s) => ({ value: s as string, label: d.rules.words[s] }))]} />
        {d.areas.length > 0 && <Choose label="Service areas" tour="field.filter.area" value={filters.area} onChange={(area) => setFilters((f) => ({ ...f, area }))} options={[{ value: 'all', label: 'All service areas' }, ...d.areas.map((a) => ({ value: a.id, label: a.name }))]} />}
        <Pop label="Staff" width={240} button={(toggle) => <button type="button" onClick={toggle} data-tour="field.filter.staff" className="inline-flex h-9 items-center gap-2 rounded border border-[#84adff] bg-brand-soft px-3 text-sm font-medium text-brand-link shadow-xs">Staff<span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#d1e0ff] px-1 text-xs">{crew.length}</span></button>}>
          {() => <div className="p-2">{d.crew.map((u) => <Tick key={u.id} className="min-h-[36px]" on={!filters.hidden.includes(u.id)} onChange={(on) => setFilters((f) => ({ ...f, hidden: on ? f.hidden.filter((x) => x !== u.id) : [...f.hidden, u.id] }))}><span className="flex items-center gap-2"><Face user={u} />{u.name}</span></Tick>)}{!d.crew.length && <p className="p-1 text-sm text-ink-gray">Nobody yet.</p>}</div>}
        </Pop>
        <span className="ml-auto flex items-center gap-2">
          <button type="button" aria-label="Route optimization" title="Route optimization" data-tour="field.route.open" disabled={!crew.length} onClick={() => setRoute({ user: crew.find((u) => shown(d, day, u.id, filters).length > 1)?.id ?? crew[0].id })} className={cx(square, 'border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken disabled:opacity-40')}><RouteIcon size={17} /></button>
          <button type="button" aria-label="Map" title="Map" aria-pressed={map} data-tour="field.map.toggle" onClick={() => { const w = document.body.offsetWidth, covered = map && !!side && w >= 1280 && w < 1536; if (covered) setSide(null); else setMap(!map); }} className={cx(square, map ? 'border-[#84adff] bg-brand-soft text-brand' : 'border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken')}><MapIcon size={17} /></button>
          <button type="button" aria-label="Unscheduled jobs" title="Unscheduled jobs" aria-pressed={side === 'jobs'} data-tour="field.waiting.open" onClick={() => setSide((s) => (s === 'jobs' ? null : 'jobs'))} className={cx('flex h-9 items-center gap-1.5 rounded border px-2.5 shadow-xs', side === 'jobs' ? 'border-[#84adff] bg-brand-soft text-brand' : 'border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken')}><CalendarX2 size={17} /><span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-soft px-1 text-xs font-medium text-brand-link">{wait.length}</span></button>
          <Pop label="More" align="right" width={270} button={(toggle) => <button type="button" aria-label="More" data-tour="field.more" onClick={toggle} className={cx(square, 'border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken')}><MoreVertical size={17} /></button>}>
            {(close) => <><Items close={close} items={[{ label: "A worker's phone", about: 'What the staff see on the road', icon: Smartphone, tour: 'field.more.phone', onPick: () => { setPhone((p) => p || crew[0]?.id || ''); setSide('phone'); act().setFieldRules({ phoneSeen: true }); } }, { label: 'Block off time', about: "Close a stretch of somebody's day", icon: Ban, onPick: () => setAsked('block') }]} /><div className="mt-1 border-t border-line px-2.5 py-2"><Tick on={roads} onChange={setRoads}>Show drive time</Tick></div></>}
          </Pop>
          <Pop label="New" align="right" width={280} button={(toggle) => <Button className="!rounded" data-tour="field.new" onClick={toggle}><Plus size={16} />New</Button>}>
            {(close) => <Items close={close} items={[{ label: 'Create request', about: 'Capture what the customer needs', icon: Inbox, tour: 'field.new.request', onPick: () => setAsked('request') }, { label: 'Create job', about: 'Define the work, services, and pricing', icon: Wrench, tour: 'field.new.job', onPick: () => setAsked('job') }, { label: 'Block off time', about: "Block time on a staff member's schedule", icon: Ban, tour: 'field.new.block', onPick: () => setAsked('block') }]} />}
          </Pop>
        </span>
      </div>

      <DndContext sensors={drag.sensors} collisionDetection={pointerWithin} onDragStart={drag.onDragStart} onDragMove={drag.onDragMove} onDragEnd={drag.onDragEnd} onDragCancel={drag.onDragCancel}>
        <div className="flex min-h-0 flex-1 flex-col gap-3 xl:flex-row">
          <div className={cx('flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[10px] border border-[#d5d9e0] bg-surface xl:max-h-none xl:flex-1', !lower ? 'flex-1' : view === 'day' ? 'max-h-[54%] shrink-0 xl:shrink' : 'flex-[1.2]')}>
            {!d.crew.length ? <EmptyState icon={<UserCheck />} title="No staff on the schedule yet" body="Whoever goes out to customers gets a row here." action={<Button onClick={() => go('/field-services/services?tab=staff')}>Add staff</Button>} />
              : view === 'day' ? <DayBoard d={d} day={day} now={now} crew={crew} filters={filters} roads={roads} picked={picked} what={drag.what} target={drag.target} onPick={setPicked} staffMenu={staffMenu} />
              : <WeekBoard d={d} days={week} now={now} crew={crew} filters={filters} picked={picked} what={drag.what} target={drag.target} onPick={setPicked} onDay={(t) => { setDay(t); setView('day'); }} />}
          </div>
          {lower && (
            <div className={cx('flex min-h-0 flex-1 gap-3', side && map ? 'xl:w-[372px] xl:flex-none 2xl:w-[56%]' : side ? 'xl:w-[372px] xl:flex-none' : 'xl:w-[42%] xl:flex-none')}>
              {map && <section className={cx('flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[10px] border border-[#d5d9e0] bg-surface', side && 'hidden sm:flex xl:hidden 2xl:flex')}>
                <header className="flex h-[46px] shrink-0 items-center gap-3 border-b border-line px-4 text-sm text-ink-muted"><span className="min-w-0 flex-1 truncate"><b className="font-semibold text-ink">{crew.length} staff</b> · {many(total, 'visit')}{unplaced > 0 && <span className="text-warn"> · {unplaced} without an address</span>}</span><Button size="sm" variant="secondary" disabled={!crew.length} data-tour="field.routeDetails" onClick={() => setRoute({ user: d.visit(picked)?.userIds[0] ?? onMap[0]?.u.id ?? crew[0].id })}><RouteIcon size={14} />Route details</Button><button type="button" aria-label="Close the map" onClick={() => setMap(false)} className="grid h-8 w-8 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><X size={16} /></button></header>
                <FieldMap className="flex-1" tour="field.map" pins={pins} ways={ways} homes={homes} onPin={setPicked} />
              </section>}
              {side === 'jobs' && <div className="min-h-0 w-full sm:w-[360px] sm:shrink-0"><JobsToSchedule onClose={() => setSide(null)} onFind={setFind} /></div>}
              {side === 'phone' && <section className="flex min-h-0 w-full flex-col rounded-[10px] border border-line bg-surface p-3 sm:w-[372px] sm:shrink-0"><div className="mb-2 flex items-center justify-between"><h2 className="text-base font-semibold text-ink">On the road</h2><button type="button" aria-label="Close the phone" onClick={() => setSide(null)} className="grid h-8 w-8 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><X size={16} /></button></div><WorkerPhone key={dayKey(day)} userId={phone || crew[0]?.id || ''} day={day} onWorker={setPhone} /></section>}
            </div>
          )}
        </div>
        <DragOverlay dropAnimation={null} modifiers={[straight]} zIndex={60}>
          {dragVisit ? <div className="w-max max-w-[220px] rounded px-2 py-1 text-xs leading-4 text-white shadow-pop" style={{ background: d.user(dragVisit.userIds[0])?.avatarColor ?? '#667085' }}><b className="block truncate font-semibold">{nameOf(d.customer(dragVisit.jobId))}</b>{drag.target ? hours(drag.target.start, drag.target.start + between(dragVisit.start, dragVisit.end) * MIN) : hours(dragVisit.start, dragVisit.end)}</div>
            : dragJob ? <div className="w-[260px] rounded-lg border border-brand-line bg-surface p-3 shadow-pop"><JobFace j={dragJob} d={d} />{drag.target && <p className="mt-1.5 text-13 font-semibold text-brand-link">{clock(drag.target.start)}{drag.target.userId ? `, ${first(d.user(drag.target.userId))}` : ''}</p>}</div> : null}
        </DragOverlay>
      </DndContext>

      {picked && d.visit(picked) && !panel && <Beside root={root} id={picked} dep={`${view}${day}${d.visit(picked)?.start}${d.visit(picked)?.userIds}${lower}`}><VisitCard id={picked} onClose={() => setPicked(undefined)} onOpen={(edit) => setPanel({ id: picked, edit })} /></Beside>}
      {news && <Bar news={news} onClose={() => setNews(null)} onLater={() => { const v = d.visit(news.visitId); if (v && news.later) { act().moveVisit(v.id, { start: news.later }); setNews({ ...news, words: `${nameOf(d.customer(v.jobId))} is now ${shortDay(news.later)}, ${clock(news.later)} with ${first(d.user(v.userIds[0]))}.`, warn: false, later: undefined }); } }} onTell={() => { if (news.visitId && act().tellVisit(news.visitId)) setNews({ ...news, words: `${nameOf(d.customer(d.visit(news.visitId)?.jobId))} got a text with the time.`, told: true, back: undefined, later: undefined, warn: false }); }} canTell={!news.told && !news.warn && !!news.visitId && !d.customer(d.visit(news.visitId)?.jobId)?.dnd} />}

      {panel && <VisitPanel id={panel.id} edit={panel.edit} onClose={() => { setPanel(null); setPicked(undefined); }} />}
      {asked === 'job' && <NewJob onClose={() => setAsked(null)} onMade={(id, plan) => { if (plan) setFind(id); else { setSide('jobs'); setNews({ words: `${d.job(id)?.number ?? 'The job'} waits for a day.` }); } }} />}
      {asked === 'request' && <NewRequest onClose={() => setAsked(null)} onMade={(id) => go('/field-services/requests', ['request', id])} />}
      {asked === 'block' && <BlockTime day={day} onClose={() => setAsked(null)} onDone={(words) => setNews({ words })} />}
      {find && <FindTime jobId={find} onClose={() => setFind(null)} onBooked={(id) => { const v = act().visits.find((x) => x.id === id); if (v) { show(v.start); setPicked(id); } }} />}
      {sick && <SickDialog userId={sick} day={day} onClose={() => setSick(null)} onDone={(words) => { setPicked(undefined); setNews({ words }); }} />}
    </div>
  );
}

/** Puts the card next to its visit on the board, inside the page. */
function Beside({ root, id, dep, children }: { root: React.RefObject<HTMLElement>; id: ID; dep: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null), [at, setAt] = useState<React.CSSProperties>({ visibility: 'hidden' });
  useLayoutEffect(() => {
    const place = () => {
      const r = root.current, me = box.current; if (!r || !me) return; const el = r.querySelector(`[data-block="${id}"]`) ?? r.querySelector(`[data-id="${id}"]`), k = scale(), o = r.getBoundingClientRect(), W = r.offsetWidth, H = r.offsetHeight, w = me.offsetWidth, h = me.offsetHeight;
      if (!el) { setAt({ left: (W - w) / 2, top: 64 }); return; } el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const b = el.getBoundingClientRect(), x = (b.left - o.left) / k, y = (b.top - o.top) / k, bw = b.width / k, bh = b.height / k;
      const left = x + bw + 10 + w < W ? x + bw + 10 : x - w - 10 > 8 ? x - w - 10 : Math.max(8, Math.min(W - w - 8, x)), beside = left >= x + bw || left + w <= x; setAt({ left, top: beside ? Math.max(8, Math.min(H - h - 8, y)) : y + bh + 8 + h < H ? y + bh + 8 : Math.max(8, y - h - 8) });
    };
    place(); const t = window.setTimeout(place, 520); return () => window.clearTimeout(t); // again once it has slid to its place
  }, [id, dep, root]);
  return <div ref={box} className="absolute z-40 transition-[left,top] duration-200" style={at}>{children}</div>;
}

/** What just changed, with the way back. */
function Bar({ news, onClose, onLater, onTell, canTell }: { news: News; onClose: () => void; onLater: () => void; onTell: () => void; canTell: boolean }) {
  return (
    <div role="status" data-card data-tour="field.news" className="animate-in absolute bottom-5 left-1/2 z-40 flex w-max max-w-[94%] -translate-x-1/2 flex-wrap items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 shadow-pop">
      <span className={cx('text-sm font-medium', news.warn ? 'text-warn' : 'text-ink')}>{news.words}</span>
      {news.later && <Button size="sm" data-tour="field.news.later" onClick={onLater}>Move to {clock(news.later)}</Button>}
      {canTell && <Button size="sm" variant="secondary" data-tour="field.news.tell" onClick={onTell}>Text the customer</Button>}
      {news.back && <Button size="sm" variant="ghost" data-tour="field.news.undo" onClick={() => { news.back!(); onClose(); }}>Undo</Button>}
      <button type="button" aria-label="Close" onClick={onClose} className="grid h-7 w-7 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><X size={15} /></button>
    </div>
  );
}

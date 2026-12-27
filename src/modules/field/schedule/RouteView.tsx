import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CircleHelp, Home as HomeIcon, Lock, LockOpen, Truck } from 'lucide-react';
import type { ID, User } from '@/types';
import { dayKey } from '@/data/hours';
import { TOWNS } from '@/data/people';
import { dayRoute, miles, type Plan } from '@/store/fieldMath';
import { Button, EmptyState } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { cx } from '@/utils';
import { box, Field, Tick } from '../bits';
import { FieldMap } from '../map/FieldMap';
import { act, useField, type FieldData } from '../useField';
import { address, between, clock, first, hours, many, nameOf, span } from '../words';

const nearTown = (s?: { x: number; y: number }) => (s ? [...TOWNS].sort((a, b) => Math.hypot(a[2] - s.x, a[3] - s.y) - Math.hypot(b[2] - s.x, b[3] - s.y))[0][0] : 'Not set');

/** What the button "How it works" says. */
const HOW: [string, string][] = [['One person, one day', 'Pick who and which day. It starts and ends where that person does.'], ['Every visit is locked at first', 'Unlock the ones that may move. Started visits and visits of two people stay where they are.'], ['Optimize route', 'It puts them in the order with the shortest drive, inside your working hours. What does not fit says “Needs review”.'], ['You decide', 'You see the old and the new times. Nothing changes until you press Apply.']];

type Route = ReturnType<typeof dayRoute>;
/** The day as it stands, or as it would stand with this plan: only when that's less on the road. */
export function planned(d: FieldData, u: User, day: number, route: Route, plan: Plan | null) {
  const better = !!plan && plan.moves.length > 0 && plan.after.drive < plan.before.drive, moved = new Map(plan?.moves.map((m) => [m.visitId, m])), next = better ? dayRoute({ ...d, visits: d.visits.map((v) => { const m = moved.get(v.id); return m ? { ...v, start: new Date(m.start).toISOString(), end: new Date(m.end).toISOString() } : v; }) }, u, day) : route;
  return { better, moved, next, texts: better ? next.stops.filter((s) => moved.has(s.visit.id) && s.contact && !s.contact.dnd) : [], spots: (l: Route['stops']) => [u.home, ...l.map((s) => s.contact?.spot), u.ends ?? u.home].filter((s): s is { x: number; y: number } => !!s) };
}
type Sums = Plan['before'];
/** On the road, miles and home by: as it is, or what was before struck out with the new one beside it. */
export const Gain = ({ was, now }: { was: Sums; now?: Sums }) => <div className="grid grid-cols-3 gap-3" data-gain>{([['On the road', span(was.drive), now && span(now.drive)], ['Miles', miles(was.km), now && miles(now.km)], ['Home by', clock(was.home), now && clock(now.home)]] as const).map(([l, a, b]) => <div key={l}><span className="block text-xs text-ink-gray">{l}</span>{b === undefined ? <b className="block text-lg font-semibold text-ink">{a}</b> : <><s className="mr-1.5 text-13 text-ink-subtle">{a}</s><b className="block text-lg font-semibold text-good">{b}</b></>}</div>)}</div>;

/** One worker, one day: the same visits in the order with the shortest drive. Nothing changes before Apply. */
export function RouteView({ userId, day, ready, note, onBack, onChange }: { userId: ID; day: number; /** why it's another day than the one he had open */ note?: string; /** opened with a plan already (asked for out loud) */ ready?: boolean; onBack: (words?: string) => void; onChange: (userId: ID, day: number) => void }) {
  const d = useField(), u = d.user(userId) ?? d.crew[0], route = useMemo(() => (u ? dayRoute(d, u, day) : null), [d, u, day]), may = route?.stops.filter((s) => s.visit.status === 'pending' && s.visit.userIds.length === 1).map((s) => s.visit.id) ?? [];
  const [free, setFree] = useState<ID[]>(ready ? may : []), [plan, setPlan] = useState<Plan | null>(() => (ready && u ? act().planRoute(u.id, day, may) ?? null : null)), [asks, setAsks] = useState(false), [tell, setTell] = useState(true);
  const key = `${u?.id}${dayKey(day)}`, [was, setWas] = useState(key); useEffect(() => { if (was !== key) { setWas(key); setFree(ready ? may : []); setPlan(ready && u ? act().planRoute(u.id, day, may) ?? null : null); setAsks(false); } }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const [how, setHow] = useState(false), /** the visit he pressed on the map */ [seen, setSeen] = useState<ID>('');
  if (!u || !route) return <EmptyState title="Nobody stands on the field schedule yet" action={<Button onClick={() => onBack()}>Back</Button>} />;

  const run = (l: ID[]) => { setFree(l); setAsks(false); setPlan(act().planRoute(u.id, day, l) ?? null); }, { better, moved, next, texts, spots } = planned(d, u, day, route, plan);
  const apply = () => { act().applyRoute(plan!, { tell }); onBack(`${first(u)}'s new route is in: ${span(plan!.before.drive - plan!.after.drive)} less on the road.${tell && texts.length ? ` ${many(texts.length, 'customer')} got a text.` : ''}`); };
  const lock = (id: ID) => { setPlan(null); setFree((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])); };

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface" data-tour="field.route">
      <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-line px-4 py-3 md:px-5">
        <button type="button" onClick={() => onBack()} data-tour="field.route.back" className="flex items-center gap-1.5 border-r border-line pr-4 text-sm font-medium text-ink-muted hover:text-ink"><ArrowLeft size={16} />Back</button><h1 className="text-base font-semibold text-ink">Route optimization</h1><button type="button" data-tour="field.route.how" onClick={() => setHow(true)} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-link hover:underline"><CircleHelp size={15} />How it works</button>
        <span className="ml-auto flex gap-2">{better ? <><Button variant="secondary" onClick={() => setPlan(null)} data-tour="field.route.undo">Back to current route</Button><Button onClick={apply} data-tour="field.route.apply">Apply optimized route</Button></> : <Button disabled={may.length < 2 || !!plan} data-tour="field.route.optimize" onClick={() => (free.length ? run(free) : setAsks(true))}>Optimize route</Button>}</span>
      </div>
      {note && <p data-tour="field.route.note" className="shrink-0 border-b border-line bg-[#f5f8ff] px-4 py-2.5 text-sm text-ink md:px-5">{note}</p>}
      {how && <Modal open onClose={() => setHow(false)} title="How it works" footer={<Button onClick={() => setHow(false)}>Got it</Button>}><ol className="space-y-3.5" data-tour="field.route.steps">{HOW.map(([a, b], i) => <li key={a} className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-soft text-13 font-semibold text-brand">{i + 1}</span><span><b className="block text-sm font-semibold text-ink">{a}</b><span className="text-sm text-ink-muted">{b}</span></span></li>)}</ol></Modal>}
      <div className="grid shrink-0 grid-cols-2 gap-3 border-b border-line px-4 py-3 md:grid-cols-4 md:px-5">
        <Field label="Staff member"><select className={box} data-tour="field.route.staff" value={u.id} onChange={(e) => onChange(e.target.value, day)}>{d.crew.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
        <Field label="Date"><input type="date" className={box} data-tour="field.route.date" value={dayKey(day)} onChange={(e) => { const t = +new Date(`${e.target.value}T00:00`); if (!Number.isNaN(t)) onChange(u.id, t); }} /></Field>
        {['Start location', 'End location'].map((l) => <Field key={l} label={l}><input className={cx(box, 'bg-surface-sunken')} readOnly value={nearTown(l === 'End location' ? u.ends ?? u.home : u.home)} /></Field>)}
      </div>
      <div className="flex min-h-0 flex-1 flex-col xl:flex-row">
        <div className="flex max-h-[56%] min-h-0 flex-col border-b border-line xl:max-h-none xl:w-[440px] xl:shrink-0 xl:border-b-0 xl:border-r">
          {plan ? <div className="shrink-0 border-b border-line bg-[#f5f8ff] px-4 py-3" data-tour="field.route.result">
            {better ? <><Gain was={plan.before} now={plan.after} />{texts.length > 0 && <Tick className="mt-2" on={tell} onChange={setTell} tour="field.route.tell">Text the {texts.length === 1 ? 'customer' : `${texts.length} customers`} whose time changes</Tick>}</>
              : <p className="text-sm text-ink">{plan.review.length === free.length && free.length > 0 ? "These visits don't fit into the day any other way." : 'This is the shortest way already.'}</p>}
          </div> : asks ? <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-line bg-warn-soft px-4 py-3 text-sm text-warn"><span className="flex-1">All visits are locked, so nothing can move.</span><Button size="sm" data-tour="field.route.unlock" onClick={() => run(may)}>Unlock all and optimize</Button></div> : null}
          <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-2.5 text-13 text-ink-gray"><span><b className="mr-2 text-sm font-semibold text-ink">Visit schedule</b>{route.stops.length} scheduled ({route.stops.length - free.length} locked)</span>{may.length > 0 && <button type="button" className="font-medium text-brand-link hover:underline" onClick={() => { setPlan(null); setFree(free.length ? [] : may); }}>{free.length ? 'Lock all' : 'Unlock all'}</button>}</div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
            {!route.stops.length ? <EmptyState title={`${first(u)} has no visits that day`} body="Pick another day or another person." /> : <>
              <End color="#12b76a" word="Departs home" at={`${nearTown(u.home)}, ${clock(next.stops[0].leave)}`} />
              {next.stops.map((s, i) => { const m = moved.get(s.visit.id), open = free.includes(s.visit.id), can = may.includes(s.visit.id); return (
                <div key={s.visit.id} data-id={s.visit.id}>
                  <Leg m={s.driveBefore} k={s.kmBefore} />
                  <div className={cx('flex items-start gap-3 rounded-lg border p-3', (better && m) || seen === s.visit.id ? 'border-[#84adff] bg-[#f5f8ff]' : 'border-line')}>
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-line-strong text-xs font-semibold text-ink">{i + 1}</span>
                    <span className="min-w-0 flex-1 text-13"><b className="block truncate text-sm font-semibold text-ink">{nameOf(s.contact)}</b><span className="block truncate text-ink-gray">{address(s.contact) || 'No address yet'}</span><span className="block truncate text-ink-muted">{s.visit.title}</span><b className="mt-0.5 block text-sm font-semibold text-ink">{hours(s.start, s.end)}{better && m && <s className="ml-2 text-13 font-normal text-ink-subtle">{clock(m.was)}</s>}</b>{plan?.review.includes(s.visit.id) && <span className="mt-1 inline-block rounded bg-warn-soft px-1.5 text-xs font-medium text-warn">Needs review</span>}</span>
                    <span className="rounded bg-[#f2f4f7] px-1.5 py-0.5 text-xs text-ink-muted">{span(between(s.visit.start, s.visit.end))}</span>
                    <button type="button" disabled={!can} aria-pressed={!open} aria-label={open ? 'Lock this visit' : 'Unlock this visit'} title={can ? (open ? 'May move' : 'Keeps its hour') : 'Started or shared, it stays'} data-tour="field.route.lock" onClick={() => lock(s.visit.id)} className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-md', open ? 'border border-line-strong bg-surface text-ink-gray' : 'bg-brand text-white', !can && 'opacity-40')}>{open ? <LockOpen size={16} /> : <Lock size={16} />}</button>
                  </div>
                </div>); })}
              <Leg m={next.back} k={0} /><End color="#f04438" word="Returns home" at={`${nearTown(u.ends ?? u.home)}, ${clock(next.home)}`} /></>}
          </div>
        </div>
        <FieldMap onPin={(id) => { setSeen(id); document.querySelector(`[data-tour="field.route"] [data-id="${id}"], [data-id="${id}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }} className="min-h-[220px] flex-1" tour="field.route.map" homes={u.home ? [{ spot: u.home, color: u.avatarColor, name: 'Home' }] : []} pins={next.stops.filter((s) => s.contact?.spot).map((s) => ({ id: s.visit.id, spot: s.contact!.spot!, color: u.avatarColor, label: String(next.stops.indexOf(s) + 1), name: `${nameOf(s.contact)}, ${clock(s.start)}` }))} ways={[...(better ? [{ id: 'old', color: '#667085', spots: spots(route.stops), old: true }] : []), { id: 'way', color: u.avatarColor, spots: spots(next.stops) }]} />
      </div>
    </div>
  );
}
const Leg = ({ m, k }: { m: number; k: number }) => <p className="ml-3 flex items-center border-l border-line-strong py-2.5 pl-6"><span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs text-ink-muted"><Truck size={13} />{span(m)}{k > 0 ? ` · ${miles(k)} mi` : ''}</span></p>;
const End = ({ color, word, at }: { color: string; word: string; at: string }) => <p className="flex items-center gap-3"><span className="grid h-6 w-6 place-items-center rounded-full" style={{ color, background: `${color}1f` }}><HomeIcon size={14} /></span><span className="text-13"><b className="block text-sm font-semibold text-ink">{word}</b><span className="text-ink-gray">{at}</span></span></p>;

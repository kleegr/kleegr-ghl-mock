/** Field services in pieces, a whole day and a whole week: the shortest way, somebody is sick, the hours, and where he goes at all. Lane 1. */
import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronRight, UserCheck, UserX } from 'lucide-react';
import type { ID, ServiceArea, TimeEntry, User } from '@/types';
import type { Args, Kit, Piece } from '@/canvas/types';
import { addDays, dayKey, MIN, startOfDay } from '@/data/hours';
import { readDay } from '@/assistant/time';
import { useStore } from '@/store/useStore';
import { coverFor, dayRoute, inArea, isCrew, townsOf, visitsOn, type Plan } from '@/store/fieldMath';
import { cx } from '@/utils';
import { Face } from './bits';
import { Big, END, listEnd, NOBODY, S, SENT, Sent, str, useSent, useTurn, worker } from './cut';
import { FieldMap } from './map/FieldMap';
import { Gain, planned } from './schedule/RouteView';
import { Row, rowsOf } from './SickDialog';
import { TimeForm } from './TimeForm';
import { act, useField, useNow } from './useField';
import { clock, first, hours, list, many, nameOf, shortDay, span } from './words';
import { NEAR } from './Zips';

const dayIn = (a: Args, n: number): number[] => { const said = a.when ? readDay(str(a.when)) : undefined; return said ? [startOfDay(+said)] : Array.from({ length: n }, (_, i) => addDays(startOfDay(Date.now()), i)); };
const HEAD = { '[data-head] b': 'font-size:24px;line-height:30px', '[data-head] span': 'font-size:16px;line-height:22px' };
const Head = ({ u, about }: { u?: User; about: string }) => <p data-head className="flex items-center gap-3 px-4 pb-3 pt-4"><Face user={u} size={44} /><span className="min-w-0 flex-1"><b className="block truncate font-semibold text-ink">{u?.name}</b><span className="block truncate text-ink-muted">{about}</span></span></p>;

/* ── the shortest way: four pins, one press, the line sorts itself ── */
function Way({ who, day }: { who: ID; day: number }) {
  const d = useField(), u = d.user(who), route = useMemo(() => (u ? dayRoute(d, u, day) : null), [d, u, day]), [was] = useState(() => route && { drive: route.drive, km: route.km, home: route.home, stops: route.stops }), [plan, setPlan] = useState<Plan | null>(null), text = useSentAny(route?.stops.map((s) => s.contact?.id));
  useTurn(day);
  if (!u || !route || !was || !route.stops.length) return NOBODY;
  const { better, next, texts, spots } = planned(d, u, day, route, plan), done = route.drive < was.drive, may = route.stops.filter((s) => s.visit.status === 'pending' && s.visit.userIds.length === 1).map((s) => s.visit.id), none = !!plan && !better, one = d.contact(text?.contactId);
  return (
    <div className="bg-surface pb-4" data-tour="work.route">
      <Head u={u} about={`${shortDay(day)}, ${many(route.stops.length, 'visit')}`} />
      <FieldMap className={done && one ? 'h-0' : 'h-[206px]'} air={56} homes={u.home ? [{ spot: u.home, color: u.avatarColor, name: 'Home' }] : []} pins={next.stops.filter((s) => s.contact?.spot).map((s) => ({ id: s.visit.id, spot: s.contact!.spot!, color: u.avatarColor, label: String(next.stops.indexOf(s) + 1), name: nameOf(s.contact) }))} ways={[...(better ? [{ id: 'old', color: '#667085', spots: spots(route.stops), old: true }] : []), { id: 'way', color: u.avatarColor, spots: spots(next.stops) }]} />
      <div className="px-4 pt-3.5"><Gain was={was} now={done ? route : better ? plan!.after : undefined} /></div>
      {!done && <div className="px-4 pt-3.5">{none ? <p className="py-3 text-center text-[18px] text-ink-muted">This is the shortest way already.</p> : better ? <Big tour="field.route.apply" onClick={() => act().applyRoute(plan!, { tell: true })}>{texts.length ? `Apply, and text ${many(texts.length, 'customer')}` : 'Apply optimized route'}</Big> : <Big tour="field.route.optimize" onClick={() => setPlan(act().planRoute(u.id, day, may) ?? null)}>Optimize route</Big>}</div>}
      {done && one && text && <Sent c={one} text={text.m} />}
    </div>
  );
}
/** The newest text that went out to one of these since the piece stands there. */
function useSentAny(ids: (ID | undefined)[] = []) { const [had] = useState(() => new Set(S().messages.map((m) => m.id))), talks = useStore((s) => s.conversations), all = useStore((s) => s.messages), of = (id: ID) => talks.find((t) => t.id === id)?.contactId, m = [...all].reverse().find((x) => !had.has(x.id) && x.direction === 'outbound' && !x.event && !x.draft && ids.includes(of(x.conversationId))); return m && { m, contactId: of(m.conversationId)! }; }
/** The worker and the day on which a better order saves the most. */
function wayFor(a: Args, k: Kit): Args {
  const s = k.s, he = worker(s, a.who), l = dayIn(a, 6).flatMap((day) => s.users.filter((u) => isCrew(u) && (!he || u.id === he.id)).map((u) => { const free = visitsOn(s, day, u.id).filter((v) => v.status === 'pending' && v.userIds.length === 1).map((v) => v.id), p = free.length > 1 ? s.planRoute(u.id, day, free) : undefined; return { u, day, n: visitsOn(s, day, u.id).length, win: p?.moves.length ? p.before.drive - p.after.drive : 0 }; }));
  const best = l.sort((x, y) => y.win - x.win || y.n - x.n)[0]; return best?.n ? { worker: best.u.id, day: best.day } : {};
}
const WAY = { ...HEAD, ...SENT, '[data-gain] span': 'font-size:15px;line-height:20px', '[data-gain] b': 'font-size:23px;line-height:30px', '[data-gain] s': 'font-size:16px;line-height:22px', '.select-none': 'transition:height .5s ease', '.select-none svg text': 'font-size:15px' };

/* ── somebody is sick: who takes what, one press ── */
function Sick({ who, day }: { who: ID; day: number }) {
  const d = useField(), u = d.user(who), k = dayKey(day), off = !!u?.daysOff?.includes(k), [plan] = useState(() => coverFor(S(), who, day)), [was] = useState(() => new Map(plan.map((p) => [p.visitId, S().visits.find((v) => v.id === p.visitId)!.start]))), [gone, setGone] = useState(off), rows = rowsOf(d, plan), other = rows.filter((r) => r.slot && r.slot.start !== +new Date(was.get(r.visitId)!) && !r.c?.dnd), text = useSentAny(rows.map((r) => r.c?.id)), one = d.contact(text?.contactId);
  const [told, setTold] = useState(false), names = [...new Set(rows.flatMap((r) => (r.to ? [first(r.to)] : [])))], left = rows.filter((r) => !r.slot).length;
  useTurn(day);
  useEffect(() => { if (!off || !rows.length) return; const t = window.setTimeout(() => setTold(true), 1300); return () => window.clearTimeout(t); }, [off]); // first one sees who has what now, then what the customer gets // eslint-disable-line react-hooks/exhaustive-deps
  if (off && !gone) setGone(true); if (!u) return NOBODY;
  const back = gone && !off;
  return (
    <div className="bg-surface pb-4" data-tour="work.sick">
      <p data-head className="flex items-center gap-3 px-4 pb-3 pt-4"><span className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-full', back ? 'bg-good-soft text-good' : 'bg-bad-soft text-bad')}>{back ? <UserCheck size={24} /> : <UserX size={24} />}</span><span className="min-w-0 flex-1"><b className="block truncate font-semibold text-ink">{first(u)} {back ? 'comes after all' : "isn't coming"}</b><span className="block truncate text-ink-muted">{shortDay(day)}{rows.length && !back ? `, ${many(rows.length, 'visit')}` : ''}</span></span></p>
      <div className="grid px-3 transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: told && text ? '0fr' : '1fr' }}><div className="space-y-2 overflow-hidden">{(back ? [] : rows.slice(0, 4)).map((r) => <Row key={r.visitId} r={r} was={was.get(r.visitId)} done={off} short />)}</div></div>
      {!rows.length || back ? <p className="px-4 py-6 text-center text-[18px] leading-7 text-ink-muted">{back ? `${first(u)}'s day is open again.` : 'Nothing has to be handed over.'}</p> : off ? told && <><p className={cx('kl-in mx-3 flex items-center gap-3 rounded-xl border', !text && 'mt-3', 'border-[#a6f4c5] bg-[#f6fef9] px-4 py-3.5')}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#12b76a] text-white"><Check size={24} strokeWidth={3} /></span><span className="min-w-0 flex-1"><b className="block text-[19px] font-semibold leading-[25px] text-ink">{first(u)}&apos;s day is covered{names.length ? ` by ${list(names)}` : ''}</b><span className="block text-[16px] leading-[22px] text-ink-muted">{left ? `${many(left, 'visit')} still open` : other.length ? `${many(other.length, 'customer')} got a new time` : 'Same hours, nobody has to be told'}</span></span></p>{one && text && <Sent c={one} text={text.m} />}</>
        : <div className="px-3 pt-3.5"><Big tour="field.sick.yes" onClick={() => act().coverDay(who, day, { tell: true })}>Hand over {many(rows.length, 'visit')}</Big></div>}
    </div>
  );
}
/** The one with the most to hand over, on the next day that has it. */
function sickFor(a: Args, k: Kit): Args {
  const s = k.s, he = worker(s, a.who), l = dayIn(a, 5).flatMap((day, i) => s.users.filter((u) => isCrew(u) && (!he || u.id === he.id) && (he || !u.daysOff?.includes(dayKey(day)))).map((u) => { const p = coverFor(s, u.id, day), n = p.length; return { u, day, rate: (a.when || he ? 0 : -i) + Math.min(n, 3) * 3 - Math.max(0, n - 4) * 2 - p.filter((x) => !x.slot).length * 6 + (p.some((x) => x.slot && x.slot.start !== +new Date(s.visits.find((v) => v.id === x.visitId)!.start)) ? 2 : 0) - p.filter((x) => !x.sameDay).length * 3 - (he && !n ? i : 0) }; })).sort((x, y) => y.rate - x.rate);
  return l[0] ? { worker: l[0].u.id, day: l[0].day } : {};
}
const SICK = { ...HEAD, ...SENT, '[data-cover]': 'grid-template-columns:1fr 20px 1.05fr;gap:8px;padding:9px 12px', '[data-cover] b': 'font-size:17px;line-height:22px', '[data-cover] .text-xs': 'font-size:15px;line-height:20px', '[data-cover] .text-sm.text-bad': 'font-size:16px', '[data-cover] [aria-hidden].rounded-full': 'width:34px;height:34px;font-size:15px' };

/* ── the hours: one man, his week, and a line one can put right ── */
const mins = (t: TimeEntry, now: number) => (+new Date(t.end ?? now) - +new Date(t.start)) / MIN;
function Hours({ who, from }: { who: ID; from: number }) {
  const d = useField(), now = useNow(30_000), u = d.user(who), l = d.timeEntries.filter((t) => t.userId === who && +new Date(t.start) >= from && +new Date(t.start) < addDays(from, 7)).sort((a, b) => +new Date(b.start) - +new Date(a.start)), sum = l.reduce((n, t) => n + mins(t, now), 0), days = Array.from({ length: 6 }, (_, i) => l.filter((t) => dayKey(t.start) === dayKey(addDays(from, i))).reduce((n, t) => n + mins(t, now), 0)), most = Math.max(60, ...days);
  const [day, setDay] = useState(() => (l[0] ? dayKey(l[0].start) : '')), [form, setForm] = useState<TimeEntry | null>(null), mine = l.filter((t) => dayKey(t.start) === day).reverse();
  if (!u) return NOBODY;
  return (
    <div className="bg-surface pb-3" data-tour="work.hours">
      <p data-head className="flex items-center gap-3 px-4 pb-1 pt-4"><Face user={u} size={44} /><span className="min-w-0 flex-1"><b className="block truncate font-semibold text-ink">{first(u)}</b><span className="block text-ink-muted">{from === week(Date.now()) ? 'This week' : 'Last week'}</span></span><strong key={Math.round(sum)} className="kl-in text-[34px] font-semibold leading-10 text-ink">{span(sum)}</strong></p>
      <div className="grid grid-cols-6 gap-1.5 px-4 pt-2">{days.map((m, i) => { const k = dayKey(addDays(from, i)), on = k === day; return <button key={k} type="button" disabled={!m} onClick={() => setDay(k)} className="flex flex-col items-center justify-end gap-1 rounded-lg pt-1" style={{ height: 112 }}><i className="w-8 rounded-md transition-[height] duration-500" style={{ height: m ? Math.max(8, (m / most) * 74) : 3, background: m ? u.avatarColor : '#eaecf0', opacity: on || !m ? 1 : 0.4 }} /><span className={cx('text-[15px] leading-5', on ? 'font-semibold text-ink' : 'text-ink-muted')}>{shortDay(addDays(from, i)).slice(0, 3)}</span></button>; })}</div>
      <div className="mx-3 mt-2.5 overflow-hidden rounded-xl border border-line">{mine.slice(0, 4).map((t) => (
        <button key={t.id} type="button" data-tour="field.times.row" onClick={() => setForm(t)} className="flex min-h-[56px] w-full items-center gap-2 border-b border-line px-3.5 py-1.5 text-left last:border-b-0 active:bg-surface-sunken"><span className="min-w-0 flex-1"><b className="block truncate text-[17px] font-semibold leading-6 text-ink">{nameOf(d.customer(d.visit(t.visitId)?.jobId))}</b><span className="block text-[15px] leading-5 text-ink-muted">{t.end ? hours(t.start, t.end) : `Since ${clock(t.start)}`}{t.edited ? ', changed' : ''}</span></span><b className="text-[18px] font-semibold text-ink">{span(mins(t, now))}</b><ChevronRight size={18} className="text-ink-subtle" /></button>))}</div>
      {form && <TimeForm entry={form} steps onClose={() => setForm(null)} />}
    </div>
  );
}
const week = (t: number) => addDays(startOfDay(t), -new Date(startOfDay(t)).getDay());
/** The one he named or the one who worked the most, this week when there's something to see, else the last one. */
function hoursFor(a: Args, k: Kit): Args {
  const s = k.s, he = worker(s, a.who), now = Date.now(), w = str(a.when), l = (/last/.test(w) ? [week(now) - 1] : /this|today|yesterday/.test(w) ? [now] : [now, week(now) - 1]).map(week), of = (u: User, from: number) => s.timeEntries.filter((t) => t.userId === u.id && +new Date(t.start) >= from && +new Date(t.start) < addDays(from, 7)), days = (u: User, from: number) => new Set(of(u, from).map((t) => dayKey(t.start))).size;
  const crew = s.users.filter((u) => isCrew(u) && (!he || u.id === he.id)), best = l.map((from) => crew.map((u) => ({ u, from, days: days(u, from), sum: of(u, from).reduce((n, t) => n + mins(t, now), 0) })).sort((x, y) => y.sum - x.sum)[0]).filter((x) => x), at = best.find((x) => x.days > 1) ?? [...best].sort((x, y) => y.sum - x.sum)[0]; return at ? { worker: at.u.id, from: at.from } : {};
}
const HOURS = { ...HEAD, '[role="dialog"] > :first-child': 'opacity:0', '[role="dialog"] > .animate-pop': 'border-radius:0;margin:0;box-shadow:none', '[role="dialog"] h2': 'font-size:21px', '[role="dialog"] :is(label,label span,.text-sm,.text-xs)': 'font-size:16px', '[role="dialog"] :is(input,select)': 'height:52px;font-size:19px', '[role="dialog"] button:not([aria-label])': 'height:52px;font-size:19px', '[role="dialog"] .px-6': 'padding-left:16px;padding-right:16px' };

/* ── where he goes: his circle on the map, a finger pulls it ── */
const townsIn = townsOf;
function Area({ id }: { id: ID }) {
  const d = useField(), [had] = useState(() => new Set(S().areas.map((x) => x.id))), a = d.areas.find((x) => !had.has(x.id)) /* it's being made right now */ ?? d.areas.find((x) => x.id === id) ?? d.areas[0]; if (!a) return NOBODY;
  const l = d.contacts.filter((c) => c.spot), inside = l.filter((c) => inArea(a, c)), towns = (r: number) => townsIn({ ...a, radius: r }), pull = (miles: number) => { const r = Math.max(2, Math.min(20, Math.round(miles))); if (r !== S().areas.find((x) => x.id === a.id)?.radius) act().updateArea(a.id, { radius: r, towns: towns(r) }); }, one = [...new Map(l.map((c) => [`${Math.round(c.spot!.x)}|${Math.round(c.spot!.y)}`, c])).values()], zips = a.zips ?? [];
  return (
    <div className="bg-surface pb-4" data-tour="work.area">
      <FieldMap key={a.id} className={zips.length ? 'h-[196px]' : 'h-[272px]'} air={36} onRing={(_, m) => pull(m)} rings={zips.length ? [] : [{ id: a.id, spot: a.spot, miles: a.radius, name: a.name }]} homes={[]} pins={one.slice(0, 40).map((c) => ({ id: c.id, spot: c.spot!, color: inArea(a, c) ? '#155eef' : '#d92d20', name: nameOf(c) }))} />
      <p className="flex items-baseline justify-between gap-3 px-4 pt-3.5"><b className={cx('min-w-0 truncate font-semibold leading-9 text-ink', zips.length ? 'text-[23px]' : 'shrink-0 text-[30px]')}>{zips.length ? a.name : many(a.radius, 'mile')}</b><span className="shrink-0 text-[19px] leading-7 text-ink-muted">{inside.length} of {many(l.length, 'customer')}</span></p>
      {zips.length ? <div className="grid grid-cols-3 gap-2 px-4 pt-2.5">{NEAR.map(([z, at]) => { const on = zips.includes(z), last = on && zips.length === 1; return <button key={z} type="button" aria-pressed={on} disabled={last} data-zip={z} onClick={() => act().updateArea(a.id, { zips: on ? zips.filter((x) => x !== z) : [...zips, z] })} className={cx('h-[54px] min-w-0 rounded-xl border px-1.5 text-center', on ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong text-ink')}><b className="block text-[17px] font-semibold leading-5">{z}</b><span className="block truncate text-[14px] leading-[18px] text-ink-muted">{at.split(',')[0]}</span></button>; })}</div>
        : <p className="min-h-[46px] px-4 pt-1 text-[16px] leading-[23px] text-ink-muted">{a.fee ? <b className="font-medium text-ink">Travel fee ${a.fee}. </b> : null}{towns(a.radius).join(', ')}</p>}
    </div>
  );
}
const areaFor = (a: Args, k: Kit): Args => {
  const l = k.s.areas, w = str(a.which).toLowerCase(), hit = w ? l.find((x) => x.name.toLowerCase().includes(w) || w.includes(x.name.toLowerCase()) || x.zips?.some((z) => w.includes(z))) : undefined, x = hit ?? l[0];
  if (x && !hit && x.radius === 15 && !x.zips?.length) k.s.updateArea(x.id, { radius: 8, towns: townsIn({ ...x, radius: 8 }) }); /* the whole county at first: smaller, so there's something to pull */ return { area: x?.id };
};

export const day: Piece[] = [
  { name: 'work.route', shows: "one worker's day on a map: his stops in their order, how long he's on the road and when he's home", needs: { 'who?': 'the worker', 'when?': 'a day' }, at: '/field-services/schedule', wide: 372, end: END,
    ready: wayFor, draw: (a) => (a.worker ? <Way key={`${a.worker}${a.day}`} who={str(a.worker)} day={Number(a.day)} /> : NOBODY), look: WAY, hide: '.select-none > div,svg[role="img"] > text',
    try: 'press Optimize route: the line sorts itself', for: ['route.best'], next: ['work.day', 'work.onway'] },
  { name: 'work.sick', shows: "one worker isn't coming: each of his visits and who can take it", needs: { 'who?': 'the worker', 'when?': 'a day' }, at: '/field-services/schedule', wide: 384, end: END,
    ready: sickFor, draw: (a) => (a.worker ? <Sick key={`${a.worker}${a.day}`} who={str(a.worker)} day={Number(a.day)} /> : NOBODY), look: SICK,
    try: 'press Hand over: everybody has his new visits, and who gets another hour gets a text', for: ['crew.sick', 'crew.back'], next: ['work.day', 'talk'] },
  { name: 'work.hours', shows: "one worker's hours of the week, day by day, and every visit he worked at", needs: { 'who?': 'the worker', 'when?': 'this week or last week' }, at: '/field-services/timesheets', wide: 384, end: listEnd('field.times', [2, 5, 7], '.grid-cols-3,.mb-4:has([aria-label="The week before"]) > :not(:first-child)'),
    ready: hoursFor, draw: (a) => (a.worker ? <Hours key={`${a.worker}${a.from}`} who={str(a.worker)} from={Number(a.from)} /> : NOBODY), look: HOURS, hide: '[role="dialog"] .space-y-4 > :nth-child(-n+2),[role="dialog"] .space-y-4 > :nth-child(4)',
    try: 'press a line and put its hours right', for: ['job.time'], next: ['work.day'] },
  { name: 'work.area', needs: { 'which?': 'the name of the area' }, shows: 'the circle on the map where he works, and which customers live in it', at: '/field-services/services?tab=areas', wide: 372, end: listEnd('field.staff', [2, 5], 'nav.no-bar,.mb-5'),
    ready: areaFor, draw: (a) => <Area key={str(a.area)} id={str(a.area)} />, hide: '.select-none > div,svg[role="img"] > text',
    try: 'pull the circle bigger or smaller', for: ['field.area', 'area.*'], next: ['work.free', 'work.day'] },
];

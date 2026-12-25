/** Field services, cut into pieces (BUILD-SYSTEM.md, "Blank start and pieces"): who goes where, the worker on the road, the bill at the end. Lane 1. */
import { useEffect, useState } from 'react';
import { DndContext, pointerWithin } from '@dnd-kit/core';
import type { Contact, ID, User, Visit } from '@/types';
import type { Args, Kit, Piece } from '@/canvas/types';
import { canvas } from '@/canvas/state';
import { addDays, dayKey, MIN, minuteOf, startOfDay } from '@/data/hours';
import { useStore } from '@/store/useStore';
import { clash, isCrew, visitsOn } from '@/store/fieldMath';
import { look } from '@/assistant/people';
import { readDay } from '@/assistant/time';
import { Thread } from '@/components/talk/Thread';
import { Face } from './bits';
import { useField, useNow } from './useField';
import { VisitCard } from './VisitCard';
import { VisitPanel } from './VisitPanel';
import { NextStop, WorkerPhone } from './WorkerPhone';
import { first } from './words';
import { Bar, Held, useMoves } from './schedule/moves';
import { WeekBoard } from './schedule/WeekBoard';

type Store = Kit['s'];
const NOBODY = <p className="p-10 text-center text-lg text-ink-muted">Nobody goes out to customers in this business.</p>;
const S = () => useStore.getState(), t0 = (v: Visit) => +new Date(v.start), str = (x: unknown) => String(x ?? '').trim();
const customer = (s: Store, v?: Visit): Contact | undefined => s.contacts.find((c) => c.id === s.jobs.find((j) => j.id === v?.jobId)?.contactId);
/** One of his people, by first name. */
const worker = (s: Store, w: unknown): User | undefined => { const n = str(w).toLowerCase(); return n ? s.users.find((u) => isCrew(u) && (u.id === w || u.name.toLowerCase().split(' ').includes(n.split(' ')[0]))) : undefined; };
/** It can still be pulled somewhere else, and nobody has left for it. */
const waits = (v: Visit) => v.status === 'pending' && t0(v) > Date.now() + 10 * MIN && !v.anytime && v.userIds.length > 0;
/** What this customer still has coming, the soonest first. */
const open = (s: Store, id: ID) => s.visits.filter((v) => customer(s, v)?.id === id && v.userIds.length > 0 && !v.anytime && /pending|onway|checkedin/.test(v.status)).sort((x, y) => t0(x) - t0(y));
const next = (s: Store) => s.visits.filter(waits).sort((a, b) => t0(a) - t0(b));
/** The visit he means: of the customer or the worker he named, of the one we're talking about, else the next one that fits. */
function visitOf(a: Args, k: Kit, fits: (v: Visit) => boolean = () => true): Visit | undefined {
  const s = k.s, u = worker(s, a.with) ?? worker(s, a.who), w = u && worker(s, a.who) ? '' : str(a.who), c = w ? s.contacts.find((x) => x.id === w) ?? look(w, s.contacts).hit : undefined, day = a.when ? readDay(str(a.when)) : undefined;
  const l = next(s).filter((v) => (!u || v.userIds[0] === u.id) && (!day || dayKey(v.start) === dayKey(+day))), his = c && open(s, c.id)[0];
  const v = his ?? l.find(fits) ?? l[0] ?? next(s).find(fits) ?? next(s)[0]; const who = customer(s, v); if (who) k.person(who.id); return v;
}

/** The page below turns to the same day, so at the end his Schedule stands where he left it. */
const useTurn = (day: number) => useEffect(() => { if (!day) return; const t = window.setTimeout(() => S().setFocus('day', dayKey(day)), 350); return () => window.clearTimeout(t); }, [day]);
/** In his whole Kleegr at the end: the day with his people, and which day it is. Nothing else of that page is awake. */
const SCHEDULE = '[data-tour="field.schedule"]', END: Piece['end'] = {
  hide: `${SCHEDULE} > div:first-child > :not(span:nth-child(2)),${SCHEDULE} > div:nth-child(2) > div + div,${SCHEDULE} [data-tour="field.staffMenu"] > svg,${SCHEDULE} [data-lane] > span[title],${SCHEDULE} [data-block] svg,${SCHEDULE} [data-block] > span:nth-child(2)`,
  look: {
    [SCHEDULE]: 'min-height:0', [`${SCHEDULE} > div:nth-child(2) > div:first-child`]: 'max-height:none;flex:1 1 0%', '[data-tour="field.dayBoard"] [style*="width: 164px"]': 'width:122px', '[data-tour="field.staffMenu"] .text-sm': 'font-size:15px;white-space:normal;line-height:19px', '[data-tour="field.staffMenu"] .text-xs': 'font-size:14px',
    '[data-tour="field.dayBoard"] [data-block]': 'padding:3px 7px', '[data-tour="field.dayBoard"] [data-block] > span:first-child > span': 'font-size:15px;line-height:18px;white-space:normal', '[data-tour="field.dayBoard"] .sticky > .relative > span': 'font-size:14px',
  },
};

/* ── who's where: one day, two people, four jobs, and a finger that pulls one over ── */
/** What's still ahead that day. */
const ahead = (s: Store, day: number, id: ID) => visitsOn(s, day, id).filter((v) => !v.anytime && /pending|onway|checkedin/.test(v.status) && +new Date(v.end) > Date.now());
/** The first day on which two of his people have about four jobs together and one of them can really go over to the other. One man alone: his own next full day. */
function dayFor(a: Args, k: Kit): Args {
  const s = k.s, crew = s.users.filter(isCrew), team = crew.length ? crew : s.users.filter((u) => s.visits.some((v) => v.userIds.includes(u.id))).slice(0, 1), w = str(a.who), he = worker(s, a.with) ?? worker(s, a.who), c = w && !worker(s, a.who) ? look(w, s.contacts).hit : undefined, his = c && open(s, c.id)[0], said = a.when ? readDay(str(a.when)) : undefined;
  const today = startOfDay(Date.now()), days = said ? [startOfDay(+said)] : his ? [startOfDay(t0(his))] : Array.from({ length: 9 }, (_, i) => addDays(today, i)), pairs = team.length > 1 ? team.flatMap((x, m) => team.slice(m + 1).map((y) => [x, y])) : [team]; let best = { n: -1e9, day: days[0], crew: pairs[0].map((u) => u.id) };
  days.forEach((day, i) => pairs.forEach((p) => {
    if ((his && !his.userIds.some((u) => p.some((x) => x.id === u))) || (he && !p.includes(he)) || p.some((u) => u.daysOff?.includes(dayKey(day)))) return; const of = p.map((u) => ahead(s, day, u.id)), l = of.flat(), [x, y] = p;
    const can = !y ? l.some(waits) : of[0].some((v) => waits(v) && !clash(s, y.id, t0(v), +new Date(v.end), v.id)) || of[1].some((v) => waits(v) && !clash(s, x.id, t0(v), +new Date(v.end), v.id)), long = l.length ? (Math.max(...l.map((v) => +new Date(v.end))) - Math.min(...l.map(t0))) / 36e5 : 0;
    const n = -Math.abs(l.length - 4) * 3 - (of.every((z) => z.length) ? 0 : 6) - (can ? 0 : 20) - Math.max(0, long - 7) - i * 1.5; if (n > best.n) best = { n, day, crew: p.map((u) => u.id) };
  }));
  return { day: best.day, crew: best.crew.join() };
}
const HEAD = '[data-tour="field.weekBoard"] > div > .sticky';
const DAY = {
  [`${HEAD} button`]: 'height:38px;font-size:17px;line-height:38px;color:#475467;text-decoration:none', [`${HEAD} > div > .flex`]: 'height:42px', [`${HEAD} > div > .flex > span`]: 'font-size:20px;line-height:42px', [`${HEAD} > .sticky`]: 'font-size:0',
  '[data-tour="field.weekBoard"] .relative > .sticky > span': 'font-size:15px;right:5px', '[data-lane]': 'overflow:hidden', '[data-block]': 'padding:2px 8px', '[data-block] > span': 'font-size:15px;line-height:18px', '[data-block] > span:first-child > span': 'font-size:17px;line-height:19px', '[data-block] > span:nth-child(n+3)': 'display:none', '[data-block] .lucide-wrench': 'display:none', '[data-lane] > .border-line-strong': 'font-size:15px;line-height:18px;padding:3px 8px', '[data-lane] > .border-line-strong b': 'font-size:16px', '[data-lane] > .border-dashed': 'font-size:15px;line-height:18px;padding:3px 7px',
  '[data-tour="field.visitCard"] .text-xs': 'font-size:15px', '[data-tour="field.visitCard"] :is(.text-13,.text-sm)': 'font-size:16px', '[data-tour="field.visitCard"] h3': 'font-size:20px', '[data-tour="field.visitCard"] :is([data-tour="field.visitCard.next"],.grid-cols-2 b)': 'font-size:17px;line-height:22px', '[data-tour="field.visitCard"] .inline-grid': 'display:none',
};
function Day({ day, crew }: { day: number; crew: string }) {
  const d = useField(), now = useNow(), [picked, setPicked] = useState<ID>(), [panel, setPanel] = useState<{ id: ID; edit?: boolean } | null>(null), { drag, bar } = useMoves(d, () => setPicked(undefined)), people = crew.split(',').map((id) => d.user(id)).filter((u): u is User => !!u);
  // the hours that have something, and it stays that way while he pulls
  const [size] = useState(() => { const l = people.flatMap((u) => ahead(S(), day, u.id)), shut = (d.account.hours[new Date(day).getDay()] ?? [540, 1080])[1], from = l.length ? Math.floor(Math.min(...l.map((v) => minuteOf(t0(v)))) / 60) * 60 : 540, to = Math.max(Math.min(from + 300, Math.ceil(shut / 60) * 60), ...l.map((v) => Math.ceil((minuteOf(t0(v)) + (+new Date(v.end) - t0(v)) / MIN) / 60) * 60)); return { side: 56, from, to, hour: Math.max(41, Math.min(58, 244 / ((to - from) / 60))) }; });
  useTurn(day);
  if (!people.length) return NOBODY;
  return (
    <div className="grid bg-surface" data-tour="work.day"><div className="min-w-0 [grid-area:1/1]">
      <DndContext sensors={drag.sensors} collisionDetection={pointerWithin} autoScroll={false} onDragStart={(e) => { setPicked(undefined); drag.onDragStart(e); }} onDragMove={drag.onDragMove} onDragEnd={drag.onDragEnd} onDragCancel={drag.onDragCancel}>
        <WeekBoard d={d} days={[day]} now={now} crew={people} filters={{ status: 'all', area: 'all', hidden: [] }} picked={picked} what={drag.what} target={drag.target} onPick={setPicked} onDay={() => undefined} size={size} />
        <Held d={d} drag={drag} big />
      </DndContext>
      <Bar {...bar} big /></div>
      {picked && d.visit(picked) && !panel && <div className="relative z-40 bg-ink/20 p-1.5 [grid-area:1/1]" onClick={() => setPicked(undefined)}><div onClick={(e) => e.stopPropagation()}><VisitCard id={picked} onClose={() => setPicked(undefined)} onOpen={(edit) => setPanel({ id: picked, edit })} /></div></div>}
      {panel && <VisitPanel id={panel.id} edit={panel.edit} onClose={() => { setPanel(null); setPicked(undefined); }} />}
    </div>
  );
}

/* ── "On my way": the worker presses one button, the customer has the text ── */
const STOP = {
  '[data-tour="work.onway"] > p > span': 'font-size:16px',
  '[data-stop] b': 'font-size:24px;line-height:30px', '[data-stop] button > span': 'font-size:17px;line-height:24px', '[data-tour="field.phone.next"]': 'height:58px;font-size:21px', '[data-stop] .select-none': 'height:92px;transition:height .45s ease', '[data-sent] .select-none': 'height:0',
  '[data-text] .text-sm': 'font-size:18px;line-height:25px', '[data-text] .text-xs': 'font-size:15px', '[data-text] [data-tour="conversations.thread"]': 'padding:0;overflow:visible',
};
function OnWay({ id }: { id: ID }) {
  const d = useField(), v = d.visit(id), c = d.customer(v?.jobId), u = d.user(v?.userIds[0]), [had] = useState(() => new Set(S().messages.map((m) => m.id))), talks = useStore((s) => s.conversations), all = useStore((s) => s.messages);
  useTurn(v ? startOfDay(t0(v)) : 0);
  if (!v || !c) return NOBODY;
  const text = [...all].reverse().find((m) => !had.has(m.id) && m.direction === 'outbound' && !m.event && !m.draft && talks.some((t) => t.id === m.conversationId && t.contactId === c.id));
  return (
    <div className="bg-surface-sunken pb-4" data-tour="work.onway">
      <p className="flex items-center gap-3 px-4 pb-3 pt-4"><Face user={u} size={40} /><b className="text-[22px] font-semibold text-ink">{first(u)}&apos;s phone</b></p>
      <div data-stop data-sent={text ? '' : undefined}><NextStop v={v} onOpen={() => void canvas.show('work.phone', { who: c.id }).catch(() => undefined)} /></div>
      {text && <div data-text className="kl-in px-3 pt-4"><p className="pb-2 text-right text-base text-ink-muted">{c.firstName || c.lastName} gets a text</p><Thread contact={{ ...c, notes: [] }} messages={[text]} /></div>}
    </div>
  );
}

/* ── what the worker has on his phone ── */
const PHONE = {
  '[data-top]': 'height:30px;padding-top:4px', '[data-tour="field.phone"] .overflow-y-auto': 'display:flex;flex-direction:column', '[data-tour="field.phone"] .overflow-y-auto > *': 'flex-shrink:0', '[data-part]': 'order:2', '[data-part="address"]': 'order:0;margin-top:8px;padding-top:9px;padding-bottom:9px', '[data-part="notes"]': 'order:1;margin-top:8px', '[data-part="notes"] > div': 'background:#fffaeb;border-color:#fedf89', '[data-note]': 'margin:0',
  '[data-tour="field.phone.back"]': 'font-size:17px;height:30px', '[data-tour="field.phone"] b.text-lg': 'font-size:24px;line-height:29px', '[data-tour="field.phone"] :is(.text-13,.text-xs)': 'font-size:16px;line-height:21px', '[data-tour="field.phone"] :is(.text-sm,input)': 'font-size:17px;line-height:23px',
  '[data-tour="field.phone"] div:has(> [data-tour="field.phone.next"])': 'padding:10px 14px 14px', '[data-tour="field.phone.next"]': 'height:56px;font-size:20px',
};
function Pocket({ visit, worker: w, day }: { visit?: ID; worker: ID; day: number }) { useTurn(day); return <div className="flex h-full flex-col bg-surface p-[5px]"><WorkerPhone userId={w} day={day} at={visit} high={372} /></div>; }
export const pieces: Piece[] = [
  { name: 'work.day', shows: 'one day, two of his workers side by side, and the jobs each of them has', needs: { 'when?': 'which day, his words', 'who?': 'a worker, or the customer whose job it is', 'with?': 'the worker who should be on it' }, at: '/field-services/schedule', wide: 390, end: END,
    ready: dayFor, draw: (a) => <Day key={`${a.day}${a.crew}`} day={Number(a.day)} crew={str(a.crew)} />, look: DAY,
    try: 'hold a job and pull it over to the other worker', for: ['field.day', 'job.crew', 'job.move', 'job.*'], next: ['work.onway', 'work.phone', 'talk'] },
  { name: 'work.onway', shows: "the next stop on a worker's phone with one big button, On my way, and the text the customer gets", needs: { 'who?': 'the customer, or the worker' }, at: '/field-services/schedule', wide: 372, end: END,
    ready: (a, k) => ({ visit: visitOf(a, k, (v) => !customer(k.s, v)?.dnd)?.id }), draw: (a) => <OnWay key={str(a.visit)} id={str(a.visit)} />, look: STOP, hide: '[data-stop] .select-none > div,[data-stop] svg > text,[data-text] p.my-4',
    try: 'press On my way, and the customer gets the text', for: ['job.status'], next: ['talk', 'work.phone', 'work.day'] },
  { name: 'work.phone', shows: "a worker's phone with one visit: the address, the note from the office, one big button. No prices", needs: { 'who?': 'the worker, or the customer he goes to' }, at: '/field-services/schedule', wide: 350, high: 382, end: END,
    ready: (a, k) => { const v = visitOf(a, k, (x) => !!k.s.jobs.find((j) => j.id === x.jobId)?.notes.length); return { visit: v?.id, worker: v?.userIds[0], day: v && startOfDay(t0(v)) }; },
    draw: (a) => (a.visit ? <Pocket key={str(a.visit)} visit={str(a.visit)} worker={str(a.worker)} day={Number(a.day)} /> : NOBODY), look: PHONE, hide: '[data-tour="field.phone"] .select-none > div,[data-tour="field.phone"] svg > text,[data-part="address"] p + p,[data-part="notes"] > p,[data-part="notes"] > div > div,[data-part="notes"]:not(:has([data-note]))',
    try: 'press the big button, or push the page up: the list to tick and the clock are below', for: ['crew.phone', 'job.note'], next: ['work.onway', 'work.day', 'talk'] },
];

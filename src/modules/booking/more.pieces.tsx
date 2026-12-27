/** Booking, more of it: money that holds the hour, and a class with places. */
import { useState } from 'react';
import { Check, CreditCard } from 'lucide-react';
import type { Args, Kit, Piece } from '@/canvas/types';
import type { Calendar, ID } from '@/types';
import { dueNow, inClass, kindOf, minutesOf, openings, seatsOf, slugOf } from '@/store/calendars';
import { spoken } from '@/store/base';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { onColor, usd } from '../office/kit';
import { Go, Sheet, useNew } from '../office/Big';

const S = () => useStore.getState(), cap = (w: string) => w.replace(/^./, (x) => x.toUpperCase());
const named = (l: Calendar[], w: unknown) => { const q = String(w ?? '').trim().toLowerCase(); return q ? l.find((c) => c.name.toLowerCase().includes(q) || slugOf(c) === q) : undefined; };
/** The calendar he means, else one that takes money already, else the first one people can book. */
const paying = (k: Kit, w: unknown) => { const l = k.s.calendars.filter((c) => !c.off && kindOf(c) !== 'class'); return named(l, w) ?? l.find((c) => c.pay) ?? l[0]; };
/** Three free hours. He takes one, pays, and it's his. */
function Hold({ cal, who }: { cal: ID; who: ID }) {
  const s = useStore(), c = s.calendars.find((x) => x.id === cal), a = s.account, [list] = useState(() => { if (!c) return []; const seen = new Set<string>(), l = openings(S(), c, { lead: 600, days: 10, step: 60 }).filter((o) => new Date(o.start).getMinutes() === 0); return l.filter((o) => { const d = new Date(o.start), k = d.toDateString(); if (seen.has(k) || (d.getDay() === 5 && d.getHours() > 10)) return false; seen.add(k); return true; }).slice(0, 3).map((o, i, all) => l.filter((x) => new Date(x.start).toDateString() === new Date(o.start).toDateString())[[1, 4, 2][i] ?? 0] ?? all[i]); });
  const [at, setAt] = useState<number | null>(null), [mine, setMine] = useState<ID | null>(null), due = c && dueNow(s, c); if (!c || !list.length) return <p className="p-10 text-center text-lg text-ink-muted">No free time right now.</p>;
  const pay = () => { const v = at && S().bookOn({ calendarId: c.id, contactId: who, start: at, online: true, paid: true }); if (v) setMine(v.id); };
  return <Sheet><p className="mb-4 text-[24px] font-semibold leading-8">{mine ? 'It’s held for you' : 'Pick a time'}</p><div className="space-y-2.5">{list.map((o) => { const on = at === o.start, done = on && !!mine; return <button key={o.start} type="button" disabled={!!mine} aria-pressed={on} onClick={() => setAt(o.start)} className={cx('flex h-[62px] w-full items-center justify-between rounded-2xl border-2 px-5 text-lg font-semibold transition-colors duration-300', done ? 'border-[#12b76a] bg-[#12b76a] text-white' : on ? '' : 'border-line', !!at && !on && 'opacity-40')} style={on && !done ? { borderColor: a.color, background: `${a.color}14` } : undefined}><span>{new Date(o.start).toLocaleDateString('en-US', { weekday: 'long' })}</span><span className="flex items-center gap-2 tabular-nums">{new Date(o.start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}{done && <Check size={24} strokeWidth={3} />}</span></button>; })}</div>
    <div className="mt-5"><Go off={!at} done={mine && `${due ? `${usd(due.now)} paid` : 'Booked'}`} run={pay}>{due ? <><CreditCard size={22} />Pay {usd(due.now)} to hold it</> : 'Book it'}</Go></div></Sheet>;
}
/** The places of the next class, one after the other. */
function Seats({ cal, who, day }: { cal: ID; who: ID; day: string }) {
  const s = useStore(), made = useNew((x) => x.calendars), c = (made && kindOf(made) === 'class' ? made : undefined) ?? s.calendars.find((x) => x.id === cal), a = s.account, l = c ? openings(s, c, { days: 40, full: true }) : [], [start] = useState(() => (l.find((o) => day && new Date(o.start).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase() === day.toLowerCase()) ?? l.find((o) => o.left && inClass(S(), c!, o.start).length) ?? l[0])?.start), o = l.find((x) => x.start === start) ?? l[0]; if (!c || !o) return <p className="p-10 text-center text-lg text-ink-muted">No class yet.</p>;
  const of = seatsOf(c), n = inClass(s, c, o.start).length, left = Math.max(0, of - n), in_ = inClass(s, c, o.start).some((x) => x.contactId === who), show = Math.min(of, 20);
  return <Sheet><p className="text-[24px] font-semibold leading-8">{c.name}</p><p className="text-lg text-ink-muted">{cap(spoken(o.start))}</p><div className="my-5 grid gap-2.5" style={{ gridTemplateColumns: `repeat(${show > 12 ? 7 : show > 8 ? 6 : 4}, 1fr)` }}>{Array.from({ length: show }, (_, i) => { const on = i < (n * show) / of; return <span key={i} className={cx('aspect-square rounded-xl border-[3px] transition-all duration-500', on ? '' : 'border-dashed border-line-strong')} style={on ? { background: left ? a.color : '#12b76a', borderColor: left ? a.color : '#12b76a' } : undefined} />; })}</div>
    <Go off={!left && !in_} done={in_ && (left ? 'You’re in' : 'You’re in, and it’s full')} run={() => S().bookOn({ calendarId: c.id, contactId: who, start: o.start, online: true })}>{!left ? 'Full' : left === 1 ? 'Take the last place' : `Take one of ${left} places`}</Go></Sheet>;
}
/** A class there is, with people in it. None yet: one on Sunday evening, one place left. */
function classOf(a: Args, k: Kit): ID {
  const l = k.s.calendars.filter((c) => kindOf(c) === 'class' && !c.off), hit = named(l, a.which) ?? l[0]; if (hit) return hit.id;
  const c = k.s.addCalendar({ name: 'Sunday workshop', kind: 'class', seats: 12, days: [0], starts: 1140, minutes: 60, online: true }), s = S(), o = openings(s, c, { days: 20 })[0], me = k.person(a.who).id; if (!o) return c.id;
  const now = new Date().toISOString(), end = new Date(o.start + minutesOf(c) * 6e4).toISOString();
  useStore.setState({ appointments: [...s.appointments, ...s.contacts.filter((x) => x.id !== me).slice(3, 14).map((p, i) => ({ id: `appt_ws_${i}`, calendarId: c.id, contactId: p.id, title: c.name, startTime: new Date(o.start).toISOString(), endTime: end, status: 'confirmed' as const, userId: o.userId, createdAt: now }))] }); return c.id;
}
const guest = (a: Args, k: Kit) => k.person(a.who);
export const pieces: Piece[] = [
  { name: 'book.deposit', label: 'Deposit', shows: 'three free times, and a deposit that holds the one he picks', needs: { 'which?': 'the calendar', 'who?': 'the customer' }, at: '/book', wide: 375,
    ready: (a, k) => { const c = paying(k, a.which); if (c && !c.pay) k.s.updateCalendar(c.id, { pay: { part: 'deposit', price: 0, deposit: 50, of: '$' } }); return { cal: c?.id }; },
    draw: (a, k) => <Hold key={String(a.cal)} cal={String(a.cal)} who={guest(a, k).id} />, try: 'be the customer: press a time, then pay', for: ['calendar.deposit'], next: ['day', 'invoice.owing'] },
  { name: 'class', label: 'Class', shows: 'a class or a group with its places, the taken ones filled in', needs: { 'which?': 'the class', 'who?': 'the customer' }, at: '/calendars?tab=settings', wide: 380,
    ready: (a, k) => ({ cal: classOf(a, k) }), draw: (a, k) => <Seats key={String(a.cal)} cal={String(a.cal)} who={guest(a, k).id} day={String(a.when ?? '')} />, try: 'take the last place', for: ['calendar.join', 'calendar.places'], next: ['text.many', 'day'] },
];

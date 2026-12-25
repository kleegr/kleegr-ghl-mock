/** The hours one can press: three free ones of this week, and a whole day that goes to another. */
import type { Appointment, Calendar, Contact, ID } from '@/types';
import type { StoreState } from '@/store/useStore';
import { asBooked, isThere, kindOf, openings, roomOn, type Opening } from '@/store/calendars';
import { addDays, dayKey, minuteOf, startOfDay, workday } from '@/data/hours';
import { titleOf, waiting } from './waits';

type S = StoreState;
const low = (x: unknown) => String(x ?? '').trim().toLowerCase();

/** The calendar customers come to. Not the one for the office, the truck or the court. */
export function forCustomers(s: S, words?: unknown): Calendar {
  const w = low(words).replace(/^(the|my|our) /, '').replace(/ calendar$/, ''), l = s.calendars.filter((c) => kindOf(c) !== 'class' && !c.off), hit = w ? l.find((c) => c.id === words || low(c.name) === w) ?? l.find((c) => low(c.name).includes(w) || w.includes(low(c.name))) : undefined; if (hit) return hit;
  const out = /office|for me|deadline|truck|new goods|deliver|town|court|papers|inspection|closing|claim|move in|repairs|owners|renews/i, good = l.filter((c) => !out.test(c.name)), best = [/first (visit|talk|look|meeting)|tasting|fitting/i, /look|visit|talk|estimate|consult|showing|show an/i, /service|meeting|interview|job|cleaning/i]; for (const re of best) { const c = good.find((x) => re.test(x.name)); if (c) return c; } return good[0] ?? l[0] ?? s.calendars[0];
}
const PLAIN = /^(lift|jobs?\b|on site|service$|dentist|tables)/i;
/** What stands on the calendar when he's put in: what it's about for him, else what the calendar is for. */
export const aboutHim = (s: S, c: Calendar, id: ID) => { const o = PLAIN.test(c.name.trim()) ? s.opportunities.filter((x) => x.contactId === id && x.status === 'open').sort((a, b) => b.monetaryValue - a.monetaryValue)[0] : undefined; return o ? titleOf(s, o).what : thingOn(s, c); };
/** What the customer reads: a calendar called "Lift 1" or "Jobs" says nothing to him, then it's the first thing one can book on it. */
export const thingOn = (s: S, c: Calendar) => (PLAIN.test(c.name.trim()) ? s.products.find((p) => p.kind === 'service' && p.price > 0 && (p.minutes ?? 0) > 0)?.name : undefined) ?? c.name.replace(/^First (visit|talk)s$/, 'First $1').replace(/^(\w+)ings$/, '$1ing').replace(/^Client visits$/, 'Visit').replace(/^Calls with (\w+)s$/, 'Call with a $1');

/* ── free hours ── */
/** Three hours that are really open: on three days of this week, or all on the day he named. */
export function threeFree(s: S, c: Calendar, day?: number, minutes?: number): Opening[] {
  const l = openings(s, c, { from: day ?? Date.now(), days: day ? 0 : 7, lead: 45, step: 30, minutes }), days = [...new Set(l.map((o) => startOfDay(o.start)))], want = [840, 660, 600], out: Opening[] = [];
  for (let i = 0; out.length < 3 && i < 12; i++) { const d = days[i % days.length], o = l.filter((x) => startOfDay(x.start) === d && !out.some((y) => Math.abs(y.start - x.start) < 5400_000)).sort((a, b) => Math.abs(minuteOf(a.start) - want[out.length]) - Math.abs(minuteOf(b.start) - want[out.length]))[0]; if (o) out.push(o); if (!days.length) break; }
  return out.sort((a, b) => a.start - b.start);
}
/** What that person has on that day already, in minutes: for the small bar of the day. */
export function busyOn(s: Pick<S, 'appointments' | 'visits'>, day: number, userId?: ID, but?: ID): [number, number][] {
  const k = dayKey(day), l = [...s.appointments.filter((a) => a.id !== but && a.status !== 'cancelled' && (!userId || isThere(a, userId)) && dayKey(a.startTime) === k).map((a) => [a.startTime, a.endTime]), ...s.visits.filter((v) => !v.anytime && v.status !== 'cancelled' && v.status !== 'invalid' && (!userId || v.userIds.includes(userId)) && dayKey(v.start) === k).map((v) => [v.start, v.end])];
  return l.map(([a, b]): [number, number] => [minuteOf(+new Date(a)), Math.max(minuteOf(+new Date(a)) + 15, minuteOf(+new Date(b)))]).sort((x, y) => x[0] - y[0]);
}
/** Somebody who waits and has no hour yet: the one with the most to win. */
export function needsHour(s: S): Contact {
  const has = new Set(s.appointments.filter((a) => a.status === 'confirmed' && +new Date(a.startTime) > Date.now()).map((a) => a.contactId)), l = [...waiting(s), ...s.opportunities.filter((o) => o.status === 'open')].map((o) => s.contacts.find((c) => c.id === o.contactId)).filter((c): c is Contact => !!c && !c.dnd && !!c.lastName); return l.find((c) => !has.has(c.id)) ?? s.contacts.find((c) => !c.dnd && !!c.lastName && !has.has(c.id)) ?? l[0] ?? s.contacts[0];
}
/* ── a whole day ── */
/** Everybody who has an hour on that day and can be moved. A class stays. */
export const onDay = (s: Pick<S, 'appointments' | 'calendars' | 'contacts'>, day: number, now = Date.now()): Appointment[] => { const k = dayKey(day), klass = new Set(s.calendars.filter((c) => kindOf(c) === 'class').map((c) => c.id)); return s.appointments.filter((a) => a.status === 'confirmed' && !a.blocked && !klass.has(a.calendarId) && dayKey(a.startTime) === k && +new Date(a.startTime) > now && s.contacts.some((c) => c.id === a.contactId)); };
/** Is there room for all of them on that day, one after the other, at about their own hour? A dinner never goes to three in the afternoon. */
export function allFit(s: S, l: Appointment[], day: number): boolean { let d: S = s; for (const a of l) { const o = roomOn(d, a, day); if (!o || Math.abs(minuteOf(o.start) - minuteOf(+new Date(a.startTime))) > 90) return false; d = { ...d, appointments: d.appointments.map((x) => (x.id === a.id ? { ...x, startTime: new Date(o.start).toISOString(), endTime: new Date(o.end).toISOString(), userId: o.userId ?? x.userId } : x)) }; } return true; }
/** Two or three other days where all of them have room, the emptiest of the coming ones. Never a Friday: it's short. The day he said stands there too. */
export const otherDays = (s: S, l: Appointment[], day: number, said?: number, most = 3): number[] => {
  const ok = (d: number) => dayKey(d) !== dayKey(day) && allFit(s, l, d), days = Array.from({ length: 8 }, (_, i) => workday(i + 1)).filter((d) => new Date(d).getDay() !== 5 && ok(d)).map((d, i) => ({ d, n: onDay(s, d).length * 2 + i })).sort((a, b) => a.n - b.n).map((x) => x.d), his = said && ok(said) ? startOfDay(said) : undefined;
  return [...(his ? [his] : []), ...days.filter((d) => dayKey(d) !== (his && dayKey(his)))].slice(0, most).sort((a, b) => a - b);
};
/** What a judge, an inspector or a truck decided isn't moved by a text. */
const FIXED = /closing|inspection|adjuster|hearing|court|judge|inspector|truck|delivery|party|engagement|birthday|anniversary|lunch|dinner|open house|conference|town looks|gets the key|gives back/i;
/** The day it's about: the one he said, else the next one with three or four in it. A week with fewer gets a full day of people who wait for an hour. */
export function dayToMove(get: () => S, said?: number, where?: number): { day: number; ids: ID[]; to: number[] } {
  const s = get(), full = (day: number) => { const l = onDay(s, day), to = l.length ? otherDays(s, l, day, where) : []; return { day, ids: l.map((a) => a.id), to, l }; }; if (said) { const x = full(said); if (x.ids.length && x.to.length) return x; }
  const days = Array.from({ length: 12 }, (_, i) => workday(i + 1)).filter((d) => new Date(d).getDay() !== 5), all = days.map((d, i) => ({ d, i, l: onDay(s, d) })).filter((x) => x.l.length >= 3 && x.l.length <= 5 && !x.l.some((v) => FIXED.test(v.title))).sort((a, b) => Math.abs(a.l.length - 4) + a.i * 0.4 - (Math.abs(b.l.length - 4) + b.i * 0.4));
  for (const x of all) { const f = full(x.d); if (f.to.length > 1) return f; }
  // too quiet a week: the ones who wait for an hour have one on the same day
  const c = forCustomers(s), who = [...waiting(s), ...s.opportunities.filter((o) => o.status === 'open')].map((o) => o.contactId).filter((id, i, a) => a.indexOf(id) === i && s.contacts.some((p) => p.id === id && !p.dnd));
  const fill = (day: number) => {
    const has = onDay(s, day), had = new Set(has.map((a) => a.contactId)), free = openings(s, c, { from: day, days: 0, step: 30 }), can = who.filter((id) => !had.has(id)), l: { calendarId: ID; contactId: ID; start: number; title: string }[] = []; let last = 0;
    for (const m of [570, 660, 780, 870, 960]) { if (l.length + had.size >= 4) break; const o = free.filter((x) => x.start >= last).sort((a, b) => Math.abs(minuteOf(a.start) - m) - Math.abs(minuteOf(b.start) - m))[0], id = can[l.length]; if (!o || !id || has.some((a) => Math.abs(+new Date(a.startTime) - o.start) < 36e5)) continue; l.push({ calendarId: c.id, contactId: id, start: o.start, title: aboutHim(s, c, id) }); last = o.end; }
    const then = { ...s, appointments: [...s.appointments, ...asBooked(s, l)] }; return { day, l, n: onDay(then, day).length, to: otherDays(then, onDay(then, day), day, where).length };
  };
  const all4 = [...days].filter((d) => onDay(s, d).length < 4 && !onDay(s, d).some((a) => FIXED.test(a.title))).sort((a, b) => onDay(s, b).length - onDay(s, a).length || a - b); let best: ReturnType<typeof fill> | undefined; for (const d of all4.length ? all4 : days) { const f = fill(d); if (!best || Math.min(3, f.n) * 10 + f.to > Math.min(3, best.n) * 10 + best.to) best = f; if (f.n >= 3 && f.to > 1) break; }
  get().bookedBefore(best!.l); const n = get(), now = onDay(n, best!.day); return { day: best!.day, ids: now.map((a) => a.id), to: otherDays(n, now, best!.day, where) };
}
export const hourWords = (t: number | string) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
export const dayWords = (t: number | string) => new Date(t).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
/** "Today", "Tomorrow", "Mon, Jan 4" */
export const dayNear = (t: number) => { const n = Math.round((startOfDay(t) - startOfDay(Date.now())) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : dayWords(t); };

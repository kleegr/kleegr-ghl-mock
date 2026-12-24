/** Which times the booking page offers: the settings of field services say how, the calendar and the field schedule say when. */
import type { ID } from '@/types';
import { useStore, type StoreState } from '@/store/useStore';
import { addDays, at, dayKey, MIN, minuteOf, startOfDay } from '@/data/hours';
import { does, findTimes, isCrew } from '@/store/fieldMath';
import { rulesOf, windowWords } from '@/store/fieldRules';

/** One thing to pick. start = when the visit begins, until = the end of the window he sees, day = only the date is his. */
export interface Offer { start: number; userId?: ID; until?: number; from?: number }
/** Somebody goes out for it: then it lands on the field schedule, otherwise on the calendar. */
/** A kitchen can't be booked for a Tuesday. What takes days and costs thousands starts with a first look: an hour, no charge. */
export const lookFirst = (x?: { price: number; minutes?: number }) => !!x && (x.minutes ?? 0) >= 480 && x.price >= 2500;
export const goesOut = (s: StoreState, serviceId?: ID) => s.users.some((u) => isCrew(u) && does(u, serviceId ? [serviceId] : []));

/** Every start that's free, with who comes. */
function starts(s: StoreState, minutes: number, serviceId?: ID): Offer[] {
  const r = rulesOf(s);
  if (goesOut(s, serviceId)) { const seen = new Map<number, Offer>(); for (const x of findTimes(s, { minutes, serviceIds: serviceId ? [serviceId] : [], days: r.bookAhead + 1 })) if (!seen.has(x.start)) seen.set(x.start, { start: x.start, userId: x.userId }); return [...seen.values()]; }
  const out: Offer[] = [], soon = Date.now() + r.lead * MIN, takers = Math.max(1, s.users.filter((u) => u.field).length);
  for (let i = 0; i <= r.bookAhead; i++) { const d = addDays(startOfDay(Date.now()), i), h = s.account.hours[new Date(d).getDay()]; if (!h) continue; const busy = s.appointments.filter((a) => a.status !== 'cancelled' && dayKey(a.startTime) === dayKey(d)); for (let m = h[0]; m + minutes <= h[1]; m += r.step) { const t = at(d, m); if (t > soon && busy.filter((a) => +new Date(a.startTime) < t + minutes * MIN && +new Date(a.endTime) > t).length < takers) out.push({ start: t }); } }
  return out;
}
/** What he can pick: a time, a window with room in it, or a day. */
export function offers(minutes: number, serviceId?: ID): Offer[] {
  const s = useStore.getState(), r = rulesOf(s), all = starts(s, minutes, serviceId); if (r.pick === 'time') return all; const out = new Map<string, Offer>();
  for (const x of all) {
    const day = dayKey(x.start), m = minuteOf(x.start); if (r.pick === 'date') { if (!out.has(day)) out.set(day, x); continue; }
    for (const [from, to] of r.windows) { const k = `${day}_${from}`; if (m >= from && m < to && !out.has(k)) out.set(k, { ...x, from: at(startOfDay(x.start), from), until: at(startOfDay(x.start), to) }); }
  }
  return [...out.values()].sort((a, b) => a.start - b.start || (a.from ?? 0) - (b.from ?? 0));
}
export const openTimes = (minutes: number, serviceId?: ID): number[] => offers(minutes, serviceId).map((x) => x.start);

const time = (t: number) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
/** On its button: "9:00 AM", "9 AM – 12 PM". */
export const offerWords = (x: Offer) => (x.until && x.from ? windowWords([minuteOf(x.from), minuteOf(x.from) + (x.until - x.from) / MIN]) : time(x.start));

/** What the booking page offers: the services and the calendars, and for each one the times that are really open. */
import type { Calendar, ID, Product } from '@/types';
import { useStore, type StoreState } from '@/store/useStore';
import { at, dayKey, MIN, minuteOf, startOfDay } from '@/data/hours';
import { does, findTimes, inArea, isCrew } from '@/store/fieldMath';
import { TOWNS } from '@/data/people';
import { bookSpan, rulesOf, windowWords } from '@/store/fieldRules';
import { kindOf, minutesOf, openings, slugOf } from '@/store/calendars';
import { useRules } from '../calendars/more';

/** One thing to pick. start = when the visit begins, until = the end of the window he sees, day = only the date is his. left, of = the places of a class. */
export interface Offer { start: number; userId?: ID; until?: number; from?: number; left?: number; of?: number }
/** What he comes for. */
export interface Thing {
  id: ID; name: string; minutes: number; line?: string; service?: Product;
  /** Where it's booked. None = somebody goes out: the field schedule. */
  calendar?: Calendar;
  /** The calendar says how it's booked, not the settings of field services. */
  own?: boolean;
  /** Only the first look is booked, see `lookFirst`. */
  look?: boolean;
  /** Which of its sizes: then the name, the price and the length are those of the size. */
  size?: ID;
}
/** A kitchen can't be booked for a Tuesday. What takes days and costs thousands starts with a first look: an hour, no charge. */
export const lookFirst = (x?: { price: number; minutes?: number }) => !!x && (x.minutes ?? 0) >= 480 && x.price >= 2500;
/** What it's called where it's written down. */
export const titleOf = (t: Thing) => (t.look ? `First look, ${t.name.toLowerCase()}` : t.name);

/** Somebody goes out for it: then it lands on the field schedule, otherwise on the calendar. */
export const goesOut = (s: Pick<StoreState, 'users'>, serviceId?: ID) => s.users.some((u) => isCrew(u) && does(u, serviceId ? [serviceId] : []));
/** "Fittings" and "Fitting" are the same word. */
const words = (w: string) => new Set(w.toLowerCase().split(/[^a-z]+/).map((x) => x.replace(/ies$/, 'y').replace(/s$/, '')).filter((x) => x.length > 2 && !/^(and|with|the|for|new|one|our|your)$/.test(x)));

/** The calendar a service is booked on: the one that has it on its list, otherwise the one that sounds like it, otherwise the first. */
function placeOf(s: StoreState, p: Product): Pick<Thing, 'calendar' | 'own'> {
  const open = s.calendars.filter((c) => !c.off), mine = open.find((c) => kindOf(c) === 'service' && c.serviceIds?.includes(p.id)) ?? (goesOut(s, p.id) ? undefined : open.find((c) => kindOf(c) === 'service' && !c.serviceIds)); if (mine) return { calendar: mine, own: true };
  if (goesOut(s, p.id)) return {}; const plain = open.filter((c) => kindOf(c) !== 'class' && kindOf(c) !== 'service');
  const mineToo = words(p.name), near = plain.map((c) => ({ c, n: [...words(c.name.replace(/ with .*/i, ''))].filter((w) => mineToo.has(w)).length })).sort((a, b) => b.n - a.n)[0];
  return { calendar: near?.n ? near.c : plain[0] ?? s.calendars[0] };
}
const asThing = (s: StoreState, p: Product, on?: Calendar): Thing => { const at = on ? { calendar: on, own: true } : placeOf(s, p); const look = lookFirst(p); return { id: p.id, name: p.name, service: p, ...at, look, minutes: look ? 60 : at.own ? p.minutes || 30 : Math.min(at.calendar ? 180 : 480, p.minutes || (at.calendar ? minutesOf(at.calendar) : 45)) }; };
const ofCalendar = (c: Calendar): Thing => ({ id: c.id, name: c.name, minutes: minutesOf(c), line: c.about, calendar: c, own: true });

/** `/book/first-talk`: the page of one calendar. */
export const calendarAt = (s: Pick<StoreState, 'calendars'>, slug?: string) => (slug ? s.calendars.find((c) => slugOf(c) === slug.toLowerCase()) : undefined);
/** `/book?service=drain-cleaning`: that one is picked already. */
export const named = (p: { name: string }, slug?: string | null) => !!slug && p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === slug.toLowerCase();
/** The same thing in one of its sizes. */
export function sized(t: Thing, id?: ID): Thing { const z = t.look ? undefined : t.service?.sizes?.find((x) => x.id === id) ?? t.service?.sizes?.[0]; return z && t.service ? { ...t, size: z.id, name: `${t.name}, ${z.name.toLowerCase()}`, minutes: z.minutes ?? t.minutes, service: { ...t.service, name: `${t.service.name}, ${z.name.toLowerCase()}`, price: z.price, minutes: z.minutes ?? t.service.minutes } } : t; }
/** The address he wrote lies outside of every service area. When we don't know the place, nothing is said about it. */
export function outsideOf(s: StoreState, words?: string): boolean {
  const w = words?.toLowerCase().trim(); if (!w || !s.areas.length) return false; const zip = w.match(/\b\d{5}\b(?!.*\b\d{5}\b)/)?.[0], t = TOWNS.find((x) => w.includes(x[0].toLowerCase())) ?? TOWNS.find((x) => x[1] === zip);
  return t ? !s.areas.some((a) => inArea(a, { town: t[0], zip: zip ?? t[1], spot: { x: t[2], y: t[3] } })) : !!zip && !s.areas.some((a) => a.zips?.includes(zip));
}
/** Everything that can be booked on this page. */
export function thingsOn(s: StoreState, c?: Calendar, service?: string | null): Thing[] {
  const hide = rulesOf(s).page.hide, services = s.products.filter((p) => p.kind === 'service');
  if (c) return c.off ? [] : kindOf(c) === 'service' ? services.filter((p) => !c.serviceIds || c.serviceIds.includes(p.id)).map((p) => asThing(s, p, c)) : [ofCalendar(c)];
  return [...services.filter((p) => !hide.includes(p.id)).filter((p, i) => i < 8 || named(p, service)).map((p) => asThing(s, p)), ...s.calendars.filter((x) => x.online && !x.off && kindOf(x) !== 'service').map(ofCalendar)];
}

/** Every start that's free, with who comes. */
function starts(s: StoreState, t: Thing, userId?: ID): Offer[] {
  const r = rulesOf(s), when = bookSpan(r);
  if (!t.calendar) { const seen = new Map<number, Offer>(); for (const x of findTimes(s, { minutes: t.minutes, serviceIds: t.service ? [t.service.id] : [], from: when.from, days: Math.min(when.days, Math.ceil((when.to - when.from) / 864e5)) })) if (x.start <= when.to && !seen.has(x.start)) seen.set(x.start, { start: x.start, userId: x.userId }); return [...seen.values()]; }
  return openings(s, t.calendar, { minutes: t.minutes, serviceId: t.service?.id, userId, days: t.own ? t.calendar.ahead ?? r.bookAhead : when.days, step: r.step, lead: r.lead, full: true, shown: true }).filter((o) => t.own || !r.bookDates || (o.start >= when.from && o.start <= when.to)).map((o) => ({ start: o.start, userId: o.userId, left: o.left, of: o.of }));
}
/** What he can pick: a time, a window with room in it, or a day. */
export function offers(t: Thing, userId?: ID): Offer[] {
  const s = useStore.getState(), r = rulesOf(s), all = starts(s, t, userId); if (t.own || r.pick === 'time') return all; const out = new Map<string, Offer>();
  for (const x of all) {
    const day = dayKey(x.start), m = minuteOf(x.start); if (r.pick === 'date') { if (!out.has(day)) out.set(day, x); continue; }
    for (const [from, to] of r.windows) { const k = `${day}_${from}`; if (m >= from && m < to && !out.has(k)) out.set(k, { ...x, from: at(startOfDay(x.start), from), until: at(startOfDay(x.start), to) }); }
  }
  return [...out.values()].sort((a, b) => a.start - b.start || (a.from ?? 0) - (b.from ?? 0));
}

/** "1:00 PM", or "13:00" when the calendar preferences say so. */
export const time = (t: number) => (useRules.getState().clock === '24' ? `${String(new Date(t).getHours()).padStart(2, '0')}:${String(new Date(t).getMinutes()).padStart(2, '0')}` : new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }));
/** On its button: "9:00 AM", "9 AM – 12 PM". */
export const offerWords = (x: Offer) => (x.until && x.from ? windowWords([minuteOf(x.from), minuteOf(x.from) + (x.until - x.from) / MIN]) : time(x.start));

/** Renting out: is it free, what does it come to, who has it. The page, the customer's page, the calendar and the assistant all ask here. */
import type { Extra, Rental, Rented } from '@/data/more/book';
import { addDays, at, DAY, dayKey, HOUR, minuteOf, startOfDay } from '@/data/hours';
import type { ID } from '@/types';
import { nowIso, usd } from './base';
import { useStore, type StoreState } from './useStore';
import { rests } from './calendars';

type S = Pick<StoreState, 'rentals' | 'rented' | 'extras' | 'rentalFees' | 'account' | 'prefs'>;
const S = () => useStore.getState(), cents = (n: number) => Math.round(n * 100) / 100, plain = (n: number) => usd(n).replace(/\.00$/, '');
export const live = (r: Pick<Rented, 'status'>) => r.status !== 'cancelled' && r.status !== 'back';
/** Minutes nobody gets it after somebody had it: to clean it, to look at it. */
export const between = (s: Pick<S, 'prefs'>) => { const v = String(s.prefs.find((p) => p.id === 'rent.between')?.value ?? '30 minutes'); return /none/i.test(v) ? 0 : /hour/i.test(v) ? parseInt(v, 10) * 60 : parseInt(v, 10) || 30; };
/** How many of it are free then. Below nothing never. */
export function leftOf(s: S, r: Rental, start: number, end: number, except?: ID): number {
  const gap = r.per === 'hour' ? between(s) * 6e4 : 0, n = s.rented.filter((x) => x.rentalId === r.id && x.id !== except && x.status !== 'cancelled' && x.status !== 'back' && +new Date(x.start) < end + gap && +new Date(x.end) + gap > start).length;
  return Math.max(0, r.count - n);
}
/** From when to when, for a day, an hour and how long. By the day it's taken at nine and comes back in the morning; what would end on Shabbos comes back on Sunday. */
export function spanOf(r: Pick<Rental, 'per'>, day: number, minute: number, long: number): { start: number; end: number } {
  if (r.per === 'hour') { const start = at(day, minute); return { start, end: start + long * HOUR }; }
  let last = addDays(startOfDay(day), long); if (new Date(last).getDay() === 6) last = addDays(last, 1); return { start: at(day, 540), end: at(last, 600) };
}
/** Can it be had then? The reason when not. */
export function whyNot(s: S, r: Rental, start: number, end: number, except?: ID): string | undefined {
  if (!r.on) return `${r.name} isn't given out right now`; if (end <= Date.now()) return 'That time is over'; const long = r.per === 'hour' ? (end - start) / HOUR : Math.round((startOfDay(end) - startOfDay(start)) / DAY); if (long < r.least) return `At least ${howLong(r, r.least)}`;
  if (rests(start, r.per === 'hour' ? end : start)) return "We're closed then"; const h = s.account.hours[new Date(start).getDay()]; if (r.per === 'day' && (!h || minuteOf(start) < h[0])) return "We're closed then";
  if (!leftOf(s, r, start, end, except)) return r.count > 1 ? `All ${r.count} are out then` : 'Somebody has it then'; return undefined;
}
export const howLong = (r: Pick<Rental, 'per'>, n: number) => `${n % 1 ? n.toFixed(1) : n} ${r.per}${n === 1 ? '' : 's'}`;
export const priceWords = (r: Rental) => `${plain(r.price)} ${r.per === 'hour' ? 'an hour' : 'a day'}`;
export interface Sum { lines: { name: string; qty?: number; unitPrice: number }[]; total: number; hold: number }
/** What it comes to: the time, what goes with it, what's put on by itself. */
export function sumOf(s: Pick<S, 'extras' | 'rentalFees'>, r: Rental, long: number, extras: ID[]): Sum {
  const l: Sum['lines'] = [{ name: `${r.name}, ${howLong(r, long)}`, unitPrice: cents(r.price * long) }]; for (const e of s.extras.filter((x) => extras.includes(x.id))) l.push({ name: e.name, unitPrice: cents(e.price * (e.per === 'hour' && r.per === 'hour' ? long : 1)) });
  const so = l.reduce((n, x) => n + x.unitPrice, 0); for (const f of s.rentalFees.filter((x) => x.on)) l.push({ name: f.percent ? `${f.name}, ${f.amount}%` : f.name, unitPrice: cents(f.percent ? (so * f.amount) / 100 : f.amount) }); return { lines: l, total: cents(l.reduce((n, x) => n + x.unitPrice, 0)), hold: r.hold };
}
export const longOf = (r: Pick<Rental, 'per'>, x: Pick<Rented, 'start' | 'end'>) => (r.per === 'hour' ? Math.round(((+new Date(x.end) - +new Date(x.start)) / HOUR) * 2) / 2 : Math.max(1, Math.round((startOfDay(+new Date(x.end)) - startOfDay(+new Date(x.start))) / DAY)));
export const whenRent = (r: Pick<Rental, 'per'> | undefined, x: Pick<Rented, 'start' | 'end'>) => { const d = (t: string) => new Date(t).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), h = (t: string) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', ''); return r?.per === 'hour' ? `${d(x.start)}, ${h(x.start)} to ${h(x.end)}` : `${d(x.start)} to ${d(x.end)}`; };

/** Somebody takes it: it stands on the calendar, the bill is written, and he gets a text. Nothing when it isn't free. */
export function rentOut(x: { rentalId: ID; contactId: ID; start: number; end: number; extras?: ID[]; online?: boolean; paid?: boolean }): Rented | undefined {
  const s = S(), r = s.rentals.find((q) => q.id === x.rentalId), c = s.contacts.find((q) => q.id === x.contactId); if (!r || !c || whyNot(s, r, x.start, x.end)) return undefined;
  const start = new Date(x.start).toISOString(), end = new Date(x.end).toISOString(), extras = (x.extras ?? []).filter((e) => r.extras.includes(e)), sum = sumOf(s, r, longOf(r, { start, end }), extras);
  const v = s.addInvoice({ contactId: c.id, name: `${r.name}, ${whenRent(r, { start, end })}`, items: sum.lines, status: 'sent', dueInDays: 0, note: r.hold ? `${plain(r.hold)} is held on the card and goes back when it comes back whole.` : undefined });
  const made = S().addTo('rented', { rentalId: r.id, contactId: c.id, start, end, extras, total: sum.total, status: 'booked', invoiceId: v.id, online: x.online, at: nowIso() }); if (x.paid) S().payInvoice(v.id, 'card');
  S().tell({ type: 'appointment', title: `${r.name} is taken`, body: `${c.firstName} ${c.lastName}`.trim() + `, ${whenRent(r, made)}`, link: '/calendars?tab=rentals' }); S().write(c.id, `Hi ${c.firstName || c.lastName}, ${r.name.replace(/^The /, 'the ')} is yours: ${whenRent(r, made)}. ${plain(sum.total)}${x.paid ? ', paid. Thank you!' : ''}`, { auto: 'Rental booked' });
  return made;
}
/** It went out, it came back, or it's called off. */
export function setRented(id: ID, status: Rented['status']): void {
  const s = S(), x = s.rented.find((q) => q.id === id), r = s.rentals.find((q) => q.id === x?.rentalId), c = s.contacts.find((q) => q.id === x?.contactId); if (!x || x.status === status) return; s.changeIn('rented', id, { status });
  if (status === 'back' && r?.hold && c) s.write(c.id, `Thank you ${c.firstName || c.lastName}, ${r.name.replace(/^The /, 'the ')} is back. The ${plain(r.hold)} we held on your card is free again.`, { auto: 'Rental came back' });
  if (status === 'cancelled') { const v = s.invoices.find((q) => q.id === x.invoiceId); if (v && v.status !== 'paid') useStore.setState((q) => ({ invoices: q.invoices.map((y) => (y.id === v.id ? { ...y, status: 'draft' as const, voidAt: nowIso() } : y)) })); }
}
/** The next hours one can have it, one a day at most. */
export function nextFree(s: S, r: Rental, long: number, from = Date.now(), n = 3): { start: number; end: number }[] {
  const out: { start: number; end: number }[] = []; for (let i = 0; i < 40 && out.length < n; i++) { const day = addDays(startOfDay(from), i); for (const m of r.per === 'day' ? [540] : [600, 660, 720, 780, 840, 900, 960, 1080, 1140]) { const q = spanOf(r, day, m, long); if (q.start > Date.now() && !whyNot(s, r, q.start, q.end)) { out.push(q); break; } } } return out;
}
export const extrasOf = (s: Pick<S, 'extras'>, r: Rental): Extra[] => s.extras.filter((e) => e.on && r.extras.includes(e.id));
export const sameDayAs = (iso: string, day: number) => dayKey(iso) === dayKey(day);

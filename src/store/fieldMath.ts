/** Counting for field services: drive times on the drawn map, what a job's status is, who's free when. Suggestions only, a person decides. */
import { dueOf, takings } from './money';
import type { Appointment, Contact, DemoData, ID, Job, JobStatus, ServiceArea, Spot, User, Visit } from '@/types';
import { addDays, at, dayKey, MIN, startOfDay } from '@/data/hours';
import { TOWNS } from '@/data/people';

import { rulesOf, type FieldRules } from './fieldRules';
export { PLAIN_RULES, rulesOf, VISIT_WORDS, type Checklist, type FieldRules } from './fieldRules';

type D = Pick<DemoData, 'users' | 'visits' | 'jobs' | 'contacts' | 'appointments' | 'areas' | 'account' | 'invoices' | 'products'> & { fieldRules?: FieldRules; demoRevision?: number };
export const km = (a?: Spot, b?: Spot) => (a && b ? Math.round(Math.hypot(a.x - b.x, a.y - b.y) * 4.6) / 10 : 6);
/** Minutes on the road, on 5. */
export const drive = (a?: Spot, b?: Spot) => (a && b && a.x === b.x && a.y === b.y ? 0 : Math.max(5, Math.round((km(a, b) * 1.5 + 4) / 5) * 5));

export const miles = (k: number) => Math.round(k * 0.6214 * 10) / 10;
/** One mile on the drawn map, in its own units. */
export const UNITS_PER_MILE = 1 / 0.6214 / 0.46;
/** The ZIP code of a place; without one, that of its town. */
export const zipOf = (c?: { town?: string; zip?: string }) => c?.zip?.trim().slice(0, 5) || TOWNS.find((t) => t[0] === c?.town)?.[1];
/** Does this area take in that place? By its list of ZIP codes, else by its circle, and by the town when there's no spot. */
export const inArea = (a: ServiceArea, c?: { spot?: Spot; town?: string; zip?: string }) => (a.zips?.length ? a.zips.includes(zipOf(c) ?? '') : c?.spot ? Math.hypot(a.spot.x - c.spot.x, a.spot.y - c.spot.y) <= a.radius * UNITS_PER_MILE : !!c?.town && a.towns.includes(c.town));
/** The towns that lie in it. */
export const townsOf = (a: ServiceArea) => TOWNS.filter((t) => inArea(a, { spot: { x: t[2], y: t[3] }, zip: t[1] })).map((t) => t[0]);
export const areaOf = (d: Pick<D, 'areas'>, c?: Contact) => d.areas.find((a) => inArea(a, c));
/** Who goes to that customer. Outside every area it's anybody, and the screen says so. */
const goesThere = (d: Pick<D, 'areas'>, c: Contact | undefined, id: ID) => { const l = c && (c.spot || c.town) ? d.areas.filter((a) => inArea(a, c)) : []; return !l.length || l.some((a) => a.userIds.includes(id)); };
/** The ZIP codes that are only his, when he goes to those and nowhere else. */
export const zipAreaOf = (d: Pick<D, 'areas'>, id: ID) => d.areas.find((a) => a.zips?.length && a.userIds.length === 1 && a.userIds[0] === id);
export const does = (u: User, services: ID[] = []) => !u.serviceIds?.length || services.every((s) => u.serviceIds!.includes(s));
export const servicesOf = (j?: Job): ID[] => (j?.lines ?? []).filter((l) => l.kind === 'service' && l.productId).map((l) => l.productId!);
export const isCrew = (u: User) => !!u.field && u.status !== 'disabled';
export const customerOf = (d: Pick<D, 'contacts' | 'jobs'>, v?: Visit) => { const id = d.jobs.find((j) => j.id === v?.jobId)?.contactId; return d.contacts.find((c) => c.id === id); };

export const jobTotal = (j: Job) => Math.round(j.lines.reduce((t, l) => t + l.qty * l.rate, 0) * 100) / 100;
/** What the total is made of. Tax comes on the invoice, only on what isn't free of it. */
export function breakdown(d: Pick<D, 'products'>, j: Job, rate = 0) {
  const of = (f: (l: Job['lines'][number]) => boolean) => Math.round(j.lines.filter(f).reduce((t, l) => t + l.qty * l.rate, 0) * 100) / 100, fee = (l: Job['lines'][number]) => !l.productId && /^travel fee/i.test(l.name), free = j.lines.every((l) => !l.rate || !!d.products.find((p) => p.id === l.productId)?.noTax);
  const total = jobTotal(j), tax = free ? 0 : Math.round(total * rate) / 100; return { services: of((l) => l.kind === 'service' && !fee(l)), products: of((l) => l.kind === 'product' && !fee(l)), travel: of(fee), total, tax, all: Math.round((total + tax) * 100) / 100 };
}
export const jobMinutes = (d: Pick<D, 'products'>, j: Job) => j.lines.reduce((t, l) => t + (l.kind === 'service' ? (l.minutes ?? d.products.find((p) => p.id === l.productId)?.minutes ?? 60) * l.qty : 0), 0) || 60;
export const over = (v: Visit) => v.status === 'completed' || v.status === 'noshow' || v.status === 'cancelled' || v.status === 'invalid';
/** More than the deposit from an online booking. */
const billed = (d: Pick<D, 'invoices'>, j: Job) => j.invoiceIds.some((id) => d.invoices.some((v) => v.id === id && !v.voidAt && !v.depositOf && !v.jobPart && !/^Deposit, /.test(v.name ?? '')));
/** What stands in the lists of jobs: not what a site visit hangs on. */
export const isJob = (j: Job) => !j.siteOf;
/** Nobody types it: the system works it out from the visits and the bills. */
export function jobStatus(d: Pick<D, 'visits' | 'invoices'>, j: Job): JobStatus {
  if (j.cancelled) return 'cancelled'; if (j.closed) return 'closed'; if (j.action) return 'action';
  const v = d.visits.filter((x) => x.jobId === j.id && x.status !== 'cancelled' && x.status !== 'invalid'); if (!v.length) return 'unscheduled';
  if (v.some((x) => x.status === 'onway' || x.status === 'checkedin')) return 'progress'; if (j.siteOf && v.every(over)) return 'closed'; if (v.every(over)) return v.some((x) => x.status === 'completed') ? (billed(d, j) ? 'closed' : 'ready') : 'action';
  return v.some((x) => x.status === 'completed') ? 'progress' : 'scheduled';
}
export const money = (d: Pick<D, 'invoices'>, j: Job) => { const l = d.invoices.filter((v) => j.invoiceIds.includes(v.id)), invoiced = l.reduce((t, v) => t + (v.voidAt ? 0 : v.total), 0), paid = takings(l).reduce((t, v) => t + v.total, 0); return { invoiced, paid, out: l.reduce((t, v) => t + (v.voidAt ? 0 : dueOf(v)), 0), left: Math.max(0, Math.round((jobTotal(j) - l.reduce((t, v) => t + (v.voidAt ? 0 : v.total - (v.tax || 0)), 0)) * 100) / 100) }; };

export interface Stop { visit: Visit; job?: Job; contact?: Contact; driveBefore: number; kmBefore: number; leave: number; start: number; end: number }
export const live = (v: Visit) => v.status !== 'cancelled' && v.status !== 'invalid';
export const visitsOn = (d: Pick<D, 'visits'>, day: number, userId?: ID) => { const k = dayKey(day); return d.visits.filter((v) => live(v) && dayKey(v.start) === k && (!userId || v.userIds.includes(userId))).sort((a, b) => +new Date(a.start) - +new Date(b.start)); };
/** How full his day, week or month is, when he has a most. */
export function load(d: Pick<D, 'visits'>, u: User | undefined, t: number, except?: ID): { has: number; most: number; per: NonNullable<User['limit']>['per']; full: boolean } | undefined {
  if (!u?.limit) return undefined; const { n, per } = u.limit, day = startOfDay(t), x = new Date(day), from = per === 'day' ? day : per === 'week' ? addDays(day, -x.getDay()) : +new Date(x.getFullYear(), x.getMonth(), 1), to = per === 'day' ? addDays(day, 1) : per === 'week' ? addDays(from, 7) : +new Date(x.getFullYear(), x.getMonth() + 1, 1);
  const has = d.visits.filter((v) => v.id !== except && live(v) && v.userIds.includes(u.id) && +new Date(v.start) >= from && +new Date(v.start) < to).length; return { has, most: n, per, full: has >= n };
}
/** One person's day in order, with the drive to each stop. */
export function dayRoute(d: D, user: User, day: number, order?: Visit[]): { stops: Stop[]; drive: number; km: number; home: number; back: number } {
  let from = user.home, sum = 0, way = 0; const stops = (order ?? visitsOn(d, day, user.id)).map((visit): Stop => { const job = d.jobs.find((j) => j.id === visit.jobId), contact = d.contacts.find((c) => c.id === job?.contactId), m = drive(from, contact?.spot), k = km(from, contact?.spot), start = +new Date(visit.start); from = contact?.spot ?? from; sum += m; way += k; return { visit, job, contact, driveBefore: m, kmBefore: k, leave: start - (m + (areaOf(d, contact)?.before ?? 0)) * MIN, start, end: +new Date(visit.end) }; });
  const last = user.ends ?? user.home, back = stops.length ? drive(from, last) : 0; return { stops, drive: sum + back, km: Math.round((way + (stops.length ? km(from, last) : 0)) * 10) / 10, home: stops.length ? stops[stops.length - 1].end + back * MIN : 0, back };
}

export interface Busy { s: number; e: number; at?: Spot; visit?: Visit; appointment?: Appointment }
/** What stands in one person's day: visits, and the hours that are closed or taken on the other calendar. */
export function busyOn(d: D, userId: ID, day: number, except?: ID): Busy[] {
  return [
    ...visitsOn(d, day, userId).filter((v) => v.id !== except && !v.anytime).map((v): Busy => ({ s: +new Date(v.start), e: +new Date(v.end), at: customerOf(d, v)?.spot, visit: v })),
    ...d.appointments.filter((a) => (a.userId === userId || a.withIds?.includes(userId)) && a.status !== 'cancelled' && dayKey(a.startTime) === dayKey(day)).map((a): Busy => ({ s: +new Date(a.startTime), e: +new Date(a.endTime), appointment: a })),
  ].sort((a, b) => a.s - b.s);
}
/** What this person already has at that hour. */
export const clash = (d: D, userId: ID, start: number, end: number, except?: ID) => busyOn(d, userId, start, except).find((b) => b.s < end && b.e > start);
/** Why nobody can start then: closed that day, too early, too late. '' = it's open. */
export function closed(d: Pick<D, 'account'>, start: number, end: number): string {
  const h = d.account.hours[new Date(start).getDay()], name = new Date(start).toLocaleDateString('en-US', { weekday: 'long' }), clock = (m: number) => new Date(at(startOfDay(start), m)).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  if (!h) return `${name} is closed.`; if (start < at(startOfDay(start), h[0])) return `${name} starts at ${clock(h[0])}.`; if (end > at(startOfDay(start), h[1])) return `${name} is only until ${clock(h[1])}.`; return '';
}

/** The drive there, when it fits between what stands before and after. */
function room(u: User, busy: Busy[], s: number, e: number, to?: Spot, road = true, /** what that area wants besides the drive */ extra = 0): number | undefined {
  if (busy.some((b) => b.s < e && b.e > s)) return undefined; const before = [...busy].reverse().find((b) => b.e <= s), after = busy.find((b) => b.s >= s), way = drive(before?.at ?? u.home, to);
  return road && ((before && before.e + (way + extra) * MIN > s) || (after && e + drive(to, after.at) * MIN > after.s)) ? undefined : way;
}

export interface Slot { userId: ID; start: number; end: number; drive: number; best?: boolean; earliest?: boolean }
/** Who does this work, serves that town, works then and is free, with the drive from the stop before counted in. */
export function findTimes(d: D, q: { minutes: number; contactId?: ID; serviceIds?: ID[]; from?: number; days?: number; userIds?: ID[]; part?: 'any' | 'morning' | 'afternoon'; except?: ID }): Slot[] {
  const who = d.contacts.find((c) => c.id === q.contactId), to = who?.spot, out: Slot[] = [], now = Date.now(), first = startOfDay(q.from ?? now), rules = rulesOf(d);
  const crew = d.users.filter((u) => isCrew(u) && (!q.userIds?.length || q.userIds.includes(u.id)) && does(u, q.serviceIds) && goesThere(d, who, u.id)), extra = areaOf(d, who)?.before ?? 0;
  for (let i = 0; i < (q.days ?? rules.ahead); i++) {
    const day = addDays(first, i), h = d.account.hours[new Date(day).getDay()]; if (!h) continue;
    for (const u of crew) {
      if (u.daysOff?.includes(dayKey(day)) || load(d, u, day, q.except)?.full) continue;
      const busy = busyOn(d, u.id, day, q.except);
      for (let m = h[0]; m + q.minutes <= h[1]; m += rules.step) {
        const s = at(day, m), e = s + q.minutes * MIN; if (s < now + rules.lead * MIN) continue; if (q.part === 'morning' && m >= 720) continue; if (q.part === 'afternoon' && m < 720) continue;
        const way = room(u, busy, s, e, to, rules.travel, extra); if (way !== undefined) out.push({ userId: u.id, start: s, end: e, drive: way });
      }
    }
  }
  out.sort((a, b) => a.start - b.start || a.drive - b.drive); if (!out.length) return out;
  const day1 = dayKey(out[0].start), near = out.filter((x) => x.start - out[0].start < 3 * 864e5), best = near.reduce((a, b) => (b.drive + (dayKey(b.start) === day1 ? 0 : 6) < a.drive + (dayKey(a.start) === day1 ? 0 : 6) ? b : a)); best.best = true; out[0].earliest = true; return out;
}

export interface Plan { userId: ID; day: number; moves: { visitId: ID; start: number; end: number; was: number }[]; before: { drive: number; km: number; home: number }; after: { drive: number; km: number; home: number }; review: ID[] }
/** The shortest way round for one person and one day. Locked visits keep their hour. */
export function bestRoute(d: D, user: User, day: number, unlocked: ID[]): Plan {
  const old = dayRoute(d, user, day), h = d.account.hours[new Date(day).getDay()] ?? [540, 1080], open = at(startOfDay(day), h[0]), shut = at(startOfDay(day), h[1]);
  const free = old.stops.filter((s) => unlocked.includes(s.visit.id) && s.visit.status === 'pending' && s.visit.userIds.length < 2), fixed = old.stops.filter((s) => !free.includes(s)); let best: { order: Stop[]; starts: number[]; drive: number } | null = null; const review: ID[] = [];
  const soon = Math.ceil((Date.now() + 10 * MIN) / (15 * MIN)) * 15 * MIN;
  const times = (order: Stop[]) => { let t = open, from = user.home, road = 0; const starts: number[] = []; for (const s of order) { const m = drive(from, s.contact?.spot); road += m; let start = Math.ceil((t + (starts.length ? m * MIN : 0)) / (15 * MIN)) * 15 * MIN; if (fixed.includes(s)) { if (start > s.start) return null; start = s.start; } else start = Math.max(start, soon); starts.push(start); t = start + (s.end - s.start); from = s.contact?.spot ?? from; } if (t > shut) return null; return { starts, drive: road + drive(from, user.ends ?? user.home) }; };
  const walk = (done: Stop[], left: Stop[]) => { if (!left.length) { const r = times(done); if (r && (!best || r.drive < best.drive)) best = { order: done, ...r }; return; } for (const s of left) if (!(fixed.includes(s) && left.some((x) => fixed.includes(x) && x.start < s.start))) walk([...done, s], left.filter((x) => x !== s)); };
  walk([], old.stops.slice(0, 7)); const b = best as { order: Stop[]; starts: number[]; drive: number } | null; const was = { drive: old.drive, km: old.km, home: old.home }; if (!b) return { userId: user.id, day, moves: [], before: was, after: was, review: free.map((s) => s.visit.id) };
  const next = b.order.map((s, i) => ({ ...s.visit, start: new Date(b.starts[i]).toISOString(), end: new Date(b.starts[i] + s.end - s.start).toISOString() })), r = dayRoute(d, user, day, next);
  return { userId: user.id, day, moves: b.order.map((s, i) => ({ visitId: s.visit.id, start: b.starts[i], end: b.starts[i] + s.end - s.start, was: s.start })).filter((m) => m.start !== m.was), before: was, after: { drive: r.drive, km: r.km, home: r.home }, review };
}
/** Somebody isn't coming that day: for each visit, who else could take it, or when else. */
export function coverFor(d: D, userId: ID, day: number): { visitId: ID; slot?: Slot; sameDay: boolean }[] {
  const taken: Visit[] = []; return visitsOn(d, day, userId).filter((v) => v.status === 'pending' || v.status === 'onway').map((v) => {
    const job = d.jobs.find((j) => j.id === v.jobId), with_ = { ...d, visits: [...d.visits.filter((x) => x.id !== v.id && !taken.some((t) => t.id === x.id)), ...taken], users: d.users.filter((u) => u.id !== userId) }, minutes = (+new Date(v.end) - +new Date(v.start)) / MIN;
    const to = d.contacts.find((c) => c.id === job?.contactId), s = +new Date(v.start), e = +new Date(v.end), services = servicesOf(job);
    // the same hour with somebody else is best: then the customer notices nothing
    const same = s < Date.now() ? undefined : with_.users.filter((u) => isCrew(u) && does(u, services) && goesThere(d, to, u.id) && !u.daysOff?.includes(dayKey(day)) && !load(with_, u, day)?.full).map((u) => ({ userId: u.id, start: s, end: e, drive: room(u, busyOn(with_, u.id, day), s, e, to?.spot, rulesOf(d).travel, areaOf(d, to)?.before) })).filter((x): x is Slot => x.drive !== undefined).sort((a, b) => a.drive - b.drive)[0];
    const l = same ? [] : findTimes(with_, { minutes, contactId: job?.contactId, serviceIds: services, from: day, days: 6 }), today = l.filter((x) => dayKey(x.start) === dayKey(day)), near = same ?? today.sort((a, b) => Math.abs(a.start - s) + a.drive * MIN - (Math.abs(b.start - s) + b.drive * MIN))[0], slot = near ?? l[0];
    if (slot) taken.push({ ...v, userIds: [slot.userId], start: new Date(slot.start).toISOString(), end: new Date(slot.end).toISOString() }); return { visitId: v.id, slot, sameDay: !!near };
  });
}

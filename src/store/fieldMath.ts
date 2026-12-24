/** Counting for field services: drive times on the drawn map, what a job's status is, who's free when. Suggestions only, a person decides. */
import type { Appointment, Contact, DemoData, ID, Job, JobStatus, ServiceArea, Spot, User, Visit, VisitStatus } from '@/types';
import { addDays, at, dayKey, MIN, startOfDay } from '@/data/hours';

/** What stands in Field Services Settings. */
export interface Checklist { id: ID; name: string; items: { id: ID; title: string; must?: boolean }[]; /** 'all', or only for these services. */ for: 'all' | ID[] }
export interface FieldRules {
  /** Belongs to this run of the demo; after a reset the plain ones count again. */
  rev: number;
  /** Minutes between two start times that are offered. */
  step: number;
  /** The soonest a visit can start, in minutes from now. */
  lead: number;
  /** How many days ahead times are offered. */
  ahead: number;
  /** The customer hears "9:00 to 9:30": so many minutes. 0 = the exact time. */
  window: number;
  words: Record<VisitStatus, string>;
  checklists: Checklist[];
  /** The worker's phone was looked at: the last step on the first page. */
  phoneSeen?: boolean;
}
export const VISIT_WORDS: Record<VisitStatus, string> = { pending: 'Not started', onway: 'On my way', checkedin: 'Checked in', completed: 'Completed', noshow: 'No show', cancelled: 'Cancelled', invalid: 'Invalid' };
export const PLAIN_RULES: FieldRules = {
  rev: -1, step: 30, lead: 20, ahead: 7, window: 30, words: VISIT_WORDS,
  checklists: [{ id: 'cl_1', name: 'Every visit', for: 'all', items: ['Took a picture before', 'Work done and tried out', 'Place left clean', 'Told the customer what was done'].map((title, i) => ({ id: `cl_1_${i}`, title, must: i === 1 })) }],
};

type D = Pick<DemoData, 'users' | 'visits' | 'jobs' | 'contacts' | 'appointments' | 'areas' | 'account' | 'invoices' | 'products'> & { fieldRules?: FieldRules; demoRevision?: number };
export const rulesOf = (d: { fieldRules?: FieldRules; demoRevision?: number }): FieldRules => (d.fieldRules && d.fieldRules.rev === (d.demoRevision ?? 0) ? d.fieldRules : PLAIN_RULES);
export const km = (a?: Spot, b?: Spot) => (a && b ? Math.round(Math.hypot(a.x - b.x, a.y - b.y) * 4.6) / 10 : 6);
/** Minutes on the road, on 5. */
export const drive = (a?: Spot, b?: Spot) => (a && b && a.x === b.x && a.y === b.y ? 0 : Math.max(5, Math.round((km(a, b) * 1.5 + 4) / 5) * 5));

export const miles = (k: number) => Math.round(k * 0.6214 * 10) / 10;
/** One mile on the drawn map, in its own units. */
export const UNITS_PER_MILE = 1 / 0.6214 / 0.46;
/** Does this area take in that place? By its circle, and by the town when there's no spot. */
export const inArea = (a: ServiceArea, c?: { spot?: Spot; town?: string }) => (c?.spot ? Math.hypot(a.spot.x - c.spot.x, a.spot.y - c.spot.y) <= a.radius * UNITS_PER_MILE : !!c?.town && a.towns.includes(c.town));
export const areaOf = (d: Pick<D, 'areas'>, c?: Contact) => d.areas.find((a) => inArea(a, c));
/** Who goes to that customer. Outside every area it's anybody, and the screen says so. */
const goesThere = (d: Pick<D, 'areas'>, c: Contact | undefined, id: ID) => { const l = c && (c.spot || c.town) ? d.areas.filter((a) => inArea(a, c)) : []; return !l.length || l.some((a) => a.userIds.includes(id)); };
export const does = (u: User, services: ID[] = []) => !u.serviceIds?.length || services.every((s) => u.serviceIds!.includes(s));
export const servicesOf = (j?: Job): ID[] => (j?.lines ?? []).filter((l) => l.kind === 'service' && l.productId).map((l) => l.productId!);
export const isCrew = (u: User) => !!u.field && u.status !== 'disabled';
export const customerOf = (d: Pick<D, 'contacts' | 'jobs'>, v?: Visit) => { const id = d.jobs.find((j) => j.id === v?.jobId)?.contactId; return d.contacts.find((c) => c.id === id); };

export const jobTotal = (j: Job) => Math.round(j.lines.reduce((t, l) => t + l.qty * l.rate, 0) * 100) / 100;
export const jobMinutes = (d: Pick<D, 'products'>, j: Job) => j.lines.reduce((t, l) => t + (l.kind === 'service' ? (d.products.find((p) => p.id === l.productId)?.minutes ?? 60) * l.qty : 0), 0) || 60;
export const over = (v: Visit) => v.status === 'completed' || v.status === 'noshow' || v.status === 'cancelled' || v.status === 'invalid';
/** Nobody types it: the system works it out from the visits and the bills. */
export function jobStatus(d: Pick<D, 'visits' | 'invoices'>, j: Job): JobStatus {
  if (j.cancelled) return 'cancelled'; if (j.closed) return 'closed'; if (j.action) return 'action';
  const v = d.visits.filter((x) => x.jobId === j.id && x.status !== 'cancelled' && x.status !== 'invalid'); if (!v.length) return 'unscheduled';
  if (v.some((x) => x.status === 'onway' || x.status === 'checkedin')) return 'progress'; if (v.every(over)) return v.some((x) => x.status === 'completed') ? (j.invoiceIds.length ? 'closed' : 'ready') : 'action';
  return v.some((x) => x.status === 'completed') ? 'progress' : 'scheduled';
}
export const money = (d: Pick<D, 'invoices'>, j: Job) => { const l = d.invoices.filter((v) => j.invoiceIds.includes(v.id)), invoiced = l.reduce((t, v) => t + v.total, 0), paid = l.filter((v) => v.status === 'paid').reduce((t, v) => t + v.total, 0); return { invoiced, paid, out: invoiced - paid, left: Math.max(0, jobTotal(j) - invoiced) }; };

export interface Stop { visit: Visit; job?: Job; contact?: Contact; driveBefore: number; kmBefore: number; leave: number; start: number; end: number }
export const live = (v: Visit) => v.status !== 'cancelled' && v.status !== 'invalid';
export const visitsOn = (d: Pick<D, 'visits'>, day: number, userId?: ID) => { const k = dayKey(day); return d.visits.filter((v) => live(v) && dayKey(v.start) === k && (!userId || v.userIds.includes(userId))).sort((a, b) => +new Date(a.start) - +new Date(b.start)); };
/** One person's day in order, with the drive to each stop. */
export function dayRoute(d: D, user: User, day: number, order?: Visit[]): { stops: Stop[]; drive: number; km: number; home: number; back: number } {
  let from = user.home, sum = 0, way = 0; const stops = (order ?? visitsOn(d, day, user.id)).map((visit): Stop => { const job = d.jobs.find((j) => j.id === visit.jobId), contact = d.contacts.find((c) => c.id === job?.contactId), m = drive(from, contact?.spot), k = km(from, contact?.spot), start = +new Date(visit.start); from = contact?.spot ?? from; sum += m; way += k; return { visit, job, contact, driveBefore: m, kmBefore: k, leave: start - m * MIN, start, end: +new Date(visit.end) }; });
  const back = stops.length ? drive(from, user.home) : 0; return { stops, drive: sum + back, km: Math.round((way + (stops.length ? km(from, user.home) : 0)) * 10) / 10, home: stops.length ? stops[stops.length - 1].end + back * MIN : 0, back };
}

export interface Busy { s: number; e: number; at?: Spot; visit?: Visit; appointment?: Appointment }
/** What stands in one person's day: visits, and the hours that are closed or taken on the other calendar. */
export function busyOn(d: D, userId: ID, day: number, except?: ID): Busy[] {
  return [
    ...visitsOn(d, day, userId).filter((v) => v.id !== except && !v.anytime).map((v): Busy => ({ s: +new Date(v.start), e: +new Date(v.end), at: customerOf(d, v)?.spot, visit: v })),
    ...d.appointments.filter((a) => a.userId === userId && a.status !== 'cancelled' && dayKey(a.startTime) === dayKey(day)).map((a): Busy => ({ s: +new Date(a.startTime), e: +new Date(a.endTime), appointment: a })),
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
function room(u: User, busy: Busy[], s: number, e: number, to?: Spot): number | undefined {
  if (busy.some((b) => b.s < e && b.e > s)) return undefined; const before = [...busy].reverse().find((b) => b.e <= s), after = busy.find((b) => b.s >= s), way = drive(before?.at ?? u.home, to);
  return (before && before.e + way * MIN > s) || (after && e + drive(to, after.at) * MIN > after.s) ? undefined : way;
}

export interface Slot { userId: ID; start: number; end: number; drive: number; best?: boolean; earliest?: boolean }
/** Who does this work, serves that town, works then and is free, with the drive from the stop before counted in. */
export function findTimes(d: D, q: { minutes: number; contactId?: ID; serviceIds?: ID[]; from?: number; days?: number; userIds?: ID[]; part?: 'any' | 'morning' | 'afternoon'; except?: ID }): Slot[] {
  const who = d.contacts.find((c) => c.id === q.contactId), to = who?.spot, out: Slot[] = [], now = Date.now(), first = startOfDay(q.from ?? now), rules = rulesOf(d);
  const crew = d.users.filter((u) => isCrew(u) && (!q.userIds?.length || q.userIds.includes(u.id)) && does(u, q.serviceIds) && goesThere(d, who, u.id));
  for (let i = 0; i < (q.days ?? rules.ahead); i++) {
    const day = addDays(first, i), h = d.account.hours[new Date(day).getDay()]; if (!h) continue;
    for (const u of crew) {
      if (u.daysOff?.includes(dayKey(day))) continue;
      const busy = busyOn(d, u.id, day, q.except);
      for (let m = h[0]; m + q.minutes <= h[1]; m += rules.step) {
        const s = at(day, m), e = s + q.minutes * MIN; if (s < now + rules.lead * MIN) continue; if (q.part === 'morning' && m >= 720) continue; if (q.part === 'afternoon' && m < 720) continue;
        const way = room(u, busy, s, e, to); if (way !== undefined) out.push({ userId: u.id, start: s, end: e, drive: way });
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
  const times = (order: Stop[]) => { let t = open, from = user.home, road = 0; const starts: number[] = []; for (const s of order) { const m = drive(from, s.contact?.spot); road += m; let start = Math.ceil((t + (starts.length ? m * MIN : 0)) / (15 * MIN)) * 15 * MIN; if (fixed.includes(s)) { if (start > s.start) return null; start = s.start; } else start = Math.max(start, soon); starts.push(start); t = start + (s.end - s.start); from = s.contact?.spot ?? from; } if (t > shut) return null; return { starts, drive: road + drive(from, user.home) }; };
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
    const same = s < Date.now() ? undefined : with_.users.filter((u) => isCrew(u) && does(u, services) && goesThere(d, to, u.id) && !u.daysOff?.includes(dayKey(day))).map((u) => ({ userId: u.id, start: s, end: e, drive: room(u, busyOn(with_, u.id, day), s, e, to?.spot) })).filter((x): x is Slot => x.drive !== undefined).sort((a, b) => a.drive - b.drive)[0];
    const l = same ? [] : findTimes(with_, { minutes, contactId: job?.contactId, serviceIds: services, from: day, days: 6 }), today = l.filter((x) => dayKey(x.start) === dayKey(day)), near = same ?? today.sort((a, b) => Math.abs(a.start - s) + a.drive * MIN - (Math.abs(b.start - s) + b.drive * MIN))[0], slot = near ?? l[0];
    if (slot) taken.push({ ...v, userIds: [slot.userId], start: new Date(slot.start).toISOString(), end: new Date(slot.end).toISOString() }); return { visitId: v.id, slot, sameDay: !!near };
  });
}

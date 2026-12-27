/** What a screen needs to know about one visit, worked out of the store. */
import type { ID, Visit } from '@/types';
import { addDays, at, dayKey, startOfDay } from '@/data/hours';
import { areaOf, bestRoute, busyOn, clash, closed, dayRoute, drive, load, over, visitsOn, type Busy } from '@/store/fieldMath';
import type { FieldData } from './useField';
import { clock, first, nameOf } from './words';

/** The drive to a visit and when to leave for it, for its first worker. */
export function leaves(d: FieldData, v: Visit): { drive: number; leave: number } | undefined {
  const u = d.user(v.userIds[0]); if (!u) return undefined;
  const stop = dayRoute(d, u, startOfDay(+new Date(v.start))).stops.find((s) => s.visit.id === v.id);
  return stop && { drive: stop.driveBefore, leave: stop.leave };
}
export const windowOf = (d: FieldData, v: Visit): [number, number] | undefined => (d.rules.window ? [+new Date(v.start), +new Date(v.start) + d.rules.window * 60_000] : undefined);
export const areaName = (d: FieldData, v: Visit) => areaOf(d, d.customer(v.jobId))?.name;

/** Why it can't go there: closed, over, or that person is off. '' = it can. */
export function cannot(d: FieldData, to: { userId?: ID | null; start: number; minutes: number; /** Any time that day: only a day that's over is too late. */ anytime?: boolean }): string {
  const u = d.user(to.userId ?? undefined), h = d.account.hours[new Date(to.start).getDay()]; if (to.anytime ? (h ? at(startOfDay(to.start), h[1]) : startOfDay(to.start) + 864e5) < Date.now() : to.start < Date.now() - 5 * 60_000) return to.anytime ? `${dayKey(to.start) === dayKey(Date.now()) ? 'Today' : 'That day'} is over already. Pick another day.` : 'That time is over already.';
  return closed(d, to.start, to.start + to.minutes * 60_000) || (u?.daysOff?.includes(dayKey(to.start)) ? `${first(u)} is off that day.` : '');
}
/** What stands in the way at that hour: "Luis is at Weiss until 3:00 PM". */
export function inTheWay(d: FieldData, userId: ID | undefined, start: number, end: number, except?: ID): string {
  const b = userId && clash(d, userId, start, end, except), l = userId && !b ? load(d, d.user(userId), start, except) : undefined; return b ? `${first(d.user(userId))} ${busyWith(d, b)} until ${clock(b.e)}.` : l?.full ? `${first(d.user(userId))} has ${l.has} visits that ${l.per} already, that's the most.` : '';
}
/** Where a best route can do something: this person on this day, else the next day that has two visits which may change places. Without a person: whoever has one first. */
export function routeDay(d: FieldData, day: number, userId?: ID): { user: ID; day: number; moved: boolean } | undefined {
  const crew = d.crew.filter((u) => !userId || u.id === userId), fits = (u: (typeof crew)[number], t: number) => { const l = visitsOn(d, t, u.id), can = l.filter((v) => v.status === 'pending' && v.userIds.length === 1); return can.length > 1 && l.length > 1 && bestRoute(d, u, t, can.map((v) => v.id)).review.length < can.length; };
  for (let i = 0; i < 12; i++) { const t = addDays(startOfDay(day), i), u = crew.find((x) => fits(x, t)); if (u) return { user: u.id, day: t, moved: i > 0 }; } return undefined;
}
export const busyWith = (d: FieldData, b: Busy) => (b.visit ? `is at ${nameOf(d.customer(b.visit.jobId))}` : `has "${b.appointment?.title}"`);
export const movable = (v: Visit) => v.status === 'pending' || v.status === 'onway';
export { busyOn, drive, over };

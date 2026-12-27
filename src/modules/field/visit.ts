/** What a screen needs to know about one visit, worked out of the store. */
import type { ID, Visit } from '@/types';
import { dayKey, startOfDay } from '@/data/hours';
import { areaOf, busyOn, clash, closed, dayRoute, drive, load, over, type Busy } from '@/store/fieldMath';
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
export function cannot(d: FieldData, to: { userId?: ID | null; start: number; minutes: number }): string {
  const u = d.user(to.userId ?? undefined); if (to.start < Date.now() - 5 * 60_000) return 'That time is over already.';
  return closed(d, to.start, to.start + to.minutes * 60_000) || (u?.daysOff?.includes(dayKey(to.start)) ? `${first(u)} is off that day.` : '');
}
/** What stands in the way at that hour: "Luis is at Weiss until 3:00 PM". */
export function inTheWay(d: FieldData, userId: ID | undefined, start: number, end: number, except?: ID): string {
  const b = userId && clash(d, userId, start, end, except), l = userId && !b ? load(d, d.user(userId), start, except) : undefined; return b ? `${first(d.user(userId))} ${busyWith(d, b)} until ${clock(b.e)}.` : l?.full ? `${first(d.user(userId))} has ${l.has} visits that ${l.per} already, that's the most.` : '';
}
export const busyWith = (d: FieldData, b: Busy) => (b.visit ? `is at ${nameOf(d.customer(b.visit.jobId))}` : `has "${b.appointment?.title}"`);
export const movable = (v: Visit) => v.status === 'pending' || v.status === 'onway';
export { busyOn, drive, over };

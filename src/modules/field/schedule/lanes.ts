import type { ID, Visit } from '@/types';
import { at, dayKey, minuteOf } from '@/data/hours';
import { inArea, live } from '@/store/fieldMath';
import type { FieldData } from '../useField';
import { hourAt } from '../words';

export interface Filters { status: string; area: string; hidden: ID[] }
export const laneId = (day: number, userId: ID | null) => `${dayKey(day)}|${userId ?? 'nobody'}`;

/** The visits of one worker (null = nobody yet) on a day that the filters let through. */
export function shown(d: FieldData, day: number, userId: ID | null, f: Filters): Visit[] {
  const k = dayKey(day), area = d.areas.find((a) => a.id === f.area);
  return d.visits.filter((v) => dayKey(v.start) === k && (userId ? v.userIds.includes(userId) : !v.userIds.length) && (f.status === 'all' ? live(v) : f.status === v.status) && (!area || inside(d, v, area.id))).sort((a, b) => +new Date(a.start) - +new Date(b.start));
}
const inside = (d: FieldData, v: Visit, areaId: ID) => { const a = d.areas.find((x) => x.id === areaId), c = d.customer(v.jobId); return !!a && !!c && inArea(a, c); };

/** Two at the same hour stand one below the other. */
export function stack<T extends { start: string; end: string }>(l: T[]): { x: T; lane: number; of: number }[] {
  const ends: number[] = [], out = l.map((x) => { let i = ends.findIndex((e) => e <= +new Date(x.start)); if (i < 0) i = ends.length; ends[i] = +new Date(x.end); return { x, lane: i, of: 1 }; });
  return out.map((o) => ({ ...o, of: ends.length || 1 }));
}
/** The hours a board shows: an hour before it opens, until it closes, and further when something stands there. */
export function hoursShown(d: FieldData, days: number[]): [number, number] {
  let from = 1440, to = 0;
  d.account.hours.forEach((h) => { if (h) { from = Math.min(from, h[0]); to = Math.max(to, h[1]); } }); if (to <= from) { from = 540; to = 1080; } from -= 60;
  const keys = new Set(days.map(dayKey));
  d.visits.forEach((v) => { if (live(v) && keys.has(dayKey(v.start))) { from = Math.min(from, minuteOf(+new Date(v.start))); to = Math.max(to, minuteOf(+new Date(v.start)) + (+new Date(v.end) - +new Date(v.start)) / 60_000); } });
  return [Math.max(0, Math.floor(from / 60) * 60), Math.min(1440, Math.ceil(to / 60) * 60)];
}
/** Stretches of that day when nobody works, in minutes. */
export function shutParts(d: FieldData, day: number, from: number, to: number, userId?: ID | null): [number, number][] {
  const h = d.account.hours[new Date(day).getDay()]; if (!h || d.user(userId ?? undefined)?.daysOff?.includes(dayKey(day))) return [[from, to]];
  return ([[from, h[0]], [h[1], to]] as [number, number][]).filter(([a, b]) => b > a);
}
export const hourName = (m: number) => hourAt(at(new Date().setHours(0, 0, 0, 0), m));
/** The thin lines between two hours, when the rows are finer than an hour. */
export const between = (from: number, to: number, minutes: number) => (minutes >= 60 ? [] : Array.from({ length: Math.round((to - from) / minutes) }, (_, i) => from + i * minutes).filter((m) => m % 60 !== 0));

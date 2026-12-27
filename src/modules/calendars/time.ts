/** Days, hours and lanes for the calendar page. */
import type { Appointment, Calendar, Contact, ID, Job, Visit } from '@/types';
import { inClass, kindOf, seatsOf } from '@/store/calendars';
import { useRules } from './more';

/** What stands in the grid: an appointment, a whole class as one, or a visit from the field schedule. */
export interface Block extends Appointment {
  /** A class: how many places it has, and who's in it. */
  of?: number;
  all?: ID[];
  visit?: boolean;
  color?: string;
}
/** Twelve people in one class are one block, "Name of the class, 7 of 12". */
export function blocksOf(list: Appointment[], calendars: Calendar[]): Block[] {
  const classes = new Map(calendars.filter((c) => kindOf(c) === 'class').map((c) => [c.id, c])), seen = new Set<string>(); if (!classes.size) return list;
  return list.flatMap((a): Block[] => {
    const c = a.blocked ? undefined : classes.get(a.calendarId), key = `${a.calendarId}|${a.startTime}`; if (!c) return [a]; if (a.status === 'cancelled' || seen.has(key)) return []; seen.add(key);
    const all = inClass({ appointments: list }, c, +new Date(a.startTime)), of = seatsOf(c); return [{ ...a, contactId: '', title: `${c.name}, ${all.length} of ${of}`, of, all: all.map((x) => x.id) }];
  });
}
/** Visits of the field schedule, in the shape of the calendar. The ones that stand in it already stay out. */
export function visitBlocks(d: { visits: Visit[]; jobs: Job[]; appointments: Appointment[] }, color: string, from: number, to: number, onlyOnline: boolean): Block[] {
  const job = new Map(d.jobs.map((j) => [j.id, j])), there = new Set(d.appointments.map((a) => `${a.contactId}|${a.startTime}`));
  return d.visits.filter((v) => +new Date(v.start) >= from && +new Date(v.start) < to && v.status !== 'cancelled' && v.status !== 'invalid' && (!onlyOnline || v.online) && !there.has(`${job.get(v.jobId)?.contactId}|${v.start}`))
    .map((v) => ({ id: v.id, calendarId: '', contactId: job.get(v.jobId)?.contactId ?? '', title: v.title, startTime: v.start, endTime: v.end, status: v.status === 'noshow' ? 'no_show' : v.status === 'completed' ? 'showed' : 'confirmed', userId: v.userIds[0], withIds: v.userIds.slice(1), visit: true, color }));
}

export const HOUR = 73;
export const PER_MIN = HOUR / 60;
export const MIN = 60_000;
export type View = 'day' | 'week' | 'month';
export const midnight = (d: Date | number) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
export const plus = (d: Date, days: number) => { const x = new Date(d); x.setDate(x.getDate() + days); return x; };
export const sameDay = (a: Date | string | number, b: Date | string | number) => midnight(+new Date(a)).getTime() === midnight(+new Date(b)).getTime();
export const minuteOf = (iso: string | number) => { const d = new Date(iso); return d.getHours() * 60 + d.getMinutes(); };
export const at = (day: Date, minute: number) => { const x = midnight(day); x.setMinutes(minute); return x; };
export const field = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function daysOf(view: View, anchor: Date): Date[] {
  if (view === 'day') return [midnight(anchor)];
  const back = (d: Date) => (d.getDay() - useRules.getState().start + 7) % 7;
  const first = view === 'week' ? plus(midnight(anchor), -back(anchor)) : (() => { const f = midnight(anchor); f.setDate(1); return plus(f, -back(f)); })();
  return Array.from({ length: view === 'week' ? 7 : 42 }, (_, i) => plus(first, i));
}
export function spanWords(view: View, anchor: Date): string {
  if (view === 'day') return anchor.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  if (view === 'month') return anchor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const d = daysOf('week', anchor), a = d[0], b = d[6], m = (x: Date) => x.toLocaleDateString('en-US', { month: 'short' });
  return `${m(a)} ${a.getDate()} \u2013 ${a.getMonth() === b.getMonth() ? '' : `${m(b)} `}${b.getDate()}, ${b.getFullYear()}`;
}
export const hourWords = (h: number) => `${String(h % 12 || 12).padStart(2, '0')}:00 ${h < 12 ? 'AM' : 'PM'}`;
export const clockWords = (t: string | number | Date) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
export const rangeWords = (a: { startTime: string; endTime: string }) => `${clockWords(a.startTime)} \u2013 ${clockWords(a.endTime)}`;

/** The same in a narrow column: AM or PM once, when both are the same half of the day. */
export const shortRange = (a: { startTime: string; endTime: string }) => { const x = clockWords(a.startTime), y = clockWords(a.endTime); return `${x.slice(-2) === y.slice(-2) ? x.replace(/ [AP]M$/, '') : x.replace(/:00 /, ' ')} \u2013 ${y}`; };

/** Appointments that overlap stand next to each other. */
export function lanes(list: Block[]): { a: Block; lane: number; of: number }[] {
  const sorted = [...list].sort((x, y) => +new Date(x.startTime) - +new Date(y.startTime));
  const out: { a: Block; lane: number; of: number }[] = [];
  let group: typeof out = [], end = 0;
  const close = () => { const of = Math.max(1, ...group.map((g) => g.lane + 1)); group.forEach((g) => { g.of = of; }); group = []; };
  for (const a of sorted) {
    const from = +new Date(a.startTime);
    if (from >= end) close();
    const taken = new Set(group.filter((g) => +new Date(g.a.endTime) > from).map((g) => g.lane));
    let lane = 0; while (taken.has(lane)) lane += 1;
    const g = { a, lane, of: 1 }; group.push(g); out.push(g); end = Math.max(end, +new Date(a.endTime));
  }
  close();
  return out;
}
export const STATUS: { value: Appointment['status']; label: string; /** Under which word it stands in the list. */ group: string; color: string }[] = [{ value: 'unconfirmed', label: 'Unconfirmed', group: 'Pending', color: '#f79009' }, { value: 'confirmed', label: 'Confirmed', group: 'Active', color: '#2970ff' }, { value: 'showed', label: 'Showed', group: 'Completed', color: '#12b76a' }, { value: 'no_show', label: 'No Show', group: 'No show', color: '#ff4405' }, { value: 'cancelled', label: 'Cancelled', group: 'Cancelled', color: '#f04438' }];
/** How it stands with it, in his own word when he gave it one. */
export const statusWord = (a: Pick<Appointment, 'status' | 'label'>) => useRules.getState().statuses.find((x) => x.id === a.label && x.of === a.status)?.name ?? STATUS.find((x) => x.value === a.status)?.label ?? '';
/** The customer first, "Tessa Marlowe: In-home estimate": in a narrow day the name is what must stay readable. */
export const titled = (a: Appointment, c?: Contact) => (!c || a.title.includes(c.lastName || c.firstName) ? a.title : `${`${c.firstName} ${c.lastName}`.trim()}: ${a.title}`);

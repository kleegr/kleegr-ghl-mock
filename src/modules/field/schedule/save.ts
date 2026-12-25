/** The schedule as a file: what stands on the days he looks at, worker by worker. As a table for Excel, or as a PDF to print. */
import type { User } from '@/types';
import { dayKey } from '@/data/hours';
import { csv, pdf, saveFile } from '@/modules/office/pdf';
import type { FieldData } from '../useField';
import { address, hours, longDay, nameOf, shortDay } from '../words';
import { shown, type Filters } from './lanes';

const HEAD = ['Date', 'Time', 'Staff', 'Customer', 'Address', 'Phone', 'Visit', 'Status'];
/** One line for each visit. */
export function lines(d: FieldData, days: number[], crew: User[], f: Filters): string[][] {
  return days.flatMap((t) => [...crew, null].flatMap((u) => shown(d, t, u?.id ?? null, f).map((v) => { const c = d.customer(v.jobId); return [shortDay(v.start), v.anytime ? 'Any time' : hours(v.start, v.end).replace('–', '-'), u?.name ?? 'Unassigned', nameOf(c), address(c), c?.phone ?? '', v.title, d.rules.words[v.status]]; })));
}
/** Saves it, and says what it's called and how many visits are on it. */
export function saveSchedule(d: FieldData, as: 'pdf' | 'csv', days: number[], crew: User[], f: Filters): { name: string; count: number } {
  const l = lines(d, days, crew, f), from = dayKey(days[0]), to = dayKey(days[days.length - 1]), name = `schedule-${from}${from === to ? '' : `-to-${to}`}.${as}`;
  if (as === 'csv') saveFile(name, csv([HEAD, ...l]), 'text/csv');
  else { const one = days.length === 1, take = one ? [1, 2, 3, 4, 6] : [0, 1, 2, 3, 6], w = one ? [100, 82, 92, 146, 120] : [72, 104, 92, 110, 162]; saveFile(name, pdf(`${d.account.name}, ${one ? longDay(days[0]) : `${shortDay(days[0])} to ${shortDay(days[days.length - 1])}`}`, take.map((i) => HEAD[i]), l.map((r) => take.map((i) => r[i])), w), 'application/pdf'); }
  return { name, count: l.length };
}
export const NO_FILTER: Filters = { status: 'all', area: 'all', hidden: [] };

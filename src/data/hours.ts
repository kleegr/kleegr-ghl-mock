import type { Hours } from '@/types';

export const MIN = 60_000;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;

/** Sunday to Thursday 9 to 6, Friday until 1, Saturday closed. */
export const OPEN: Hours = [[540, 1080], [540, 1080], [540, 1080], [540, 1080], [540, 1080], [540, 780], null];

/** For automations that answer at any hour: day and night, only not from Friday afternoon until Sunday. */
export const ANY: Hours = [[0, 1440], [0, 1440], [0, 1440], [0, 1440], [0, 1440], [0, 780], null];

export const startOfDay = (t: number | Date) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
export const addDays = (t: number, n: number) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
export const minuteOf = (t: number) => { const d = new Date(t); return d.getHours() * 60 + d.getMinutes(); };
/** '2026-12-29' in the viewer's own time. */
export const dayKey = (t: number | string | Date) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const at = (day: number, minutes: number) => { const d = new Date(day); d.setHours(0, minutes, 0, 0); return d.getTime(); };

export const isOpen = (t: number, hours: Hours = OPEN) => { const h = hours[new Date(t).getDay()]; if (!h) return false; const m = minuteOf(t); return m >= h[0] && m < h[1]; };
/** This time when it's open, otherwise the next moment it opens. */
export function nextOpen(t: number, hours: Hours = OPEN): number {
  if (isOpen(t, hours) || !hours.some(Boolean)) return t;
  for (let i = 0; i < 15; i++) { const day = addDays(startOfDay(t), i), h = hours[new Date(day).getDay()]; if (h && at(day, h[0]) > t) return at(day, h[0]); }
  return t;
}
/** A reminder so many minutes before. When that falls into closed hours it goes out before them, never after: the one for Sunday morning on Friday. */
export function remindAt(t: number, minutes: number, hours: Hours | undefined): number {
  const want = t - minutes * MIN; if (!hours || isOpen(want, hours) || !hours.some(Boolean)) return want;
  for (let i = 0; i < 15; i++) { const day = addDays(startOfDay(want), -i), h = hours[new Date(day).getDay()]; if (h && at(day, h[0]) < want) return at(day, h[1] - 60); }
  return want;
}
/** 0 = today, or the next day that's open. Then so many working days ahead or back from there. */
export function workday(n: number, from = Date.now(), hours: Hours = OPEN): number {
  let day = startOfDay(from); const open = () => !!hours[new Date(day).getDay()];
  if (n >= 0) while (!open()) day = addDays(day, 1);
  for (let left = Math.abs(n); left > 0;) { day = addDays(day, n < 0 ? -1 : 1); if (open()) left--; }
  return day;
}
/** From Friday at one until Sunday morning nothing happens, and no clock stands there either: it goes on on Sunday at eight. */
export const overRest = (t: number): number => { const g = new Date(t).getDay(); return g === 6 ? at(addDays(startOfDay(t), 1), 480) : g === 5 && minuteOf(t) >= 780 ? at(addDays(startOfDay(t), 2), 480) : t; };
/** The same for something that lies behind: Friday morning. */
export const beforeRest = (t: number): number => { const g = new Date(t).getDay(); return g === 6 ? at(addDays(startOfDay(t), -1), 600) : g === 5 && minuteOf(t) >= 780 ? at(startOfDay(t), 600) : t; };
/** The clock between two moments, 0 to 1, for showing how time goes by: Friday at one is followed by Sunday morning. */
export function clockBetween(from: number, to: number): (part: number) => number {
  const rests: [number, number][] = []; for (let d = startOfDay(from); d <= to; d = addDays(d, 1)) if (new Date(d).getDay() === 5) { const a = Math.max(from, at(d, 780)), b = Math.min(to, at(addDays(d, 2), 480)); if (b > a) rests.push([a, b]); }
  const len = to - from - rests.reduce((n, [a, b]) => n + b - a, 0); return (part) => rests.reduce((t, [a, b]) => (t >= a ? t + b - a : t), from + len * part);
}
/** The end of that working day: 5 PM, on Friday noon. */
export const dayEnd = (day: number) => at(startOfDay(day), new Date(day).getDay() === 5 ? 720 : 1020);
/** Nobody writes at five in the morning: what lands in the night stands on the evening before. */
export const awake = (t: number): number => { const m = minuteOf(t); return m < 440 ? at(addDays(startOfDay(t), -1), 1140 + (m % 120)) : m >= 1360 ? at(startOfDay(t), 1140 + (m % 120)) : t; };
/** Nothing that people do lands between Friday afternoon and Saturday night: it goes back to Friday morning. */
export function weekday(t: number): number {
  const d = new Date(t), g = d.getDay();
  if (g === 6) return at(addDays(startOfDay(t), -1), 540 + (minuteOf(t) % 230));
  if (g === 5 && minuteOf(t) >= 780) return at(startOfDay(t), 540 + (minuteOf(t) % 230));
  return t;
}

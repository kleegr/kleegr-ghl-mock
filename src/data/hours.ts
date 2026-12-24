import type { Hours } from '@/types';

export const MIN = 60_000;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;

/** Sunday to Thursday 9 to 6, Friday until 1, Saturday closed. */
export const OPEN: Hours = [[540, 1080], [540, 1080], [540, 1080], [540, 1080], [540, 1080], [540, 780], null];

/** For automations that answer at any hour: day and night, only not from Friday afternoon until Sunday. */
export const ANY: Hours = [[0, 1440], [0, 1440], [0, 1440], [0, 1440], [0, 1440], [0, 900], null];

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
/** The end of that working day: 5 PM, on Friday noon. */
export const dayEnd = (day: number) => at(startOfDay(day), new Date(day).getDay() === 5 ? 720 : 1020);
/** Nothing that people do lands between Friday afternoon and Saturday night: it goes back to Friday morning. */
export function weekday(t: number): number {
  const d = new Date(t), g = d.getDay();
  if (g === 6) return at(addDays(startOfDay(t), -1), 540 + (minuteOf(t) % 230));
  if (g === 5 && minuteOf(t) >= 780) return at(startOfDay(t), 540 + (minuteOf(t) % 230));
  return t;
}

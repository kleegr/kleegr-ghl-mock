import type { Hours } from '@/types';

/** Day and night, and still nothing from Friday at 1 until Sunday morning. */
export const ANY_HOUR: Hours = [[480, 1440], [0, 1440], [0, 1440], [0, 1440], [0, 1440], [0, 780], null];
export const isAnyHour = (h?: Hours) => !h || h[1]?.[0] === 0;
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const clock = (m: number) => { const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
/** "Sunday to Thursday 9:00 AM to 6:00 PM, Friday until 1:00 PM" */
export function hoursLine(h?: Hours): string {
  if (isAnyHour(h)) return h && !h[5] ? 'Day and night, but not on Friday' : 'Day and night, quiet from Friday 1:00 PM until Sunday morning';
  const same = (a: number, b: number) => JSON.stringify(h![a]) === JSON.stringify(h![b]), days = [0, 1, 2, 3, 4], open = days.filter((d) => h![d]), row = open.length > 1 && open.every((d) => same(open[0], d)), said = !row ? '' : open.length > 2 && open[open.length - 1] - open[0] === open.length - 1 ? `${DAYS[open[0]]} to ${DAYS[open[open.length - 1]]}` : `${open.slice(0, -1).map((d) => DAYS[d]).join(', ')} and ${DAYS[open[open.length - 1]]}`;
  const week = row ? `${said} ${clock(h![open[0]]![0])} to ${clock(h![open[0]]![1])}` : open.map((d) => `${DAYS[d]} ${clock(h![d]![0])} to ${clock(h![d]![1])}`).join(', ');
  return `${week}${h![5] ? `${week ? ', ' : ''}Friday until ${clock(h![5][1])}` : `${week ? ', ' : ''}not on Friday`}`;
}

/** What the views say: how many looked, when they look, and who looks at everything. */
import type { ID, WaStatus } from '@/types';
import { statusState } from '@/store/phone';
import { weekday } from '@/data/hours';

export const hourName = (h: number) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
/** Views for each hour of each day of the week. */
export function heat(l: WaStatus[]): number[][] { const m = Array.from({ length: 7 }, () => Array<number>(24).fill(0)); l.forEach((s) => s.viewers.forEach((v) => { const d = new Date(v.at); m[d.getDay()][d.getHours()]++; })); return m; }
export function bestTime(l: WaStatus[]): { day: number; hour: number; hourText: string; next: number; views: number } | undefined {
  const m = heat(l); let b = { day: 0, hour: 0, views: 0 }; m.forEach((r, day) => r.forEach((views, hour) => { if (views > b.views && hour > 6 && hour < 22) b = { day, hour, views }; })); if (!b.views) return undefined;
  const d = new Date(); d.setHours(b.hour, 0, 0, 0); d.setDate(d.getDate() + ((b.day - d.getDay() + 7) % 7)); if (+d <= Date.now()) d.setDate(d.getDate() + 7); return { ...b, hourText: hourName(b.hour), next: weekday(+d) };
}
export function sums(l: WaStatus[], size: (s: WaStatus) => number) {
  const out = l.filter((s) => statusState(s) === 'posted'), rows = out.map((s) => { const n = Math.max(size(s), s.viewers.length); return { s, shown: n, views: s.viewers.length, rate: n ? Math.round((s.viewers.length / n) * 100) : 0 }; }), shown = rows.reduce((n, r) => n + r.shown, 0), views = rows.reduce((n, r) => n + r.views, 0), fans = new Map<ID, number>();
  out.forEach((s) => s.viewers.forEach((v) => fans.set(v.contactId, (fans.get(v.contactId) ?? 0) + 1)));
  return { rows: rows.sort((a, b) => b.rate - a.rate), posted: out.length, shown, views, rate: shown ? Math.round((views / shown) * 100) : 0, fans: [...fans].sort((a, b) => b[1] - a[1]).slice(0, 12) };
}

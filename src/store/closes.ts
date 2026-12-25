/** The day a deal is expected to close. What he picked goes first; a deal that came with the business has one of its own, a few are late and a few have none, like on a real board. */
import type { Opportunity } from '@/types';
import { at, DAY, startOfDay, weekday } from '@/data/hours';
import { int } from '@/data/rand';
import { isMade } from './base';

export function closeOf(o: Opportunity): string | undefined {
  if (o.closeAt !== undefined) return o.closeAt || undefined; if (o.status !== 'open') return o.updatedAt; if (isMade(o.id)) return undefined;
  const k = int(`cl${o.id}`, 0, 9), today = startOfDay(Date.now()); if (k === 0) return undefined;
  const t = k < 3 ? today - int(`cs${o.id}`, 2, 19) * DAY : Math.max(today + int(`cf${o.id}`, 1, 9) * DAY, startOfDay(+new Date(o.createdAt)) + int(`cd${o.id}`, 24, 70) * DAY);
  return new Date(weekday(at(t + 3 * 3600e3, 720))).toISOString();
}
/** Another day for it: what changes on the deal. Later than before counts as pushed. */
export function closeOn(o: Opportunity, iso: string): Partial<Opportunity> { const was = closeOf(o), later = !!was && !!iso && startOfDay(+new Date(iso)) > startOfDay(+new Date(was)); return { closeAt: iso, ...(later && o.status === 'open' ? { pushed: (o.pushed ?? 0) + 1 } : {}) }; }
/** The expected day is over and it's still open. In days. */
export const slippedBy = (o: Opportunity): number => { const c = closeOf(o); return c && o.status === 'open' ? Math.max(0, Math.round((startOfDay(Date.now()) - startOfDay(+new Date(c))) / DAY)) : 0; };

/** Which days the dashboard counts, and what it's compared with: by a finger, or by a word ("show me last month"). */
import { create } from 'zustand';
import { num } from '@/assistant/num';
import { perVisitor } from '@/utils/perVisitor';
import type { DateRangeId, Days } from './dashboardData';
import type { Compare } from './DaysPick';

export const useDays = perVisitor(create<{ days: Days; compare: Compare }>(() => ({ days: { id: 'last30' }, compare: 'no' })), 'days');
const SAID: [RegExp, DateRangeId][] = [[/\byesterday\b/, 'yesterday'], [/\btoday\b/, 'today'], [/\blast week\b/, 'lastWeek'], [/\b(this|the) week\b/, 'thisWeek'], [/\blast month\b/, 'lastMonth'], [/\b(this|the) month\b/, 'thisMonth'], [/\bquarter\b/, 'thisQuarter'], [/\b(this|the) year\b|\byear to date\b|\bsince january\b/, 'ytd'], [/\b(all|ever|everything|from the start)\b/, 'all']];
/** "Last month", "the last ten days", "since January". */
export function daysSaid(words: string): Days | undefined {
  const w = words.toLowerCase(), m = w.match(/\b(?:last|past) (\w+) (day|week|month)s?\b/), n = m && num(m[1]); if (n) { const back = n * ({ day: 1, week: 7, month: 30 } as Record<string, number>)[m![2]], d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - back + 1); return back === 7 ? { id: 'last7' } : back === 30 ? { id: 'last30' } : back === 90 ? { id: 'last90' } : { id: 'custom', from: +d }; }
  const hit = SAID.find(([r]) => r.test(w)); return hit && { id: hit[1] };
}

/** Days on which automations rest (Automations > Global Workflow Settings): a holiday, a vacation. Nothing new starts then; what's running goes on. */
import type { ID } from '@/types';
import type { Pref } from './settings';

export interface Rest { id: ID; from: string; to: string; /** Empty = all of them. */ which: ID[]; yearly?: boolean }
export const REST = 'automation.rests';
/** The longest one, like in the real one. */
export const REST_DAYS = 15;

export function restsOf(s: { prefs: Pref[] }): Rest[] { const v = s.prefs.find((p) => p.id === REST)?.value; if (typeof v !== 'string' || !v) return []; try { return JSON.parse(v) as Rest[]; } catch { return []; } }
/** The time this one rests in right now, or at that moment. */
export function resting(s: { prefs: Pref[] }, workflow: ID, at = Date.now()): Rest | undefined {
  return restsOf(s).find((r) => {
    if (!r.from || !r.to || (r.which.length && !r.which.includes(workflow))) return false; const a = new Date(r.from), b = new Date(r.to);
    if (r.yearly) { const years = new Date(at).getFullYear() - a.getFullYear(); if (years < 0) return false; a.setFullYear(a.getFullYear() + years); b.setFullYear(b.getFullYear() + years); }
    return at >= +a && at < +b;
  });
}

/** Who gets somebody new. One after the other, by a rule, or always the same one: the steps of one automation (tools/setup.ts), here is whose turn it is. */
import { dayKey } from '@/data/hours';
import { AROUND, TOWNS } from '@/data/people';
import type { Pref } from '@/data/settings';
import type { ID, Step, User } from '@/types';

type S = { prefs: Pref[]; users: User[] };
const KEY = 'lead.given';
/** Whom each of the newest ones went to, the oldest first. */
export const givenOut = (s: Pick<S, 'prefs'>): [ID, ID][] => { try { return JSON.parse(String(s.prefs.find((p) => p.id === KEY)?.value ?? '[]')) as [ID, ID][]; } catch { return []; } };
export const givenTo = (s: Pick<S, 'prefs'>, contactId: ID): ID | undefined => [...givenOut(s)].reverse().find(([c]) => c === contactId)?.[1];
/** The one after whoever got the last one. Nobody who's off today. */
export function whoseTurn(s: S, ids: ID[], not?: ID): ID | undefined {
  const day = dayKey(Date.now()), all = ids.map((id) => s.users.find((u) => u.id === id)).filter((u): u is User => !!u), here = all.filter((u) => !u.daysOff?.includes(day) && u.id !== not), l = here.length ? here : all; if (!l.length) return undefined;
  const last = [...givenOut(s)].reverse().find(([, u]) => ids.includes(u))?.[1], at = ids.indexOf(last ?? ''); for (let i = 1; i <= ids.length; i++) { const id = ids[(at + i) % ids.length]; if (l.some((u) => u.id === id)) return id; } return l[0].id;
}
export const noted = (s: S, contactId: ID, userId: ID): Pref[] => { const value = JSON.stringify([...givenOut(s), [contactId, userId]].slice(-80)); return s.prefs.some((p) => p.id === KEY) ? s.prefs.map((p) => (p.id === KEY ? { id: KEY, value } : p)) : [...s.prefs, { id: KEY, value }]; };
/** One of the steps that say who gets somebody new. */
export const isLead = (x: Step) => x.kind === 'assign' && (x.what === 'lead' || x.what === 'next');
/** "Refinance" finds refinancing, "a boiler" the boilers. */
export const abouts = (v: string, l: (string | undefined)[]) => { const t = l.filter(Boolean).join(' ').toLowerCase(), w = v.toLowerCase().split(/\s+/).map((x) => x.replace(/(ing|es|s|e)$/, '')).filter((x) => x.length > 2); return !!w.length && w.every((x) => t.includes(x)); };
export const zipOf = (town: string) => [...TOWNS, ...AROUND].find((x) => x[0].toLowerCase() === town)?.[1];

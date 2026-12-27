/** The words and small sums of askOwn.ts: "Three apartments are", "Klein, Katz and 4 more", "on Monday". */
import { DAY, startOfDay } from '@/data/hours';
import type { ID } from '@/types';
export { DAY };

/** One line of his list by the names of its columns. A customer is his last name, a day is a number, `$` is the line itself. */
export interface V { [name: string]: any; $: ID }

export const T = () => startOfDay(Date.now()), COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'], N = (n: number) => COUNT[n] ?? String(n), nn = (n: number) => (COUNT[n] ?? String(n)).toLowerCase();
export const $ = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`, low = (t: string) => (/^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t), sum = (l: V[], f: (v: V) => number) => l.reduce((t, v) => t + (f(v) || 0), 0);
/** "Three apartments are", "One apartment is". */
export const are = (n: number, one: string, many = `${one}s`, is = 'is', be = 'are') => `${N(n)} ${n === 1 ? one : many} ${n === 1 ? is : be}`;
/** "Klein", "Klein and Katz", "Klein, Katz and 4 more". */
export const and = (l: string[], k = 3) => { const u = [...new Set(l.filter(Boolean))]; return u.length < 2 ? u.join('') : u.length <= k ? `${u.slice(0, -1).join(', ')} and ${u[u.length - 1]}` : `${u.slice(0, k - 1).join(', ')} and ${nn(u.length - k + 1)} more`; };
export const on = (t: number) => { const n = Math.round((startOfDay(t) - T()) / DAY), d = new Date(t); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n > 1 && n < 7 ? `on ${d.toLocaleDateString('en-US', { weekday: 'long' })}` : `on ${d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', ...(Math.abs(n) > 320 ? { year: 'numeric' } : {}) })}`; };
export const since = (t: number) => on(t).replace(/^on /, ''), her = (n: string) => `${n}${/[^s]s$/.test(n) ? '\'' : '\'s'}`, days = (t: number) => Math.round((startOfDay(t) - T()) / DAY), soon = (t: number, d: number) => !!t && days(t) >= 0 && days(t) <= d, past = (t: number) => !!t && days(t) < 0;
export const by = (l: V[], k: string) => [...l.reduce((m, v) => m.set(v[k], [...(m.get(v[k]) ?? []), v]), new Map<string, V[]>())].sort((a, b) => b[1].length - a[1].length);
export const w = (...x: string[]) => new RegExp(x.join('|'), 'i');
/** "$360", and "$870 together" when it's more than one. */
export const all = (l: V[], f: (v: V) => number) => `${$(sum(l, f))}${l.length > 1 ? ' together' : ''}`;

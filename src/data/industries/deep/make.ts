/**
 * Lane DATA. For the big ones (deep/*.ts): businesses with many jobs, places and roles. Their records hang together because each number is counted once, here, and stands
 * everywhere out of that one count: the payment on the project, the bill in Payments, the sum on the board, the total for the boss. `node scripts/check-deep.mjs` counts it all again.
 */
import type { Line, When } from '../kit';

export const cent = (n: number) => Math.round(n * 100) / 100;
export const total = (l: number[]) => cent(l.reduce((a, b) => a + b, 0));
export const add = <T,>(l: T[], f: (x: T) => number) => total(l.map(f));
/** One sum in parts by percent. What's over goes into the last one, so the parts are the sum to the cent. */
export const parts = (sum: number, percent: number[]): number[] => { const l = percent.map((p) => Math.round(sum * p) / 100), all = total(l); l[l.length - 1] = cent(l[l.length - 1] + sum - all); return l; };
/** Always the same "chance" for the same word, between 0 and 1. */
export const luck = (w: string) => { let h = 2166136261; for (const c of w) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
export const round = (n: number, to = 50) => Math.round(n / to) * to;
export const pick = <T,>(l: T[], w: string): T => l[Math.floor(luck(w) * l.length) % l.length];
/** Days from today, moved off Friday and Saturday: `before` goes back to Thursday, otherwise on to Sunday. */
export const working = (t: When) => { const today = (7 - t.next(0)) % 7; return (d: number, before = d <= 0): number => { let x = Math.round(d); while ((((today + x) % 7) + 7) % 7 > 4) x += before ? -1 : 1; return x; }; };
export const line = (name: string, price: number, qty = 1): Line => [name, qty, price];

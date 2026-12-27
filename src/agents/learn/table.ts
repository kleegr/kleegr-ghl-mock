/**
 * What earlier visitors taught us, ready before he has finished his first sentence: the whole table lies here already, for every trade, and only the right row is taken when his business is known.
 * It comes from our own server at the start and after every visit. No server: the one that's here stays, and with none the talk is as it was this morning.
 */
import type { Learned } from '../index';
import { clean, ours } from './topics';
import { kindOf, lasting } from './kind';
import { REF, type Heap, type Ref, type Row, type Table } from './types';

const KEEP = 'kl.learned', PAGE = /^\/[\w/-]{0,60}(?:\?tab=[\w-]{1,30})?$/, ID = /^[a-z][a-z-]{0,30}(?:\.[a-z0-9-]{1,40})?$/, EITHER = new RegExp(`${PAGE.source}|${ID.source}`), num = (x: unknown) => Math.max(0, Math.min(9999, Number(x) || 0));
const list = <T extends string>(v: unknown, good: RegExp, most: number): Row<T>[] => (Array.isArray(v) ? v : []).filter((x): x is Row<T> => Array.isArray(x) && typeof x[0] === 'string' && x[0].length < 90 && good.test(x[0])).slice(0, most).map(([a, b, c]) => [a, num(b), num(c)]);
const heap = (v: unknown): Heap => { const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>; return { n: num(o.n), a: list<Ref>(o.a, REF, 12), o: list<Ref>(o.o, REF, 6), h: list(o.h, ID, 6), p: list(o.p, EITHER, 8), x: list(o.x, EITHER, 5) }; };
const heaps = (v: unknown): Record<string, Heap> => Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).filter(([k]) => /^[a-z][a-z-]{1,40}$/.test(k)).slice(0, 400).map(([k, x]) => [k, heap(x)]));
/** Whatever came, only names and numbers come through. */
export function readTable(v: unknown): Table | null { const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>; return o.v === 1 ? { v: 1, on: o.on !== false, n: num(o.n), trades: heaps(o.trades), kinds: heaps(o.kinds), all: heap(o.all) } : null; }

let table: Table | null = null;
export const has = (): Table | null => table;
export function put(v: unknown): boolean { const t = readTable(v); if (!t) return false; table = t; try { localStorage.setItem(KEEP, JSON.stringify(t)); } catch { /* then only for now */ } return true; }
/** What stood here last, until the server answers. */ export function again(): void { try { table ??= readTable(JSON.parse(localStorage.getItem(KEEP) ?? 'null')); } catch { /* nothing there */ } }
/** For a test. */ export function none(): void { table = null; try { localStorage.removeItem(KEEP); } catch { /* nothing there */ } }

/** His own trade counts whole, trades like his less, everybody a little. A question that kept people there counts more than one that was only asked. */
const WEIGHT = [1, 0.4, 0.12];
function mix<T extends string>(rows: (Heap | undefined)[], of: 'a' | 'o' | 'h' | 'p' | 'x', name: (x: T) => string = (x) => x): { it: T; times: number }[] {
  const sum = new Map<string, { it: T; s: number; times: number }>(); rows.forEach((h, i) => { for (const [it, times, good] of (h?.[of] ?? []) as Row<T>[]) { const s = (times + good) * WEIGHT[i], x = sum.get(name(it)); if (x) x.s += s; else sum.set(name(it), { it, s, times }); } });
  return [...sum.values()].sort((a, b) => b.s - a.s);
}
/** What helps for this one. `trade`: the key of his business, '' while it isn't known. null: nothing learned yet, and everything is as it was this morning. */
export function learnedOf(trade: string): Learned | null {
  const t = table; if (!t) return null; const own = t.trades[lasting(trade)], rows = [own, t.kinds[kindOf(trade)], t.all], card = (r: Ref) => r.split('#')[0];
  const asked = mix<Ref>(rows, 'a', card).flatMap(({ it, times }) => { const x = ours(it); return x ? [{ words: x.words, times: Math.max(1, Math.round(times)), card: x.card, say: x.say }] : []; }).slice(0, 5), hurts = mix(rows, 'h').slice(0, 3).map(({ it, times }) => ({ id: it, times: Math.max(1, Math.round(times)) })); if (!asked.length && !hurts.length) return null;
  const held = mix(rows.slice(0, 2), 'p').slice(0, 5).map(({ it, times }) => ({ what: it, times })), left = mix(rows.slice(0, 1), 'x').filter(({ it }) => !held.some((h) => h.what === it)).slice(0, 3).map(({ it, times }) => ({ what: it, times }));
  return { trade: own?.n ? trade : '', visits: own?.n ?? t.all.n, asked, hurts, held, left, open: mix<Ref>(rows.slice(0, 2), 'o', card).flatMap(({ it }) => ours(it, true)?.words ?? []).slice(0, 3) };
}
const low = (q: string) => (/^(?:I|AI|WhatsApp|Google|QuickBooks|Excel|Kleegr)\b/.test(q) ? q : q[0].toLowerCase() + q.slice(1));
/** The same in one short text for the one who talks (VOICE puts it into the talk when his business is known). '' = nothing learned. Every line in it is one of ours, and looked at once more. */
export function learnedLine(l: Learned | null): string {
  const q = (l?.asked ?? []).map((x) => x.words).filter((x) => clean(x)).slice(0, 4); if (!q.length) return '';
  return `[learned] What ${l!.trade ? 'people in a business like his' : 'business owners'} care about most, the strongest first: ${q.map((x) => `"${low(x)}"`).join(', ')}. Only a help for you. He asks what Kleegr does for him, wants to see something, or doesn\u2019t know what to ask: begin with the first one and show it. He asks one of them: you\u2019re ready. What he wants himself always counts more than this. Never say that others were here, what they asked or how many.`;
}

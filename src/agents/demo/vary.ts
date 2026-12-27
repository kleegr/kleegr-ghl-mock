/**
 * NO SENTENCE TWICE. Every line on the glass has two or three others that say the same thing, and whoever comes next reads the one that was read least today. The page counts it itself as long as it's open; nothing of a visitor is kept,
 * only which of our own sentences stood there. The more the deeper one writes out of his own words (writes.ts), the less of this is needed.
 */
import { WORDS } from './words';

const read = new Map<string, number>(), his = new Map<string, string>(); let turn = 0;
/** How often it stood there today. */
export const least = (k: string): number => read.get(k) ?? 0;
/** It stands there now. */
export const reads_ = (k: string): void => { read.set(k, least(k) + 1); };
/** Somebody new: he gets his own sentences. */
export const letsGo = (): void => { his.clear(); turn++; };
/** The names in a sentence: {o:see} is "Rivky sees" or "You see", {s:press} the one on the job, {c} his customer. */
export interface Names { o(does: string): string; m(does: string): string; O: string; M: string; one: string; many: string }
const fill = (w: string, n?: Names): string => (n ? w.replace(/\{o:([^}]+)\}/g, (_, d: string) => n.o(d)).replace(/\{s:([^}]+)\}/g, (_, d: string) => n.m(d)).replace(/\{O\}/g, n.O).replace(/\{M\}/g, n.M).replace(/\{one\}/g, n.one).replace(/\{many\}/g, n.many) : w).replace(/^[a-z]/, (x) => x.toUpperCase());
/** "First of all, Luis" and "First of all, Ackerman" are one sentence: a name in it, or a number, makes no other one. */
const key = (id: string, w: string): string => `${id}|${w.replace(/(?<=[a-z,:\u201c] ?)[A-Z][\w\u2019]+(?: [A-Z][\w\u2019]+)*/g, '_').replace(/^[A-Z][\w\u2019]+(?= is the first| is ready)/, '_').replace(/\d[\d,.]*/g, '#')}`;
/** The sentence for this scene and this visitor. `own`: what stands there without this file; it's one of them. Without names only the ones that need none. */
export function vary(id: string, own: string, n?: Names, more: string[] = []): string {
  const was = his.get(id); if (was !== undefined) return was || own; const l = ['', ...more, ...(WORDS[id] ?? [])].filter((w) => n || !w.includes('{')), best = l.map((w, i) => ({ w, k: least(key(id, w)), at: (i + turn) % l.length })).sort((a, b) => a.k - b.k || a.at - b.at)[0]; his.set(id, best.w ? fill(best.w, n) : ''); keys.set(id, key(id, best.w)); return best.w ? fill(best.w, n) : own;
}
const keys = new Map<string, string>();
/** This scene stands on the glass now: its sentence was read, and so was the page. */
export const stoodThere = (id: string): void => { reads_(keys.get(id) ?? `${id}|`); reads_(id); };

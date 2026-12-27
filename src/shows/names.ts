/**
 * What one can press and write on every page of Kleegr, windows too: 184 pages, 3,500 names, read off the pages themselves (scripts/make-map.mjs writes map.json). With it the thinking part
 * writes the steps of show.steps and screen.do for anything, also for a page nobody looks at right now. `names(words)`: the pages his words could be about, at most three.
 */
import { REAL, realPath } from '@/data/real';
import { place } from '@/assistant/hands/screen';
import map from './map.json';

interface Stands { b: string[]; f: string[]; o?: Record<string, { b: string[]; f: string[]; p?: number }> }
const MAP = map as unknown as Record<string, Stands>;
export const pagesOf = (): string[] => Object.keys(MAP).filter((x) => x.startsWith('/'));
const DULL = new Set('the a an my our your his her this that it is are do does did how can could would i we you he she they to for of in on at with and or me us show tell want need like get make create add new put set up change turn all one some every customer customers kleegr system page where what which when who will be been have has please okay so just here there send see look open go'.split(' '));
const stem = (w: string) => w.replace(/(?:ing|ed|es|s)$/, ''), toks = (s: string) => s.toLowerCase().replace(/[’`]/g, "'").split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2 && !DULL.has(w)).map(stem);
let index: { path: string; way: Set<string>; first: Set<string>; deep: Set<string> }[] | undefined;
const built = () => (index ??= Object.entries(MAP).filter(([path]) => path.startsWith('/')).map(([path, s]) => ({ path, way: new Set(toks(path.replace(/\?tab=|&part=|[/-]/g, ' '))), first: new Set([...s.b, ...s.f].flatMap(toks)), deep: new Set(Object.entries(s.o ?? {}).flatMap(([k, x]) => [k, ...x.b, ...x.f]).flatMap(toks)) })));
/** How often a word stands anywhere: "coupon" tells a page, "name" tells nothing. */
let weight: Map<string, number> | undefined;
const rare = (w: string) => { if (!weight) { weight = new Map(); for (const x of built()) for (const y of new Set([...x.way, ...x.first, ...x.deep])) weight.set(y, (weight.get(y) ?? 0) + 1); } const n = weight.get(w); return n ? 1 / Math.sqrt(n) : 0; };
/** The pages his words are about, the best first. */
export function pagesFor(words: string, most = 3): string[] {
  const t = [...new Set(toks(words))]; if (!t.length) return []; const at = place(words)?.[0]?.split('?')[0];
  const l = built().map((x) => ({ path: x.path, n: t.reduce((n, w) => n + rare(w) * (x.way.has(w) ? 3 : x.first.has(w) ? 1.6 : x.deep.has(w) ? 1 : 0), 0) + (at && x.path.split('?')[0] === at ? 0.35 : 0) })).filter((x) => x.n > 0.3).sort((a, b) => b.n - a.n || a.path.length - b.path.length);
  return l.filter((x) => x.n > (l[0]?.n ?? 0) * 0.5).slice(0, most).map((x) => x.path);
}
const list = (l: string[], n: number) => l.slice(0, n).join(', ');
/** One page in a few lines, in the words the steps use. */
export function standsOn(path: string, short = false): string {
  const s = MAP[path]; if (!s) return ''; const n = short ? 12 : 26;
  return `${REAL ? realPath(path) : path}: press ${list(s.b, n) || 'nothing'}${s.f.length ? `; fields ${list(s.f, short ? 6 : 16)}` : ''}${Object.entries(s.o ?? {}).slice(0, short ? 3 : 7).map(([k, x]) => `\n  ${k === '@row' ? 'after press the first one' : k === '@dots' ? 'in the dots at its end' : `after ${k}`}: ${x.b.length ? `press ${list(x.b, short ? 9 : 18)}` : ''}${x.f.length ? `${x.b.length ? '; ' : ''}fields ${list(x.f, short ? 9 : 14)}` : ''}`).join('')}`;
}
/** For the thinking part: only when his words ask how, or for something to be set up. At most about 1,800 letters. */
export function names(words: string, most = 1800): string { let out = ''; for (const p of pagesFor(words)) { const t = standsOn(p, true); if (out.length + t.length > most) break; out += `${out ? '\n' : ''}${t}`; } return out; }

/**
 * What does he mean? Out of his own words, right here on the machine: no internet, nothing to pay, no waiting. Every feature has some fifty ways people ask for it
 * (phrases.json); a word counts the more, the fewer features it belongs to. When it isn't sure it says so, and the brain gets the sentence.
 * Tried with 244 sentences that weren't in there: scripts/check-asked.mjs.
 */
import phrases from './phrases.json';

const SMALL = new Set('a an the it its that this i me my you your he him his she her we us our they them their is am are was be been do does did doesnt dont has had to of in on at for and or but so with can could will would should whats'.split(' '));
const ENDS: [string, string][] = [['ies', 'y'], ['ing', ''], ['ers', 'er'], ['ed', ''], ['es', 'e'], ['s', '']];
const stem = (x: string) => { let w = x; if (w.length > 4) for (const [a, b] of ENDS) if (w.endsWith(a) && w.length - a.length >= 3 && !w.endsWith('ss')) { w = w.slice(0, -a.length) + b; break; } return w.length > 4 ? w.replace(/e+$/, '') : w; };
/** His words without the small ones, and every two that stand beside each other. */
function parts(s: string): string[] { const ws = s.toLowerCase().replace(/['\u2019]/g, '').replace(/[^a-z0-9$ ]/g, ' ').split(/\s+/).filter(Boolean), all = ws.map(stem); return [...new Set([...ws.filter((w) => !SMALL.has(w)).map(stem), ...all.slice(1).map((w, i) => `${all[i]}_${w}`)])]; }

interface Learned { weight: Map<string, number>; by: Map<string, [string, number][]>; keys: string[] }
let learned: Learned | undefined;
/** Once, about a twentieth of a second. */
function learn(): Learned {
  const l = phrases as Record<string, string[]>, keys = Object.keys(l), X = keys.map((k) => l[k].map(parts)), df = new Map<string, number>(); let n = 0;
  for (const k of X) for (const p of k) { n++; for (const t of p) df.set(t, (df.get(t) ?? 0) + 1); }
  const weight = new Map([...df].map(([t, c]) => [t, Math.log(1 + n / c) * (t.includes('_') ? 0.6 : 1)])), by: Learned['by'] = new Map(), long = (p: string[]) => Math.sqrt(p.reduce((a, t) => a + (weight.get(t) ?? 0) ** 2, 0)) || 1;
  keys.forEach((k, i) => {
    const sum = new Map<string, number>(); for (const p of X[i]) { const len = long(p); for (const t of p) sum.set(t, (sum.get(t) ?? 0) + weight.get(t)! / len); }
    const v = [...sum].map(([t, x]) => [t, Math.sqrt(x)] as const), len = Math.sqrt(v.reduce((a, [, x]) => a + x * x, 0)); for (const [t, x] of v) { const at = by.get(t); if (at) at.push([k, x / len]); else by.set(t, [[k, x / len]]); }
  });
  return { weight, by, keys };
}
export interface Meant { /** the likeliest first */ keys: string[]; /** Sure enough to do it without asking anybody. */ sure: boolean; by: number }
export function meant(words: string): Meant {
  const m = (learned ??= learn()), p = parts(words).filter((t) => m.weight.has(t)), len = Math.sqrt(p.reduce((a, t) => a + m.weight.get(t)! ** 2, 0)) || 1, score = new Map<string, number>();
  for (const t of p) for (const [k, v] of m.by.get(t)!) score.set(k, (score.get(k) ?? 0) + (m.weight.get(t)! * v) / len);
  const l = [...score].sort((a, b) => b[1] - a[1]), first = l[0]?.[1] ?? 0, second = l[1]?.[1] ?? 0;
  return { keys: l.slice(0, 4).map(([k]) => k), sure: first >= 0.13 && first - second >= 0.025 && l[0][0] !== 'none', by: first };
}
/** Learned before anybody says a word. */
export const ready = () => { learned ??= learn(); };

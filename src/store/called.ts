/**
 * His name on everything. A ready trade is written with a made-up business in it ("Three Oaks, good
 * morning"), so when the visitor says what his is called, every greeting, paper, group and voicemail
 * says it too. The same for the owner: "Mendy" is him now.
 */
import { siteOf } from '@/data/addresses';

type Swap = [from: RegExp, to: string];
const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), first = (n: string) => n.trim().split(/\s+/)[0] ?? '';
const word = (w: string) => new RegExp(`(?<![\\p{L}])${esc(w)}(?![\\p{L}])`, 'gu');
export interface Called { name: string; owner: string }

/** `ours`: that name still comes from the ready trade, so its short one ("Three Oaks", "Mendy") belongs to nobody else. */
export function swaps(was: Called, now: Called, ours: { name: boolean; owner: boolean }): Swap[] {
  const l: Swap[] = [], two = was.name.split(/\s+/).slice(0, 2).join(' ');
  if (was.name.trim() && now.name.trim() && was.name !== now.name) { l.push([word(was.name), now.name], [new RegExp(esc(siteOf(was.name)), 'g'), siteOf(now.name)]); if (ours.name && two !== was.name && two.length > 5) l.push([word(two), now.name]); }
  if (was.owner.trim() && now.owner.trim() && was.owner !== now.owner) { l.push([word(was.owner), now.owner]); if (ours.owner) l.push([word(first(was.owner)), first(now.owner)], [new RegExp(`(?<![\\w.])${esc(first(was.owner).toLowerCase())}@`, 'g'), `${first(now.owner).toLowerCase()}@`]); }
  return l;
}
/** Everything with the new words in it. What doesn't change stays the very same thing, so no page is drawn for nothing. */
export function saidBy<T>(x: T, l: Swap[]): T {
  if (!l.length) return x;
  if (typeof x === 'string') { let t: string = x; for (const [from, to] of l) t = t.replace(from, () => to); return t as T; }
  if (Array.isArray(x)) { let same = true; const y = x.map((v) => { const n = saidBy(v, l); if (n !== v) same = false; return n; }); return (same ? x : y) as T; }
  if (x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype) { let same = true; const y: Record<string, unknown> = {}; for (const [k, v] of Object.entries(x)) { const n = /^(id|at)$|(Id|Ids|At)$/.test(k) ? v : saidBy(v, l); if (n !== v) same = false; y[k] = n; } return (same ? x : y) as T; }
  return x;
}

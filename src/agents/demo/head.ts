/**
 * The deep thinking behind his demonstration ("Maybe we should use a deeper model for this", Chaim, Dec 27, 8:58 AM). What the machine makes in the first second stays; the head only says which case fits him better, what his
 * customer would write, and where in it his own trouble is taken care of. Its words: server/next/words/deep-demo.txt. Everything it says is held against what he said: what he didn't say as his own doesn't come in.
 */
import { notHis } from '../profile/two';
import type { Notes } from '../index';
import type { Way } from './cases/asks';
import { listOf, S } from './his';

export const CASES = ['extra', 'elsewhere', 'order', 'repair', 'missing', 'paper', 'time', 'money', 'gift', 'way'] as const;
export type Which = (typeof CASES)[number];
export type At = 'office' | 'boss' | 'out' | 'money';
export interface Better { is?: Which; way?: Way; ask?: string; what?: string; goods?: string; hurts: { words: string; say: string; at: At }[] }
interface First { id: string; title: string; first: string; people: { name: string; role: string }[]; scenes: { who: string; say: string }[] }
const WAYS: Way[] = ['visit', 'day', 'rent', 'shop', 'make', 'ride', 'offer'], ATS: At[] = ['office', 'boss', 'out', 'money'];
const NEEDS: Partial<Record<Which, string[]>> = { extra: ['Projects', 'Changes'], elsewhere: ['Between the stores'], order: ['All orders', 'Wholesale orders'], repair: ['Apartments'] };
/** Which cases can stand in his Kleegr at all: the lists they live from are there. */
export const fits = (): Which[] => CASES.filter((c) => !NEEDS[c] || NEEDS[c]!.some((l) => !!listOf(l)));
/** What the head gets. */
export function asks(n: Notes, first: First) {
  const { does, name, size, people, today, hurts, yes, no } = n, goods = S().products.filter((p) => p.price > 0).slice(0, 14).map((p) => `${p.name}: $${p.price}`), team = S().users.filter((u) => !u.isCurrentUser).map((u) => u.title).filter(Boolean).slice(0, 8);
  return { notes: { does, name, size, people, today, hurts, yes, no, said: n.said.slice(-12) }, may: { cases: fits(), goods, team }, first };
}
/** One plain line, not too long, with nothing in it that isn't words. */
function plain(x: unknown, max: number): string {
  if (typeof x !== 'string') return ''; const t = x.replace(/\s+/g, ' ').replace(/[\u2013\u2014]/g, ',').trim(); return t.length <= max && !/[<>{}[\]]|https?:/.test(t) ? t : '';
}
const flat = (t: string) => t.toLowerCase().replace(/\u2019/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
/** Held against what he said, and against what there is. Nothing of it is good: undefined. */
export function sound(r: unknown, n: Notes): Better | undefined {
  if (!r || typeof r !== 'object') return undefined;
  const o = r as Record<string, unknown>, his = flat([...n.hurts, ...n.today, ...n.said.filter((x) => x.who === 'he' && !notHis(x.text, n.trade)).map((x) => x.text)].join(' . ')), is = fits().find((c) => c === o.case);
  const way = WAYS.find((w) => w === o.way), what = plain(o.what, 40), ask = plain(o.ask, 110), name = String(o.goods ?? '').split(': $')[0], goods = S().products.find((p) => p.name === name)?.name;
  const hurts: Better['hurts'] = []; for (const h of (Array.isArray(o.hurts) ? o.hurts : []).slice(0, 2) as Record<string, unknown>[]) { const words = plain(h?.words, 80).replace(/[.!]+$/, ''), say = plain(h?.say, 90), at = ATS.find((a) => a === h?.at); if (words && say && at && his.includes(flat(words))) hurts.push({ words, say, at }); }
  const own = is === 'way' && way && ask && what && !/\$|\d{3}/.test(ask); if (is === 'way' && !own) return hurts.length ? { hurts } : undefined;
  if (!is && !hurts.length) return undefined; return own ? { is, way, ask, what, goods, hurts } : { is, hurts };
}
/** The newest it said, and about which business. */
let kept: { does: string; b: Better } | null = null;
export const head = {
  set(n: Notes, b?: Better): void { kept = b ? { does: n.does, b } : null; },
  of(n: Notes): Better | undefined { return kept && kept.does === n.does ? kept.b : undefined; },
};

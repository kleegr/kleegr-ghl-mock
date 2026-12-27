/**
 * HIS DEMONSTRATION IN HIS OWN WORDS (Chaim, Dec 27, 3:03 PM: "It looks like you have a hard-coded slogan that you are always using. I hate it", and 1:03 PM: "Think about how to strategize the demonstration to the user"). What stands there in the first
 * second is ours and good enough. While all of Kleegr goes by, a deeper one reads what he said and says it the way he would: his thing by his word, his trouble in the scene where it goes away. Its words: server/nw/deep-demo.txt, never in here.
 * It changes sentences and the one message his customer writes, and nothing that stands on a page. What it writes is held against the scene and against what he said: a number, a name or a "she" out of nowhere, or a line too long, and ours stays.
 * Nobody there, or too slow: ours stays. What stood on the glass already is never changed.
 */
import { deep } from '@/assistant/server';
import { useStore } from '@/store/useStore';
import { allOf } from '../builder/decide';
import { sound } from '../builder/deep';
import type { Notes } from '../index';
import { notHis } from '../profile/two';

/** A scene that's still to come: what one sees in it, and what's said now. */
export interface Coming { id: string; sees: string; say: string }
interface Answer { lines?: { id?: unknown; say?: unknown }[]; ask?: unknown }
interface Kept { sees: string; say: string }
const mine = new Map<string, Kept>(); let ask_ = '', of = '', last = '', times = 0, stop = new AbortController();
/** As often as this for one visitor: every time costs about a cent. */ const MOST = 3, LONG = 52;
/** Somebody new, or another business. */
export const unwrites = (): void => { stop.abort(); mine.clear(); ask_ = of = last = ''; times = 0; };
/** Its sentence for this scene, when there is one and one still sees the same in it. */
export const written = (id: string, sees: string): string | undefined => { const k = mine.get(id); return k && k.sees === sees ? k.say : undefined; };
/** What his customer writes, in the one case that's made for every trade. */
export const writtenAsk = (does: string): string => (of === does ? ask_ : '');

const str = (x: unknown): string => (typeof x === 'string' ? x.replace(/\s+/g, ' ').replace(/\s*[\u2013\u2014]\s*/g, ', ').replace(/'/g, '\u2019').trim() : '');
const PERSON = /\b(?:he|she|him|her|his|hers|himself|herself)\b/i, FREE = /^(?:I|I\u2019m|I\u2019ll|Kleegr|WhatsApp|Google|QuickBooks|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|OK|AM|PM)$/, NEVER = /\b(?:guarantee\w*|save you|you(?:\u2019ll)? save|cheaper|free|forever|amazing|powerful|game|AI|Shabbos|Saturday|died|sick|police)\b|[<>{}[\]]|https?:|\u2026$/i;
const NUM: Record<string, number> = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100 };
/** May it stand there? `there`: everything one sees and hears in that scene already. */
export function good(say: string, there: string, n: Notes, long = LONG): boolean {
  if (say.length < 8 || say.length > long || NEVER.test(say) || !/[.?!\u201d]$/.test(say)) return false; const all = `${there} ${allOf(n)} ${n.name ?? ''} ${n.called ?? ''} ${n.people.map((p) => p.name).join(' ')} ${JSON.stringify(n.size)}`, low = all.toLowerCase().replace(/'/g, '\u2019');
  if (PERSON.test(say) && !PERSON.test(all)) return false; if ([...say.matchAll(/(?<![.?!:\u201c]\s?|^)(?<=\s)[A-Z][\w\u2019]*/g)].some(([w]) => !FREE.test(w) && !low.includes(w.toLowerCase().replace(/\u2019s$/, '')))) return false;
  if ([...say.toLowerCase().matchAll(/\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundred)\b/g)].some(([w]) => !new RegExp(`\\b(?:${w}|${NUM[w] ?? w})\\b`).test(low))) return false;
  const st = useStore.getState(); if ([...st.contacts.map((c) => c.firstName), ...st.users.map((u) => u.name.split(' ')[0])].some((w) => w && new RegExp(`\\b${w}\\b`).test(say) && !low.includes(w.toLowerCase()))) return false;
  return sound(say.replace(/\$?\d[\d,.]*\d|\$?\d/g, (x) => (all.includes(x) ? '' : x)), n, 14);
}
/** Its answer, held against the scenes it was asked about. */
export function takes(a: Answer | undefined, l: Coming[], n: Notes): { lines: Map<string, Kept>; ask: string } {
  const lines = new Map<string, Kept>(), had = new Set(l.map((x) => x.say)); for (const x of (Array.isArray(a?.lines) ? a!.lines : []).slice(0, 12)) { const y = l.find((z) => z.id === x?.id), say = str(x?.say); if (!y || had.has(say) || !good(say, `${y.sees} ${y.say}`, n)) continue; had.add(say); lines.set(y.id, { sees: y.sees, say }); }
  const ask = str(a?.ask), it = l.find((x) => x.id === 'usual.asks'); return { lines, ask: it && ask && !/\$|\d{3}/.test(ask) && good(/[.?!]$/.test(ask) ? ask : `${ask}.`, `${it.sees} ${it.say} my her his he she`, n, 90) ? ask : '' };
}
/** Is there enough of his to write with? What he does alone fits everybody in his trade. */
const enough = (n: Notes): boolean => !!n.does && (n.hurts.length > 0 || n.said.filter((x) => x.who === 'he').length > 1);
/** Asks the deeper one about what's still to come. True: something is better now, lay it down anew. */
export async function writes(n: Notes, l: Coming[]): Promise<boolean> {
  if (n.does !== of) { unwrites(); of = n.does; } const key = [n.does, ...n.hurts, n.size.people ?? '', n.said.filter((x) => x.who === 'he').length > 1 ? 'talks' : ''].join('|'); if (!enough(n) || key === last || times >= MOST || l.length < 3) return false;
  last = key; times++; stop.abort(); const my = (stop = new AbortController());
  try {
    const { does, name, size, people, today, hurts, yes, no } = n, a = await deep<Answer>('demo', { notes: { does, name, size, people, today, hurts, yes, no, said: n.said.filter((x) => x.who === 'you' || !notHis(x.text, n.trade)).slice(-12).map((x) => `${x.who}: ${x.text}`) }, scenes: l.slice(0, 10) }, my.signal); if (my.signal.aborted || of !== does) return false;
    const got = takes(a, l, n); got.lines.forEach((v, k) => mine.set(k, v)); if (got.ask) ask_ = got.ask; return got.lines.size > 0 || !!got.ask;
  } catch { return false; }
}

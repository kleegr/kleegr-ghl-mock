/**
 * WHICH HEADACHE HE MEANS, in whatever words. Plain patterns (heads.ts) and the nearest sentence (tell.ts) know a third of what owners say when nobody wrote it for them (a hundred and fifty sentences by somebody who hadn't seen them, Dec 27); the small model
 * knows the rest, in about a second, and names it by our own names. It gets one sentence of his and says which of the forty-three it is, or none. Its words stand on the server (deep-heads.txt). Nobody waits for it: until it answers, or when nobody is there, the plain ones count.
 */
import { aboutTalk, talks } from './talk';
import { deep } from '@/assistant/server';
import type { Notes } from '../index';
import { head, headOf } from './heads';
import { nearest } from './tell';

/** His words, as a set, and what they meant. '' = it's no headache at all. */
let known: { w: Set<string>; id: string }[] = [], told: { w: Set<string>; id: string; words: string }[] = [], whole: Set<string>[] = [], asked = new Set<string>();
const set = (t: string): Set<string> => new Set(t.toLowerCase().replace(/[\u2018\u2019`']/g, '').match(/[a-z0-9]+/g) ?? []);
const alike = (a: Set<string>, b: Set<string>): number => { let k = 0; for (const x of a) if (b.has(x)) k++; return k < 2 && Math.min(a.size, b.size) > 1 ? 0 : k / Math.max(1, Math.min(a.size, b.size)); };
/** What the small model said about these words of his. undefined = it didn't say anything about them (yet). */
export function heard(words: string): string | undefined { const s = set(words); let best: { p: number; id: string } | undefined; for (const x of known) { const p = alike(s, x.w); if (p >= 0.75 && (!best || p > best.p || (p === best.p && !best.id))) best = { p, id: x.id }; } return best?.id; }
/** What stands in this whole sentence of his, when the small model heard it already. [] = nothing that bothers him. */
export function heardIn(t: string): { id: string; words: string }[] | undefined { const s = set(t); if (!whole.some((w) => w.size === s.size && [...w].every((x) => s.has(x)))) return undefined; return told.filter((x) => [...x.w].every((w) => s.has(w))).map(({ id, words }) => ({ id, words })); }
/** The same words, or nearly. */ export const sameWords = (a: string, b: string): boolean => alike(set(a), set(b)) >= 0.75;
/** The one that counts: what the small model heard, then a sentence that's nearly the same, how most say it, and the nearest one. '' = none that we know. */
export const meantBy = (words: string): string => heard(words) || nearest(words, 0.85) || headOf(words) || nearest(words);
/** The plain sentence of the same headache, the one the builder knows a piece for. */
export const likeOf = (words: string): string => head(meantBy(words))?.like ?? '';
/** Somebody new. */ export const deaf = (): void => { known = []; told = []; whole = []; asked = new Set(); };

/** Everything he said that nobody asked about yet. Gives back the headaches that are new, in his own words; what isn't his word for word falls out. undefined = nobody answered, or there was nothing to ask. */
export async function listens(n: Notes, signal?: AbortSignal): Promise<{ id: string; words: string }[] | undefined> {
  const l = n.said.filter((x) => x.who === 'he').map((x) => x.text.trim()).filter((t) => t.split(/\s+/).length > 2 && !asked.has(t) && !t.split(/(?<=[.!?])\s+/).every(aboutTalk)); if (!l.length) return undefined; l.forEach((t) => asked.add(t)); const mine = asked;
  try {
    const a = await deep<{ hurts?: { id?: string; words?: string }[] }>('heads', { does: n.does, before: n.said.slice(-6, -l.length).map((x) => `${x.who}: ${x.text}`), he: l }, signal); if (asked !== mine || !a || !Array.isArray(a.hurts)) { if (asked === mine) l.forEach((t) => asked.delete(t)); return undefined; }
    const all = l.map(set), out: { id: string; words: string }[] = []; for (const h of a.hurts.slice(0, 5)) { const words = typeof h?.words === 'string' ? h.words.replace(/\s+/g, ' ').trim().replace(/[.!,;]+$/, '').slice(0, 140) : '', id = head(String(h?.id ?? ''))?.id, s = set(words); if (!id || !words || talks(words, l) || !all.some((x) => [...s].every((w) => x.has(w))) || out.some((o) => o.id === id)) continue; out.push({ id, words }); }
    /* the whole sentence means it too, when there's only one in it; and a sentence with none in it is none */ for (const o of out) { const w = set(o.words); known.push({ w, id: o.id }); told.push({ w, ...o }); } whole.push(...all); all.forEach((x) => { const in_ = out.filter((o) => alike(set(o.words), x) >= 0.8); if (!in_.length) known.push({ w: x, id: '' }); else if (in_.length === 1) known.push({ w: x, id: in_[0].id }); }); return out;
  } catch { if (asked === mine) l.forEach((t) => asked.delete(t)); return undefined; }
}

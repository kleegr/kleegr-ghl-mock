/** Texts, tables and files of a knowledge base, cut into passages an agent can answer with. Only what stands there, word for word. */
import type { Knowledge, KnowledgeDoc } from '@/types';

const STOP = new Set('a an the is are do does you your i my we our it to for of on in at and or how much many can could what when where with be have has there me please this that want need would like get any if so not from by as after before during then than about but which who why will should did happen happens'.split(' '));
export const keys = (s: string) => [...new Set(s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w)).map((w) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w.replace(/s$/, ''))))];

export interface Passage { doc: KnowledgeDoc; text: string; /** What it's about: the title, or the heads of the table. */ about: string }
/** One paragraph, a long one in parts of two or three sentences; one row of a table with its heads. */
export function passagesOf(d: KnowledgeDoc): Passage[] {
  if (d.kind === 'table') return (d.rows ?? []).filter((r) => r.some((c) => c.trim())).map((r) => ({ doc: d, about: `${d.title} ${(d.head ?? []).join(' ')}`, text: `${r.map((c, i) => (c.trim() ? (d.head?.[i] && i ? `${d.head[i]}: ${c.trim()}` : c.trim()) : '')).filter(Boolean).join(', ')}.` }));
  return (d.text ?? '').split(/\n\s*\n|\n(?=[-•*] )/).map((p) => p.replace(/^[-•*] /, '').replace(/\s+/g, ' ').trim()).filter(Boolean).flatMap((p) => {
    if (p.length < 320) return [p]; const out: string[] = []; for (const s of p.split(/(?<=[.!?]) /)) { const last = out[out.length - 1]; if (last && last.length + s.length < 280) out[out.length - 1] = `${last} ${s}`; else out.push(s); } return out;
  }).map((text) => ({ doc: d, about: d.title, text }));
}
/** Words a question is built with, that don't say what it's about. */
const WEAK = new Set(keys('long keep take come goes going know tell possible allowed still also really mean work back week weeks today tomorrow day days time times late early call send bring give help thing something anything everything somebody question price cost costs charge rule rules policy happen use make'));
/** What an answer has to have in it: "how long" wants days or hours, "how much" a number. */
const WANTS: [RegExp, RegExp][] = [[/\bhow long\b/i, /\b(minutes?|hours?|days?|weeks?|months?|years?|long)\b/i], [/\bhow (much|many)\b|\bprice|\bcosts?\b/i, /\$|\d|\b(dollars?|free|one|two|three|four|five|ten|twenty|fifty|hundred)\b/i], [/\b(when|what time)\b/i, /\d|\b(day|noon|morning|evening|sunday|monday|tuesday|wednesday|thursday|friday)\b/i]];
/** The passages that fit a question, best one first: most of its words have to stand there, or everything it's about. */
export function findPassages(words: string, docs: KnowledgeDoc[]): Passage[] {
  const q = keys(words), strong = q.filter((w) => !WEAK.has(w) && w.length > 3), want = WANTS.find(([r]) => r.test(words))?.[1]; if (!q.length) return [];
  return docs.flatMap(passagesOf).map((p) => { const text = new Set(keys(p.text)), about = new Set(keys(p.about)), hit = q.filter((w) => text.has(w)).length, near = q.filter((w) => !text.has(w) && about.has(w)).length, all = strong.length > 0 && strong.some((w) => text.has(w)) && strong.every((w) => text.has(w) || about.has(w)) && (!want || want.test(p.text)); return { p, hit, all, n: (hit + near * 0.7) / q.length + (all ? 0.3 : 0) + (all && want?.test(p.text) ? 0.2 : 0) }; })
    .filter((x) => x.all || (x.n >= 0.6 && (x.hit > 1 || q.length === 1 || (x.hit === 1 && x.n > 0.8)))).sort((a, b) => b.n - a.n || b.hit - a.hit).map((x) => x.p);
}
/** As a question and its answer, the way the rest of the knowledge stands. */
export const asKnown = (p: Passage, words: string): Knowledge => ({ id: p.doc.id, q: words, a: p.text, from: p.doc.kind });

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
/** The passages that fit a question, best one first: most of its words have to stand there. */
export function findPassages(words: string, docs: KnowledgeDoc[]): Passage[] {
  const q = keys(words); if (!q.length) return [];
  return docs.flatMap(passagesOf).map((p) => { const text = new Set(keys(p.text)), about = new Set(keys(p.about)), hit = q.filter((w) => text.has(w)).length, near = q.filter((w) => !text.has(w) && about.has(w)).length; return { p, hit, n: (hit + near * 0.7) / q.length }; })
    .filter((x) => x.n >= 0.6 && (x.hit > 1 || q.length === 1 || (x.hit === 1 && x.n > 0.8))).sort((a, b) => b.n - a.n || b.hit - a.hit).map((x) => x.p);
}
/** As a question and its answer, the way the rest of the knowledge stands. */
export const asKnown = (p: Passage, words: string): Knowledge => ({ id: p.doc.id, q: words, a: p.text, from: p.doc.kind });

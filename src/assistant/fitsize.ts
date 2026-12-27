/**
 * His Kleegr becomes as big as he is, the moment he said how big that is (size.ts asks and counts, store/sized.ts has the deep ones). Only when it changes something: a trade that has a big one, and he is big; or he's so small that most of it isn't for him.
 * It starts his Kleegr new, so never in the middle of a show: `him` does it in an open talk, act 3 before its first part.
 */
import { industryOf } from '@/data/industries';
import { nowIndustry } from '@/store/industry';
import { openSized, partsNow, sizedAs, type Told } from '@/store/sized';
import { useStore } from '@/store/useStore';
import type { Part } from './plan';
import { sizeOf } from './size';

const n = (x: number) => (Number.isNaN(x) ? undefined : Math.round(x)), told = (k: Record<string, string>) => { const s = sizeOf(k); return { people: n(s.people), places: n(s.places), jobs: n(s.jobs) }; };
/** What he had built before he said how big he is: it comes along into the new one, or his Tuesday rule would be gone after "we're forty people". */
const mine = new Set<string>();
export const madeHere = (id?: string): void => { if (id) mine.add(id); };
export const nobodysYet = (): void => mine.clear();
function comesAlong<R>(run: () => R): R {
  const s = useStore.getState(), his = <T extends { id: string }>(l: T[]) => l.filter((x) => mine.has(x.id)), over = <T extends { id: string }>(l: T[], now: T[]) => [...l, ...now.filter((x) => !l.some((y) => y.id === x.id))];
  const w = his(s.workflows), l = his(s.lists), p = his(s.pipelines), r = his(s.reports), d = s.opportunities.filter((x) => p.some((y) => y.id === x.pipelineId)), out = run(); if (!out || !(w.length + l.length + p.length + r.length)) return out;
  useStore.setState((y) => ({ workflows: over(w, y.workflows), lists: [...y.lists.filter((x) => !l.some((z) => z.id === x.id)), ...l], pipelines: [...y.pipelines.filter((x) => !p.some((z) => z.id === x.id)), ...p], reports: over(r, y.reports), opportunities: over(d, y.opportunities) })); return out;
}
/** What came of it, in one sentence for the voice. undefined = nothing changed. A man alone loses what he'd never open, a wholesaler with fifteen people is no store with a counter (store/sized.ts, sizedAs). */
export function makesSize(knows: Record<string, string>): string | undefined {
  const x = nowIndustry(), s = sizeOf(knows); if (!x || !s.sure || x.deep) return undefined; const small = useStore.getState().plan.size === 'small';
  const t: Told = { ...told(knows), trade: knows.does, size: s.size }; if (s.size !== 'small' && (t.people ?? 99) <= 5) delete t.people; /* fourteen projects count more than "me and my brother" */
  const as = sizedAs(t); if (as.size === 'middle' || (as.size === 'small' ? small : !industryOf(x.key, 'big')?.deep)) return undefined;
  return comesAlong(() => openSized({ ...t, ...(knows.name ? { name: knows.name } : {}), runs: knows.runs, sees: knows.sees, said: (knows.hurts ?? '').replace(/ \/ /g, '. ') }))?.why;
}
/** Why it looks like this, when the big one stands there. */
export const deepWhy = (knows: Record<string, string>): string => nowIndustry()?.deep?.why(told(knows)) ?? '';
/** The parts of the big one: what answers his own sentence first, then the backbone, then who sees what and the page for the boss. Six, so it stays calm. */
export function deepParts(knows: Record<string, string>): Part[] {
  const l = partsNow([(knows.hurts ?? '').replace(/ \/ /g, '. '), knows.runs, knows.sees].filter(Boolean).join('. ')); if (!l.length) return []; const last = l.filter((p) => p.kind === 'people' || p.kind === 'numbers'), main = l.filter((p) => !last.includes(p)), auto = main.find((p) => p.kind === 'automation'), first = main.slice(0, 4); if (auto && !first.includes(auto)) first[3] = auto;
  const told = new Set<string>(), his = (t?: string) => { const w = t?.replace(/[.\s]+$/, ''); if (!w || told.has(w)) return undefined; told.add(w); return w; }; /* each of his sentences is said once, by the part that answers it first */
  return [...first, ...last].slice(0, 6).map((p) => ({ p, w: his(p.because) })).map(({ p, w }) => ({ deep: true, id: p.id, kind: p.kind === 'people' ? 'sees' : p.kind === 'numbers' ? 'report' : p.kind, name: p.name, words: p.words.slice(0, 5), say: p.say, page: p.page, ...(p.from ? { from: p.from } : {}), ...(w ? { because: w } : {}) }));
}

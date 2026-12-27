/** What this visitor built himself, by its id. His Kleegr can start new in another size (sized.ts), and his own things come along. */
import { useStore } from './useStore';

/** What he had built before he said how big he is: it comes along into the new one, or his Tuesday rule would be gone after "we're forty people". */
const mine = new Set<string>();
export const madeHere = (id?: string): void => { if (id) mine.add(id); };
export const isHis = (id: string): boolean => mine.has(id);
export const nobodysYet = (): void => mine.clear();
export function comesAlong<R>(run: () => R): R {
  const s = useStore.getState(), his = <T extends { id: string }>(l: T[]) => l.filter((x) => mine.has(x.id)), over = <T extends { id: string }>(l: T[], now: T[]) => [...l, ...now.filter((x) => !l.some((y) => y.id === x.id))];
  const w = his(s.workflows), l = his(s.lists), p = his(s.pipelines), r = his(s.reports), d = s.opportunities.filter((x) => p.some((y) => y.id === x.pipelineId)), out = run(); if (!out || !(w.length + l.length + p.length + r.length)) return out;
  useStore.setState((y) => ({ workflows: over(w, y.workflows), lists: [...y.lists.filter((x) => !l.some((z) => z.id === x.id)), ...l], pipelines: [...y.pipelines.filter((x) => !p.some((z) => z.id === x.id)), ...p], reports: over(r, y.reports), opportunities: over(d, y.opportunities) })); return out;
}

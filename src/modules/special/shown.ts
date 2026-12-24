/** A press on one of the big numbers shows the ones it counts: they get a line around them, the others step back for a moment, and the first one opens. */
import { create } from 'zustand';
interface Shown { ids: string[]; n: number; show: (ids: string[]) => void; rest: () => void }
let timer: ReturnType<typeof setTimeout> | undefined;
export const useShown = create<Shown>((set) => ({
  ids: [], n: 0,
  show: (ids) => { clearTimeout(timer); set((s) => ({ ids, n: s.n + 1 })); timer = setTimeout(() => set({ ids: [] }), 6000); },
  rest: () => { clearTimeout(timer); set((s) => (s.ids.length ? { ids: [] } : s)); },
}));
const q = (id: string) => `[data-id="${id.replace(/["\\]/g, '\\$&')}"]`;
/** Done with a few lines of style, so that no page has to know about it. */
export const shownStyle = (ids: string[]) => {
  const card = '[data-tour="special"] [data-id]:not(aside *)', mine = `:is(${ids.map(q).join(',')})`;
  return `${card}{transition:opacity .25s,outline-color .25s}${card}:not(${ids.map(q).join(',')}):not(:has(${mine})):not(${mine} *){opacity:.28}[data-tour="special"] ${mine}:not(aside *){outline:2px solid rgb(var(--brand, 21 94 239));outline-offset:2px}`;
};

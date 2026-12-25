/** His old Excel comes in, step by step, so that the finger and the AI do the very same: the file goes in, the columns find their fields one after the other, the people stand in the list. */
import { create } from 'zustand';
import { newPeople } from '@/store/industry';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { perVisitor } from '@/utils/perVisitor';
import { SAMPLE_IMPORT } from './data';

export const MOST = 200;
/** Made-up people who fit this business (data/making.ts), newest on top, all in one go. */
export function bringPeople(many = 0): ID[] {
  const s = useStore.getState(), five = SAMPLE_IMPORT.preview, n = many ? Math.max(1, Math.min(MOST, many)) : five.length, l = newPeople(n, 'customers'), first = l.slice(0, five.length).map((p, i) => (s.contacts.some((c) => c.lastName === five[i].lastName) ? p : { ...p, ...five[i], source: p.source })), all = [...first, ...l.slice(five.length)];
  useStore.setState((x) => ({ contacts: [...all, ...x.contacts] })); return all.map((c) => c.id);
}
/** Four of his columns, the way people call them, and where each one belongs. */
export const COLUMNS = [['Name', 'Name'], ['Cell #', 'Phone'], ['Mail', 'Email'], ['Came from', 'Source']] as const;
interface State { step: 'file' | 'map' | 'in'; found: number; ids: ID[]; /** so many he said are in it */ many: number }
export const useExcel = perVisitor(create<State>(() => ({ step: 'file', found: 0, ids: [], many: 0 })));
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), get = useExcel.getState, set = useExcel.setState;
export const excel = {
  /** It lies there again, not in yet. */
  fresh: (many = 0) => set({ step: 'file', found: 0, ids: [], many }),
  async drop() { if (get().step !== 'file') return; const v = useStore.getState().visitor; set({ step: 'map', found: 0 }); for (let i = 1; i <= COLUMNS.length; i++) { await wait(i === 1 ? 650 : 420); if (useStore.getState().visitor !== v || get().step !== 'map') return; set({ found: i }); } },
  bring() { if (get().step !== 'map') return; set({ ids: bringPeople(get().many), step: 'in' }); },
  /** All of it, for the AI: how many came. */
  async run(many = 0) { if (get().step === 'in') excel.fresh(many); else set({ many }); await excel.drop(); await wait(900); excel.bring(); await wait(1300); return get().ids.length; },
};

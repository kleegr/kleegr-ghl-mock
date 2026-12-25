/** His old Excel comes in, step by step, so that the finger and the AI do the very same: the file goes in, the columns find their fields one after the other, the people stand in the list. */
import { create } from 'zustand';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { perVisitor } from '@/utils/perVisitor';
import { SAMPLE_IMPORT } from './data';

/** Made-up people, newest on top. One line for all of them, not one each. */
export function bringPeople(): ID[] {
  const s = useStore.getState(), had = s.toasts, ids = SAMPLE_IMPORT.preview.map((r) => s.addContact({ firstName: r.firstName, lastName: r.lastName, email: r.email, phone: r.phone, source: r.source, tags: ['new'] }).id);
  useStore.setState({ toasts: had }); return ids;
}
/** Four of his columns, the way people call them, and where each one belongs. */
export const COLUMNS = [['Name', 'Name'], ['Cell #', 'Phone'], ['Mail', 'Email'], ['Came from', 'Source']] as const;
interface State { step: 'file' | 'map' | 'in'; found: number; ids: ID[] }
export const useExcel = perVisitor(create<State>(() => ({ step: 'file', found: 0, ids: [] })));
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), get = useExcel.getState, set = useExcel.setState;
export const excel = {
  /** It lies there again, not in yet. */
  fresh: () => set({ step: 'file', found: 0, ids: [] }),
  async drop() { if (get().step !== 'file') return; const v = useStore.getState().visitor; set({ step: 'map', found: 0 }); for (let i = 1; i <= COLUMNS.length; i++) { await wait(i === 1 ? 650 : 420); if (useStore.getState().visitor !== v || get().step !== 'map') return; set({ found: i }); } },
  bring() { if (get().step !== 'map') return; set({ ids: bringPeople(), step: 'in' }); },
  /** All of it, for the AI: how many came. */
  async run() { if (get().step === 'in') excel.fresh(); await excel.drop(); await wait(900); excel.bring(); await wait(1300); return get().ids.length; },
};

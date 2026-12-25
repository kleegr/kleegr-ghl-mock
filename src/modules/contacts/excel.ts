/** His old Excel comes in, step by step, so that the finger and the AI do the very same: the file goes in, the columns find their fields one after the other, the people stand in the list. */
import { create } from 'zustand';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { perVisitor } from '@/utils/perVisitor';
import { SAMPLE_IMPORT } from './data';

const FIRST = 'Avi Bella Carlos Dina Eli Fay Gitty Henry Ivy Joel Kayla Leo Maria Nathan Olivia Pinny Raizy Sam Tova Usher Victor Wendy Yossi Zev Anna Ben Chaya Diego Esther Frank Goldie Hannah'.split(' '), LAST = 'Adler Bauer Castro Deutsch Eisen Fuchs Garner Heller Ibarra Jacobs Kramer Lang Mandel Novak Ortiz Pollak Quinn Ritter Sofer Tanner Ulman Vega Wagner Yates Zeller Brandt Cooper Doyle Ernst Fried Gross'.split(' '), FROM = ['Google', 'Website', 'Referral', 'Facebook', 'Walk-in'], CODES = ['845', '718', '347', '201'];
/** As many more as he said, nobody twice. 32 first names and 31 last ones: the first pair that comes back is number 993. */
const more = (n: number) => Array.from({ length: n }, (_, i) => { const firstName = FIRST[i % FIRST.length], lastName = LAST[i % LAST.length]; return { firstName, lastName, email: `${firstName}.${lastName}@example.com`.toLowerCase(), phone: `(${CODES[i % 4]}) 555-0${100 + (Math.floor(i / 4) % 100)}`, source: FROM[i % 5] }; });
export const MOST = 200;
/** Made-up people, newest on top. One line for all of them, not one each. */
export function bringPeople(many = 0): ID[] {
  const s = useStore.getState(), had = s.toasts, five = SAMPLE_IMPORT.preview, n = many ? Math.max(1, Math.min(MOST, many)) : five.length, ids = [...five.slice(0, n), ...more(Math.max(0, n - five.length))].map((r) => s.addContact({ firstName: r.firstName, lastName: r.lastName, email: r.email, phone: r.phone, source: r.source, tags: ['new'] }).id);
  useStore.setState({ toasts: had }); return ids;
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

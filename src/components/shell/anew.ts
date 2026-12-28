/** The page that's open is drawn anew, as it stands when nobody touched it: a tab, a search, a month chosen by hand are gone. For an order whose page is open already (mind/tools/base.ts). */
import { create } from 'zustand';

export const useAnew = create<{ n: number }>()(() => ({ n: 0 }));
export const anew = (): void => useAnew.setState((s) => ({ n: s.n + 1 }));

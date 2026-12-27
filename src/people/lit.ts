/** What the pages point at while somebody is on the phone: the card that just came, the hours she offers him, the one he took. */
import { create } from 'zustand';
import type { ID } from '@/types';

export interface Lit { /** On the board. */ card?: ID; /** Offered right now. */ hours: number[]; /** In the calendar. */ visit?: ID }
export const useLit = create<Lit>(() => ({ hours: [] }));
export const light = (x: Partial<Lit>) => useLit.setState({ card: undefined, visit: undefined, hours: [], ...x }, true);

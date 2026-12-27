/** What flies between the customer at the bottom and the Kleegr above (Way.tsx draws it), and where the customer stands on the way. */
import { create } from 'zustand';
import type { Target } from '@/assistant/types';
import type { Sign } from './her';
/** The very thing on the page a stop means: the same way the hand finds it. */
export { find as spotOf } from '@/assistant/hand';

export type Flies = Sign | 'day' | 'coin' | 'star' | 'person' | 'card';
export interface Flight { n: number; what: Flies; to: Target; /** Out of Kleegr, down to the customer. */ down?: boolean }
export const useSigns = create<{ name: string; flights: Flight[] }>()(() => ({ name: '', flights: [] }));
let n = 0;
/** So long until it lands (ms, at the pace of the show). */
export const FLIGHT = 620;
export const flies = (what: Flies, to: Target, down = false) => useSigns.setState((s) => ({ flights: [...s.flights.slice(-9), { n: ++n, what, to, down }] }));
export const clears = () => useSigns.setState({ flights: [] });

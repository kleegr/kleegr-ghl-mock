/**
 * The phones beside the page (the customer's, the eight at once, the owner's own) can be put away for the whole screen. On the tall
 * touchscreen they are (Chaim, Dec 24: "I don't know why we need this phone"): what a customer gets and answers is seen inside Kleegr.
 * They only aren't drawn: who's asked, what they answer and what comes in goes on just the same.
 */
import { create } from 'zustand';
import { useFrame } from '@/frame/parts';

/** Undefined: as the screen wants it. */
export const useAway = create<{ set?: boolean }>()(() => ({}));
export const phones = { get off(): boolean { return useAway.getState().set ?? useFrame.getState().on; }, put(away?: boolean) { useAway.setState({ set: away }); } };
/** True: no phone on this screen. */
export function usePhonesOff(): boolean { const set = useAway((s) => s.set), tall = useFrame((s) => s.on); return set ?? tall; }
if (typeof window !== 'undefined') Object.assign(window, { kleegrPhones: phones });

/**
 * No customer's phone on any screen, tall or wide (Chaim, Dec 24: "I don't know why we need this phone"): what a customer gets
 * and answers is seen inside Kleegr, a call in Kleegr's own call window, a text in the talk or in the corner. The old phones only
 * aren't drawn: `kleegrPhones.put(false)` brings them back, to compare.
 */
import { create } from 'zustand';

export const useAway = create<{ set?: boolean }>()(() => ({}));
export const phones = { get off(): boolean { return useAway.getState().set ?? true; }, put(away?: boolean) { useAway.setState({ set: away }); } };
/** True: no phone on this screen. */
export function usePhonesOff(): boolean { return useAway((s) => s.set) ?? true; }
if (typeof window !== 'undefined') Object.assign(window, { kleegrPhones: phones });

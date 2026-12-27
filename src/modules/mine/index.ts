/** The visitor takes his own Kleegr home: `await takeHome()` gives the link, or nothing as long as that's switched off. */
import { create } from 'zustand';
import { DAYS, keepWith, save } from './keep';
import { pack, type Look } from './look';

/** Stands beside the button before he takes it. */
export const KEPT = `It stays open for ${DAYS} days. Your number isn't in it.`;
export const PATH = '/my';
/** The public address, once there is one. */
const HOME: string = import.meta.env.VITE_HOME || (typeof location === 'undefined' ? '' : location.origin);
/** He opened it at home, on his own phone or computer: no assistant, no booth and no show there, nothing begins by itself (`kleegrAtHome` stands in that page's index.html). */
export const atHome = (): boolean => !!(globalThis as { kleegrAtHome?: boolean }).kleegrAtHome;
/** `forget`: his number and his address, so that they can't stand in there by accident. */
export async function takeHome(forget: string[] = []): Promise<{ link: string; code: string } | undefined> {
  const l = pack(forget), code = l && (await save(l).catch(() => undefined)); return code ? { code, link: `${HOME}${PATH}#${code}` } : undefined;
}
/** He's at home, in his own version. */
export const useHome = create<{ look?: Look; set: (look?: Look) => void; /** He closed the offer at the foot. */ shut?: boolean; close: () => void }>()((set) => ({ set: (look) => set({ look, shut: false }), close: () => set({ shut: true }) }));

if (import.meta.env.VITE_PAGE) Object.assign(window, { kleegrMine: { takeHome, keepWith, pack } });

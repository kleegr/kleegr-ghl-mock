/** The visitor takes his own Kleegr home: `await takeHome()` gives the link, or nothing as long as that's switched off. */
import { create } from 'zustand';
import { packVersion, type Version } from '@/store/version';
import { DAYS, keepWith, save } from './keep';

/** Stands beside the button before he takes it. */
export const KEPT = `It stays open for ${DAYS} days. Your name and your number aren't in it.`;
export const PATH = '/my';
/** The public address, once there is one. */
const HOME: string = import.meta.env.VITE_HOME || (typeof location === 'undefined' ? '' : location.origin);
/** `forget`: what he typed about himself (his name), so that it can't stand in there by accident. */
export async function takeHome(forget: string[] = []): Promise<{ link: string; code: string } | undefined> {
  const code = await save(packVersion(undefined, forget)).catch(() => undefined); return code ? { code, link: `${HOME}${PATH}#${code}` } : undefined;
}
/** He's at home, in his own version. */
export const useHome = create<{ version?: Version; set: (version?: Version) => void; /** He closed the offer at the foot. */ shut?: boolean; close: () => void }>()((set) => ({ set: (version) => set({ version, shut: false }), close: () => set({ shut: true }) }));

if (import.meta.env.VITE_PAGE) Object.assign(window, { kleegrMine: { takeHome, keepWith, pack: packVersion } });

/**
 * THE SMALL, CLEAN KLEEGR (Chaim, Dec 27, 9:02 AM: "The system needs to showcase a minimalistic system. By default it shouldn't show more things than it needs"). The moment his business is known the big menu goes away
 * and only a few lines stay; every piece that's built for him brings its own line. Everything in it is bigger then (versions/quiet/room.ts). "All of Kleegr" at the foot shows the whole menu, and from there one comes back.
 *   small.only(paths)   exactly these    small.add(path)   one more, it lights up    small.out(path)   he doesn't need it    small.whole(on)
 */
import './small.css';
import { create } from 'zustand';
import { place } from '@/frame/parts';
import { useStore } from '@/store/useStore';

export const useSmall = create<{ /** His own small menu. null: nobody told his business yet. */ lines: string[] | null; /** He looks at all of Kleegr for a moment. */ whole: boolean; /** Just came in. */ fresh: string; /** Boards and automations that aren't built for him (yet): the lists don't show them (BUILDER). */ hides: string[] }>()(() => ({ lines: null, whole: false, fresh: '', hides: [] }));
const NONE: string[] = [];
/** What the lists of his small Kleegr leave out. */ export const useHides = (): string[] => useSmall((s) => (s.lines && !s.whole ? s.hides : NONE));
const set = useSmall.setState, get = useSmall.getState, bare = (p: string) => p.split(/[?#]/)[0].replace(/\/$/, '') || '/', again = () => { if (typeof document !== 'undefined') document.documentElement?.classList?.toggle('kl-small', isSmall()); place(); if (typeof dispatchEvent === 'function') dispatchEvent(new Event('resize')); };
export const isSmall = (): boolean => !!get().lines && !get().whole;
/** What everybody needs, before anything is built for him. */
export const FIRST = ['/', '/conversations', '/calendars', '/contacts'];
export const small = {
  only(paths: string[]): void { set({ lines: [...new Set(paths)], whole: false, fresh: '' }); again(); },
  add(path: string): void { const l = get().lines; if (!l || l.some((x) => bare(x) === bare(path))) return; set({ lines: [...l, path], fresh: path }); setTimeout(() => { if (get().fresh === path) set({ fresh: '' }); }, 2600); },
  out(path: string): void { const l = get().lines; if (l) set({ lines: l.filter((x) => bare(x) !== bare(path)) }); },
  hides(ids: string[]): void { set({ hides: ids }); },
  shows(id?: string): void { if (id && get().hides.includes(id)) set({ hides: get().hides.filter((x) => x !== id) }); },
  whole(on: boolean): void { if (!get().lines || get().whole === on) return; set({ whole: on }); again(); },
  gone(): void { if (!get().lines && !get().whole) return; set({ lines: null, whole: false, fresh: '', hides: [] }); again(); },
};
/** His business is known (visit.ts): another way of opening his Kleegr doesn't bring the big menu back. */ export const stays = { is: () => false };
useStore.subscribe((s, o) => { if (s.visitor !== o.visitor && !stays.is()) small.gone(); });
if (typeof window !== 'undefined') Object.assign(window, { klSmall: small });

/**
 * What was just built for him while he talks (Chaim, Dec 25, 1:29 PM: "A person should be freaked out to see that while I'm talking he's actually
 * accomplishing... stuff for me"). An order hands its lines over with what it did (`made` in assistant/types.ts), and work.ts puts them here only when the
 * order really changed something. Nothing here is ever made up, there's no bar that pretends to work. Shown by Foot.tsx, one after the other.
 */
import { create } from 'zustand';
import { useStore } from '@/store/useStore';
import type { Args } from './types';

export interface Made { /** "6 loan officers": what's really there now, up to about 34 letters. */ say: string; /** Where one sees it: an address, or a piece's name. */ path?: string; args?: Args; /** The records that are new: they light up when they come into sight. */ id?: string; ids?: string[] }
export interface Line extends Made { id: number; /** The order it came out of: taken back, it goes too. */ of?: unknown }
interface State { lines: Line[]; /** So many of them were shown by now. */ seen: number; /** All of them stand open, one under the other. */ list: boolean }
export const useBuilt = create<State>()(() => ({ lines: [], seen: 0, list: false }));
let ids = 0;
export const built = {
  add(l: Made | Made[] | undefined, of?: unknown) { const more = (Array.isArray(l) ? l : l ? [l] : []).filter((x) => x.say?.trim()); if (more.length) useBuilt.setState((s) => ({ lines: [...s.lines, ...more.map((x) => ({ ...x, say: x.say.trim().replace(/\.$/, ''), id: ++ids, of }))].slice(-60), seen: Math.min(s.seen, 60 - more.length) })); },
  /** "Take that back": what isn't there any more isn't said any more. */
  back(of: unknown) { useBuilt.setState((s) => { const lines = s.lines.filter((x) => x.of !== of); return lines.length === s.lines.length ? s : { lines, seen: Math.min(s.seen, lines.length), list: s.list && lines.length > 1 }; }); },
  clear() { useBuilt.setState({ lines: [], seen: 0, list: false }); },
  list: (on: boolean) => useBuilt.setState({ list: on }),
};
/** Somebody else, or another business: nothing of the one before. */
let who = useStore.getState().visitor; useStore.subscribe((s) => { if (s.visitor === who) return; who = s.visitor; built.clear(); });
if (typeof window !== 'undefined') Object.assign(window, { klBuilt: built });

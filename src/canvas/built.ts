/**
 * What was just really built for him (Chaim, Dec 25, 1:29 PM: "A person should be freaked out to see that while I'm talking he's actually accomplishing, with the team,
 * stuff for me"). Every order that made something says it in a few words of its own (`made` in assistant/types.ts), out of what stands in the data now,
 * never a promise. The AI's own layer shows them, one after the other (Foot.tsx).
 */
import { create } from 'zustand';
import { useStore } from '@/store/useStore';
import type { Args } from './types';

/** `say`: "6 loan officers", what's really there now, up to about 34 letters. `path`: where one sees it, an address or a piece's name. `id`, `ids`: the records that are new, they light up when they come into sight. */
export interface Made { say: string; path?: string; args?: Args; id?: string; ids?: string[] }
export interface Line extends Omit<Made, 'id'> { id: number; /** The order it came out of: taken back, it goes too. */ of?: unknown }
interface State { lines: Line[]; /** So many of them were shown by now. */ seen: number; /** All of them stand open, one under the other. */ list: boolean }
export const useBuilt = create<State>()(() => ({ lines: [], seen: 0, list: false }));
let count = 0;
export const built = {
  add(l: Made | Made[] | undefined, of?: unknown) { const more = (Array.isArray(l) ? l : l ? [l] : []).filter((x) => x.say?.trim()); if (more.length) useBuilt.setState((s) => ({ lines: [...s.lines, ...more.map(({ id, ...x }) => ({ ...x, say: x.say.trim().replace(/\.$/, ''), ids: [...(id ? [id] : []), ...(x.ids ?? [])], id: ++count, of }))].slice(-60), seen: Math.min(s.seen, 60 - more.length) })); },
  /** "Take that back": what isn't there any more isn't said any more. */
  back(of: unknown) { useBuilt.setState((s) => { const lines = s.lines.filter((x) => x.of !== of); return lines.length === s.lines.length ? s : { lines, seen: Math.min(s.seen, lines.length), list: s.list && lines.length > 1 }; }); },
  clear() { useBuilt.setState({ lines: [], seen: 0, list: false }); },
  list: (on: boolean) => { if (useBuilt.getState().list !== on) useBuilt.setState({ list: on }); },
};
/** Somebody else, or another business: nothing of the one before. */
let who = useStore.getState().visitor; useStore.subscribe((s) => { if (s.visitor === who) return; who = s.visitor; built.clear(); });
if (typeof window !== 'undefined') Object.assign(window, { klBuilt: built });

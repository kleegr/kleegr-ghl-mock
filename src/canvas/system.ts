/**
 * The real Kleegr is what stands on the glass, from the first second on: its own menu, its own top bar, its own pages, laid out as on a desktop, on every
 * size of glass (Chaim, Dec 25, 1:42 PM: "I want to see the regular clear dashboard and not different layouts"). It opens on the Dashboard. To show something the AI
 * goes to its page and the camera comes closer (Over.tsx, camera.ts). Nothing opens on top that Kleegr itself doesn't open.
 */
import { useStore } from '@/store/useStore';
import { shows } from '@/frame/glass';
import { built } from './built';
import { camera } from './camera';
import { alone, pieceAt, pieces } from './list';
import { canvas, stay, useCanvas } from './state';
import type { Piece, Stands } from './types';

export const pieceOf = (s: Stands): Piece => pieces().get(s.name) ?? pieceAt(s.path ?? '/');
export const useSystem = (): boolean => useCanvas((s) => s.on && !s.whole);
export const system = {
  /** It comes on this page. */
  comes(path?: string) { if (!useCanvas.getState().on) canvas.on(); if (path) void canvas.show(path).catch(() => undefined); },
  /** He goes to a page himself: what he was asked stays there. */
  open(path: string) { const { picks, asks, line } = useCanvas.getState(); void canvas.show(path).catch(() => undefined); if (picks.length && !useCanvas.getState().picks.length) useCanvas.setState({ picks, asks, line }); },
  /** The camera goes back: the whole page again. */
  shut() { useCanvas.setState((s) => ({ stands: s.stands.map((x) => (x.where === 'small' ? x : { ...x, where: 'small' as const })) })); void camera.home(); },
  /** It stands there, or it doesn't. */
  room(on: boolean) { alone.page = on; },
};
/** Something new is shown: the list of what was done makes room. */
useCanvas.subscribe((s, was) => { if (s.stands !== was.stands && s.stands.some((x) => x.where === 'big' && !was.stands.includes(x))) built.list(false); });
/** Somebody else, or another business: the whole page again. */
let who = useStore.getState().visitor; useStore.subscribe((s) => { if (s.visitor === who) return; who = s.visitor; void camera.home(0); });
stay.whole = async (home: string) => { useCanvas.setState({ invite: false, full: true }); system.shut(); if (home) await canvas.show(home).catch(() => undefined); };
stay.system = async (path) => { useCanvas.setState({ invite: false }); if (!useCanvas.getState().on) canvas.on(); if (path) await canvas.show(path).catch(() => undefined); else system.shut(); return !(await shows()); };
if (typeof window !== 'undefined') Object.assign(window, { klSystem: system });

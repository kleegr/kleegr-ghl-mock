/**
 * The real Kleegr is the picture, and nothing else (Chaim, Dec 25, 1:42 PM: "I want to see the regular clear dashboard not different layouts"). It stands there
 * from the first second, on its Dashboard, with its own menu and its own bar, and stays. A piece is never cut out or drawn anew: its page opens, the way he would
 * open it himself, and that part of it is lit. Words, ball and answers stand around it.
 */
import { create } from 'zustand';
import { HOME_PLAN } from '@/data/business';
import { useStore } from '@/store/useStore';
import { shows } from '@/frame/glass';
import { system as room } from '@/frame/parts';
import { built } from './built';
import { alone, pieceAt, pieces } from './list';
import { bare, canvas, stay, useCanvas } from './state';
import type { Args, Piece, Stands } from './types';

export const isPage = (p?: Piece): boolean => !!p;
export const pieceOf = (s: Stands): Piece => pieces().get(s.name) ?? pieceAt(s.path ?? '/');

export const useSystem = (): boolean => {
  return useCanvas((s) => s.on && !s.whole);
};
/** What lies on top of his page: nothing, ever. */
export const sheet = (_: Stands[]): Stands | undefined => undefined;
export const system = {
  /** The real Kleegr stands there, on this page. */
  comes(path?: string) { if (!useCanvas.getState().on) canvas.on(); if (path) void canvas.show(path).catch(() => undefined); },
  goes() { /* it always stands there */ },
  /** He opens a page himself: what he was asked stays there. */
  open(path: string) { const { picks, asks, line } = useCanvas.getState(); system.shut(); void canvas.show(path).catch(() => undefined); if (picks.length && !useCanvas.getState().picks.length) useCanvas.setState({ picks, asks, line }); },
  /** Nothing is in front any more, the page stays. */
  shut() { useCanvas.setState((s) => ({ stands: s.stands.map((x) => (x.where === 'small' ? x : { ...x, where: 'small' as const })) })); },
  /** It stands there, or it doesn't: the room around it follows. */
  room(on: boolean) { alone.page = on; room(on); },
};
useCanvas.subscribe((s, was) => { if (s.stands === was.stands) return; const f = s.stands.find((x) => x.where === 'big'); if (f && !was.stands.includes(f)) built.list(false); });
/** "Show me the whole system": it stands there, on the page his trade lives on, else on the Dashboard. */
stay.whole = async (home: string) => { useCanvas.setState({ invite: false, full: true }); system.shut(); await canvas.show(home || '/').catch(() => undefined); };
stay.system = async (path) => { useCanvas.setState({ invite: false }); if (!useCanvas.getState().on) canvas.on(); if (path) await canvas.show(path).catch(() => undefined); else system.shut(); return !(await shows()); };
if (typeof window !== 'undefined') Object.assign(window, { klSystem: system });

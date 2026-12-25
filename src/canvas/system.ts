/**
 * His Kleegr is the picture (Chaim, Dec 25, 12:18 PM: "I don't see the screen... we are expecting to showcase our system"). From the moment one
 * knows his business the whole system stands in the middle, alive, and stays there: his menu, his page. Words, ball and answers stand around it.
 * A piece that is drawn by itself (a card, a talk, a paper, a call) opens on top of the page it belongs to and goes back into it. A piece that is a
 * part of a page isn't cut out: the page itself comes, and that part is lit. The empty first screen stays empty: nobody knows him yet.
 */
import { create } from 'zustand';
import { HOME_PLAN } from '@/data/business';
import { useStore } from '@/store/useStore';
import { useAlone } from '@/frame/alone';
import { shows } from '@/frame/glass';
import { system as room } from '@/frame/parts';
import { built } from './built';
import { alone, pieceAt, pieces } from './list';
import { bare, canvas, stay, useCanvas } from './state';
import type { Args, Piece, Stands } from './types';

interface Sy { /** "Show me the system", before anybody knows his business. */ asked: boolean; /** The page as a piece left it, by address: his board stays the way the last order drew it. */ pages: Record<string, { name: string; args: Args }>; /** "More": every page there is. */ all: boolean }
export const useSy = create<Sy>()(() => ({ asked: false, pages: {}, all: false }));
/** Drawn by itself, and still the whole page: it takes the page's place, nothing opens on top. */
const PAGE = new Set(['deal.board', 'deal.all']);
/** What stands on a page when he comes there by himself. */
const USUAL: Record<string, string> = { '/opportunities': 'deal.all' };
export const isPage = (p?: Piece): boolean => !!p && (!p.draw || PAGE.has(p.name));
export const pieceOf = (s: Stands): Piece => pieces().get(s.name) ?? pieceAt(s.path ?? '/');

export const useSystem = (): boolean => {
  const on = useCanvas((s) => s.on && !s.whole), stands = useCanvas((s) => s.stands.length > 0), asked = useSy((s) => s.asked), known = useStore((s) => s.plan !== HOME_PLAN), plays = useAlone((s) => s.mode === 'plays');
  return on && !plays && (known || asked || stands);
};
/** The one in front, when it lies on top of his page. */
export const sheet = (l: Stands[]): Stands | undefined => { const f = l.find((x) => x.where === 'big'); return f && !isPage(pieceOf(f)) ? f : undefined; };
/** What the page at this address shows: the piece in front, what was there last, or what's usual. Nothing = the page itself. */
export function onPage(path: string, l: Stands[], kept: Sy['pages']): { p: Piece; args: Args } | undefined {
  const at = bare(path), f = l.find((x) => x.where === 'big'), here = f && bare(f.path) === at && isPage(pieceOf(f)) ? { name: f.name, args: f.args } : undefined, was = (here && pieces().has(here.name) ? here : undefined) ?? kept[at] ?? (USUAL[at] ? { name: USUAL[at], args: {} } : undefined), p = was && pieces().get(was.name);
  return p && was ? { p, args: was.args } : undefined;
}
export const system = {
  /** His Kleegr comes, also before anybody knows what he does. */
  comes(path?: string) { useSy.setState({ asked: true, all: false }); if (!useCanvas.getState().on) canvas.on(); if (path) void canvas.show(path).catch(() => undefined); },
  goes() { useSy.setState({ asked: false, pages: {}, all: false }); },
  /** He opens a page himself: what lay on top goes, and what he was asked stays there. */
  open(path: string) { const { picks, asks, line } = useCanvas.getState(); system.shut(); useSy.setState({ all: false }); void canvas.show(path).catch(() => undefined); if (picks.length && !useCanvas.getState().picks.length) useCanvas.setState({ picks, asks, line }); },
  /** The card goes back into the page. */
  shut() { useCanvas.setState((s) => ({ stands: s.stands.map((x) => (x.where === 'small' ? x : { ...x, where: 'small' as const })) })); },
  all(on: boolean) { useSy.setState({ all: on }); if (on) built.list(false); },
  /** It stands there, or it doesn't: the room around it follows. */
  room(on: boolean) { alone.page = on; room(on); },
};
/** What it was asked to point at is over when something else came: the board stands there as always, nothing is lit. */
const calm = ({ to: _to, from: _from, step: _step, ...rest }: Args): Args => rest;
useCanvas.subscribe((s, was) => { if (s.stands === was.stands) return; const f = s.stands.find((x) => x.where === 'big'); if (f && !was.stands.includes(f)) { if (useSy.getState().all) useSy.setState({ all: false }); built.list(false); } if (f && f.path && pieces().has(f.name) && isPage(pieceOf(f)) && !was.stands.includes(f)) useSy.setState((x) => ({ pages: { ...x.pages, [bare(f.path)]: { name: f.name, args: calm(f.args) } }, all: false })); });
/** Somebody else, or another business: nothing of the one before. */
let who = useStore.getState().visitor; useStore.subscribe((s) => { if (s.visitor === who) return; who = s.visitor; useSy.setState({ pages: {}, all: false, ...(s.plan === HOME_PLAN ? { asked: false } : {}) }); });
/** "Show me the whole system": it stands there, on the page his trade lives on. "More": every page there is. */
const whole = async (home: string) => { useCanvas.setState({ invite: false, full: true }); if (!home) { useSy.setState({ asked: true, all: true }); return; } useSy.setState({ asked: true, all: false }); system.shut(); await canvas.show(home).catch(() => undefined); };
stay.whole = whole;
stay.system = async (path) => { useCanvas.setState({ invite: false }); useSy.setState({ asked: true, all: false }); if (!useCanvas.getState().on) canvas.on(); if (path) await canvas.show(path).catch(() => undefined); else system.shut(); return !(await shows()); };
if (typeof window !== 'undefined') Object.assign(window, { klSystem: system });

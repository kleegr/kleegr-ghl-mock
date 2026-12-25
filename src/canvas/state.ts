/** What stands on the empty middle, and how the others call it. Everything that shows it reads this. */
import { create } from 'zustand';
import { useStore } from '@/store/useStore';
import { build } from '@/frame/parts';
import { Problem } from '@/assistant/types';
import { kit, last, pieceAt, pieceFor, pieces, told } from './list';
import type { Args, Piece, Stands, Where } from './types';

export interface Touch { piece: string; what: string; at: number }
interface State {
  /** The middle is the canvas, not the whole Kleegr. */ on: boolean;
  stands: Stands[]; line: string; picks: string[];
  /** The first piece rests and nobody touched it yet. */ invite: boolean; touch: Touch | null; /** his finger is on it right now */ finger: boolean;
  /** The end: all of Kleegr grows out of his pieces. */ whole: '' | 'comes' | 'there';
  /** He pressed the ball once: he knows that one can talk. */ knows: boolean;
  /** The addresses of his pieces: only these stand in his menu at the end. null = the whole menu. */ mine: string[] | null;
}
export const LINE = 'Tell me what you want.';
const EMPTY = { stands: [], line: LINE, picks: [], invite: false, touch: null, finger: false, whole: '', mine: null, knows: false } satisfies Partial<State>;
export const useCanvas = create<State>()(() => ({ on: false, ...EMPTY }));
const get = useCanvas.getState, set = useCanvas.setState, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const bare = (p = '') => p.split(/[?#]/)[0].replace(/\/$/, '') || '/';

/** The way to an address of the page below (Canvas.tsx puts it in). */
export const nav = { go: (_: string) => undefined as void, path: () => '/' };
/** While a command does its work, the pages it opens for itself bring nothing new on the canvas: its own piece stands there. */
let quiet = 0, ids = 0;
export const isQuiet = () => quiet > 0;

const pieceOf = (s: Stands): Piece => pieces().get(s.name) ?? pieceAt(s.path ?? '/');
const same = (a: Args, b: Args) => JSON.stringify(a) === JSON.stringify(b);
const change = (id: number, x: Partial<Stands>) => set((s) => ({ stands: s.stands.map((p) => (p.id === id ? { ...p, ...x } : p)) }));
/** Everybody but `keep` steps back; the one of them that may stay beside it stays. */
const back = (l: Stands[], keep: number, beside: boolean): Stands[] => { const big = beside ? l.find((x) => x.where === 'big' && x.id !== keep)?.id : undefined; return l.map((x) => (x.id === keep ? { ...x, where: 'big' as Where } : { ...x, where: x.id === big ? ('beside' as Where) : ('small' as Where), there: x.id === big && x.there })); };
/** Until it rests, so that the next sentence never runs into it. */
async function rests(id: number, visitor: number) { for (let i = 0; i < 60; i++) { await wait(50); const s = get().stands.find((x) => x.id === id); if (!s || s.there || useStore.getState().visitor !== visitor) return !!s?.there; } return false; }

export interface Shown { ok: boolean; sees: string; finger: string; next: string[] }
async function bring(p: Piece, args: Args, beside: boolean): Promise<Shown> {
  const k = kit(), path = told(p.at, args, k), visitor = useStore.getState().visitor, l = get().stands;
  told(p.part, args, k); p.ready?.(args, k);
  const full = { ...args, ...(p.needs && Object.keys(p.needs).some((n) => /^who/.test(n)) && last.who ? { who: last.who } : {}) };       // from now on it's this one, whoever comes next
  // the same page stands there already: the camera goes from one part of it to the other, the card stays and the board comes around it
  const on = l.find((x) => x.name === p.name && same(x.args, full)) ?? l.find((x) => x.where !== 'small' && !p.draw && !pieceOf(x).draw && !!path && !!x.path && bare(x.path) === bare(path) && (pieceOf(x).wide ?? 0) === (p.wide ?? 0)) ?? l.find((x) => x.name === p.name);
  const id = on?.id ?? ++ids, moved = !on || on.name !== p.name || !same(on.args, full) || on.where !== 'big';
  const now: Stands = { id, name: p.name, args: full, path, where: 'big', there: !moved };
  set((s) => ({ stands: back(on ? s.stands.map((x) => (x.id === id ? now : x)) : [...s.stands, now], id, beside), picks: moved ? [] : s.picks, invite: false, mine: path && s.mine && !s.mine.includes(bare(path)) ? [...s.mine, bare(path)] : s.mine }));
  if (path && bare(nav.path()) !== bare(path)) { quiet++; nav.go(path); setTimeout(() => quiet--, 400); }
  const ok = moved ? await rests(id, visitor) : true; if (ok && !get().touch && get().stands.length === 1) set({ invite: true });
  return { ok, sees: p.shows, finger: p.try, next: (p.next ?? []).filter((n) => pieces().has(n)) };
}
const named = (name: string): Piece => { const n = name.trim(), p = pieces().get(n) ?? (n.startsWith('/') ? pieceAt(n) : [...pieces().values()].find((x) => x.name.replace(/\W/g, '') === n.toLowerCase().replace(/\W/g, ''))); if (!p) throw new Problem(`There's no piece called ${n}.`); return p; };

export const canvas = {
  on() { if (!get().on) { document.documentElement.classList.add('kl-build'); set({ on: true, ...EMPTY }); build(true); } },
  off() { if (!get().on) return; document.documentElement.classList.remove('kl-build'); set({ on: false, ...EMPTY, mine: get().mine }); build(false); },
  /** The piece comes, big, alone. Comes back when it rests. */
  show: (name: string, args: Args = {}) => bring(named(name), args, false),
  /** The same, and the one before stays beside it. */
  add: (name: string, args: Args = {}) => bring(named(name), args, true),
  /** One that stands small gets big again. */
  async focus(name: string | number) { const s = get().stands.find((x) => x.id === name || x.name === name); if (!s) throw new Problem(`${name} isn't there.`); return bring(pieceOf(s), s.args, false); },
  away(name: string) { set((s) => ({ stands: s.stands.filter((x) => x.name !== name) })); },
  clear() { last.who = ''; set({ ...EMPTY }); },
  ask(line: string, picks: string[] = []) { set({ line: line || get().line, picks: picks.map((x) => x.trim()).filter(Boolean).slice(0, 3) }); },
  /** All of Kleegr grows out of his pieces; its menu holds only them. */
  async whole() { const s = get(); if (!s.on) return; const big = s.stands.find((x) => x.where === 'big'); set({ picks: [], invite: false, whole: 'comes', mine: [...new Set(s.stands.flatMap((x) => (x.path ? [bare(x.path)] : [])))] }); if (big?.path) { quiet++; nav.go(big.path); setTimeout(() => quiet--, 600); } for (let i = 0; i < 80 && get().whole === 'comes'; i++) await wait(50); },
  standing: () => get().stands.map((x) => ({ piece: x.name, where: x.where, ...(x.where === 'big' ? { sees: pieceOf(x).shows, finger: pieceOf(x).try } : {}) })),
  list: () => [...pieces().values()].map((p) => ({ name: p.name, shows: p.shows, needs: p.needs ?? {} })),
  touched: () => get().touch,
  /** His finger came down on a piece. */
  finger(piece: string, what: string) { set({ touch: { piece, what, at: Date.now() }, invite: false, finger: true }); addEventListener('pointerup', () => set({ finger: false }), { once: true }); },
  /** Before a command does its work: its piece comes first. Then `done`. */
  async before(command: string, args: Args): Promise<() => void> {
    const p = get().on && !get().whole ? pieceFor(command) : undefined; if (!p) return () => undefined; quiet++; const over = () => { setTimeout(() => quiet--, 300); };
    try { await bring(p, args.who ? { ...args } : args, get().stands.some((x) => x.where === 'big' && x.name !== p.name && pieceOf(x).next?.includes(p.name))); } catch (e) { over(); throw e; } return over;
  },
  /** The page's address changed: he pressed something that leads there, or a command went there that has no piece of its own. */
  went(path: string) {
    const s = get(); if (!s.on || s.whole) return; const on = s.stands.find((x) => x.where !== 'small' && x.path && bare(x.path) === bare(path));
    if (on) { if (on.path !== path) change(on.id, { path }); return; } if (quiet) return; void bring(pieceAt(path), {}, false);
  },
  here: (id: number) => change(id, { there: true }),
};
if (typeof window !== 'undefined') Object.assign(window, { klCanvas: canvas });
/** Somebody else, or another business: nothing of the one before stands there any more. */
let who = useStore.getState().visitor; useStore.subscribe((s) => { if (s.visitor === who) return; who = s.visitor; last.who = ''; if (get().on) { const { line, picks } = get(); set({ ...EMPTY, line, picks }); } else set({ mine: null }); });

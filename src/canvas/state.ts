/** What stands on the empty middle, and how the others call it. Everything that shows it reads this. */
import { REAL } from '@/data/real';
import { create } from 'zustand';
import { useStore } from '@/store/useStore';
import { build } from '@/frame/parts';
import { nowIndustry } from '@/store/industry';
import { Problem } from '@/assistant/types';
import { addr, kit, last, pieceAt, pieceFor, pieces, told } from './list';
import type { Args, Piece, Stands, Where } from './types';

export interface Touch { piece: string; what: string; at: number }
interface State {
  /** The middle is the canvas, not the whole Kleegr. */ on: boolean;
  stands: Stands[]; line: string; picks: string[]; /** Her question to the picks, only while nobody talks. */ asks: string; /** She talks right now (leads.ts says so): then nothing of it is written. */ voice: boolean;
  /** The first piece rests and nobody touched it yet. */ invite: boolean; touch: Touch | null; /** his finger is on it right now */ finger: boolean;
  /** The end: all of Kleegr grows out of his pieces. */ whole: '' | 'comes' | 'there';
  /** He pressed the ball once: he knows that one can talk. */ knows: boolean;
  /** At the end he pressed "More": everything stands in his menu. */ full: boolean;
  /** The addresses of his pieces: only these stand in his menu at the end. null = the whole menu. */ mine: string[] | null;
  /** And how each of his pages stood there. */ kept: Record<string, { name: string; args: Args }>;
}
export const LINE = 'What\'s your business?';
const EMPTY = { stands: [], line: LINE, picks: [], asks: '', invite: false, touch: null, finger: false, whole: '', mine: null, kept: {}, knows: false, full: false } satisfies Partial<State>;
export const useCanvas = create<State>()(() => ({ on: false, voice: false, ...EMPTY }));
/** The addresses in his own small Kleegr, as long as he has it: from the moment it grows out of his pieces until he presses "More" or somebody else comes. */
export const hisOwn = (s: State) => ((!s.on || s.whole) && !s.full ? s.mine : null);
/** It stands there, the camera rests. */
export const grown = (s: State) => !s.on && !!s.mine;
const get = useCanvas.getState, set = useCanvas.setState, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const bare = (p = '') => p.split(/[?#]/)[0].replace(/\/$/, '') || '/';

/** The way to an address of the page below (Canvas.tsx puts it in). */
export const nav = { go: (_: string) => undefined as void, path: () => '/' };
/** While a command does its work, the pages it opens for itself bring nothing new on the canvas: its own piece stands there. */
let quiet = 0, ids = 0, turns = 0;
export const isQuiet = () => quiet > 0;
/** To an address, and it brings no piece: the screen is made ready for the next one. */
export const goQuiet = (path: string) => { quiet++; nav.go(path); stay.turns?.(); setTimeout(() => quiet--, 400); };

/** Where everything begins: the Dashboard, as in the real one (data/real.ts). */
const home = () => (nowIndustry() && !REAL ? '/special' : '/');
const pieceOf = (s: Stands): Piece => pieces().get(s.name) ?? pieceAt(s.path ?? '/');
const same = (a: Args, b: Args) => JSON.stringify(a) === JSON.stringify(b);
const change = (id: number, x: Partial<Stands>) => set((s) => ({ stands: s.stands.map((p) => (p.id === id ? { ...p, ...x } : p)) }));
/** `keep` lies in front; the ones before it lie behind it, as many as one can still read. */
export const BEHIND = 2;
const back = (l: Stands[], keep: number): Stands[] => { const rest = l.filter((x) => x.id !== keep).sort((a, b) => b.turn - a.turn).slice(0, BEHIND).map((x) => x.id); return l.map((x) => ({ ...x, where: x.id === keep ? 'big' : rest.includes(x.id) ? 'behind' : 'small' } as Stands)); };
/** Until it rests, so that the next sentence never runs into it. */
async function rests(id: number, visitor: number) { for (let i = 0; i < 60; i++) { await wait(50); const s = get().stands.find((x) => x.id === id); if (!s || s.there || useStore.getState().visitor !== visitor) return !!s?.there; } return false; }

/** From now on it's about this one: a word on a job's card, or a name. */
function about(who: unknown, k: ReturnType<typeof kit>): string | undefined { const w = String(who).trim().toLowerCase(), o = k.s.opportunities.find((x) => x.id === who) ?? k.s.opportunities.find((x) => x.name.toLowerCase().includes(w)); if (o) last.who = o.contactId; else k.person(who); return o?.id; }
export interface Shown { ok: boolean; sees: string; finger: string; next: string[] }
async function bring(p: Piece, args: Args, by?: string): Promise<Shown> {
  // all of Kleegr stands there already: the page itself comes up in it, big. Only what no page of it shows (a text, the phone) comes onto the empty middle again
  if (!get().on && get().mine) { const k = kit(), at = p.needs && args.who && Object.keys(p.needs).some((n) => /^who/.test(n)) ? (about(args.who, k), addr(p.at, args, k)) : addr(p.at, args, k); if (at) { nav.go(at); for (let i = 0; i < 30 && bare(nav.path()) !== bare(at); i++) await wait(50); return { ok: bare(nav.path()) === bare(at), sees: p.shows, finger: p.try, next: (p.next ?? []).filter((n) => pieces().has(n)) }; } const { mine, kept, knows } = get(); empties(); set({ mine, kept, knows }); }
  const k = kit(), it = p.needs && args.who && Object.keys(p.needs).some((n) => /^who/.test(n)) ? about(args.who, k) : undefined, path = addr(p.at, args, k), visitor = useStore.getState().visitor, l = get().stands;
  const more = p.ready?.(args, k, by) ?? {}; told(p.part, { ...args, ...more }, k);
  const full = { ...more, ...args, ...(p.needs && Object.keys(p.needs).some((n) => /^who/.test(n)) && last.who ? { who: it && /^deal/.test(p.name) ? it : last.who } : {}) };       // from now on it's this one, whoever comes next
  // the same page stands there already: the camera goes from one part of it to the other, the card stays and the board comes around it
  const on = l.find((x) => x.name === p.name && same(x.args, full)) ?? l.find((x) => x.where !== 'small' && !p.draw && !pieceOf(x).draw && !!path && !!x.path && bare(x.path) === bare(path) && (pieceOf(x).wide ?? 0) === (p.wide ?? 0) && pieceOf(x).look === p.look) ?? l.find((x) => x.name === p.name);
  const id = on?.id ?? ++ids, moved = !on || on.name !== p.name || !same(on.args, full) || on.where !== 'big';
  const now: Stands = { id, turn: ++turns, name: p.name, args: full, path, where: 'big', there: !moved };
  set((s) => ({ stands: back(on ? s.stands.map((x) => (x.id === id ? now : x)) : [...s.stands, now], id), picks: moved ? [] : s.picks, invite: false, mine: path && s.mine && !s.mine.includes(bare(path)) ? [...s.mine, bare(path)] : s.mine, kept: path ? { ...s.kept, [bare(path)]: { name: p.name, args: full } } : s.kept }));
  if (path && bare(nav.path()) !== bare(path)) { stay.left = performance.now(); if (stay.walks) await stay.walks(path).catch(() => undefined); if (get().stands.find((x) => x.id === id)?.where === 'big') { quiet++; nav.go(path); setTimeout(() => quiet--, 400); } }
  const ok = moved ? await rests(id, visitor) : true; if (ok && moved && !get().touch && get().stands.length === 1) { set({ invite: true }); invited = performance.now(); gives(); }
  return { ok, sees: p.shows, finger: p.try, next: (p.next ?? []).filter((n) => pieces().has(n)) };
}
/** "It's real. Touch it." has its moment before the answers come, and never lies under them: Low.tsx keeps them back while `waits(s)`. */
let invited = 0;
function gives() { if (get().invite && get().picks.length) setTimeout(() => { if (get().invite && get().picks.length) set({ invite: false }); }, Math.max(0, 2600 - (performance.now() - invited))); }
export const waits = (s: State) => s.on && !s.touch && s.stands.length === 1 && (s.invite || !s.stands[0].there);
const named = (name: string): Piece => { const n = name.trim(), p = pieces().get(n) ?? (n.startsWith('/') ? pieceAt(n) : [...pieces().values()].find((x) => x.name.replace(/\W/g, '') === n.toLowerCase().replace(/\W/g, ''))); if (!p) throw new Problem(`There's no piece called ${n}.`); return p; };

/** On the glass his Kleegr stands there all the time (system.ts says how it comes): then nothing leaves the canvas for it. */
export const stay: { whole?: (home: string) => Promise<void>; system?: (path?: string) => Promise<boolean>; /** The hand goes to that page's line in the menu and presses it (Over.tsx). */ walks?: (path: string) => Promise<void>; /** The new page comes in, so one sees from a few steps away that it's another one. */ turns?: () => void; /** When it last set out for another page. */ left?: number } = {};
const empties = () => { if (get().on) return; document.documentElement.classList.add('kl-build'); set({ on: true, ...EMPTY }); build('build'); };
export const canvas = {
  /** The name of every piece there is. */
  all: () => [...pieces().keys()],
  /** The empty middle. While all of his Kleegr stands there it stays: only `clear` (somebody new, start over) takes it away. */
  on() { if (!get().mine) empties(); },
  off() { if (!get().on) return; document.documentElement.classList.remove('kl-build'); { const { mine, kept, knows, full } = get(); set({ on: false, ...EMPTY, mine, kept, knows, full }); build(mine && !full ? 'his' : ''); } },
  /** The piece comes, big, alone. Comes back when it rests. */
  show: (name: string, args: Args = {}) => bring(named(name), args),
  /** The same: every piece lies on the ones before. */
  add: (name: string, args: Args = {}) => bring(named(name), args),
  /** One that lies behind, or was there before, comes to the front again. */
  async focus(name: string | number) { const s = get().stands.find((x) => x.id === name || x.name === name); if (!s) throw new Problem(`${name} isn't there.`); const { picks, asks, line } = get(), r = await bring(pieceOf(s), s.args); if (picks.length && !get().picks.length) set({ picks, asks, line }); /* what stands open stays open, whichever card he looks at (CHECK 315) */ return r; },
  /** His whole Kleegr stands there, on this page, and stays till `clear`; what lay on top goes back into it. True only when he really sees it. Also from page to page. */
  system: (path?: string): Promise<boolean> => stay.system?.(path) ?? Promise.resolve(false),
  /** "More": all of Kleegr, as it is on his computer. */
  more() { if (get().on && stay.whole) { void stay.whole(''); return; } set({ full: true }); if (!get().on) build(''); },
  away(name: string) { set((s) => ({ stands: s.stands.filter((x) => x.name !== name) })); },
  clear() { last.who = ''; if (!get().on && get().mine) build(''); set({ ...EMPTY }); },
  /** `asks`: her question to these picks. It's only written while nobody talks. */
  ask(line: string, picks: string[] = [], asks = '') { set({ asks, line: line || get().line, picks: picks.map((x) => x.trim()).filter(Boolean).slice(0, get().stands.length ? 3 : 4) }); gives(); },
  /** All of Kleegr grows out of his pieces; its menu holds only them. Is nothing there yet, all of it comes up at once, with its whole menu, on the page his trade lives on. */
  async whole() {
    const s = get(); if (!s.on) return; if (stay.whole) return stay.whole(s.stands.length ? '/' : home());
    if (!s.stands.length) { quiet++; nav.go(home()); setTimeout(() => quiet--, 600); set({ picks: [], invite: false, whole: 'comes', mine: [], full: true }); for (let i = 0; i < 160 && get().on; i++) await wait(50); return; }
    const big = s.stands.find((x) => x.where === 'big'); set({ picks: [], invite: false, whole: 'comes', mine: [...new Set(s.stands.flatMap((x) => (x.path ? [bare(x.path)] : [])))] }); if (big?.path) { quiet++; nav.go(big.path); setTimeout(() => quiet--, 600); } for (let i = 0; i < 160 && get().whole === 'comes'; i++) await wait(50);
  },
  standing: () => get().stands.map((x) => ({ piece: x.name, where: x.where, ...(x.where === 'big' ? { sees: pieceOf(x).shows, finger: pieceOf(x).try } : {}) })),
  list: () => [...pieces().values()].map((p) => ({ name: p.name, shows: p.shows, needs: p.needs ?? {} })),
  touched: () => get().touch,
  /** His finger came down on a piece. */
  finger(piece: string, what: string) { set({ touch: { piece, what, at: Date.now() }, invite: false, finger: true }); addEventListener('pointerup', () => set({ finger: false }), { once: true }); },
  /** Before a command does its work: its piece comes first. Then `done`. */
  async before(command: string, args: Args): Promise<(point?: unknown) => void> {
    // a call stands in its own small window at the top, whatever page is behind it: that one stays (the customer's talk, not the list of calls)
    const p = get().on && !get().whole && !/^phone\.(call|say|pick-up|hang-up)$/.test(command) ? pieceFor(command, args) : undefined; if (!p) return () => undefined; quiet++;
    // a new job for somebody who has one already: the new one is on the card, not the old one of his
    const over = (point?: unknown) => { setTimeout(() => quiet--, 300); const id = point && typeof point === 'object' && 'id' in point ? String(point.id) : '', top = get().stands.find((x) => x.where === 'big'); if (id && top?.name === p.name && p.name === 'deal.card' && top.args.deal !== id && useStore.getState().opportunities.some((o) => o.id === id)) change(top.id, { args: { ...top.args, deal: id, who: id } }); };
    try { await bring(p, p.name === 'these' ? { ...args, area: command.split('.')[0], verb: command.split('.')[1] } : args, command); } catch (e) { over(); throw e; } return over;
  },
  /** The page's address changed: he pressed something that leads there, or a command went there that has no piece of its own. */
  went(path: string) {
    const s = get(); if (!s.on || s.whole) return; const on = s.stands.find((x) => x.where !== 'small' && x.path && bare(x.path) === bare(path));
    if (on) { if (on.path !== path) change(on.id, { path }); return; } if (quiet) return; void bring(pieceAt(path), {}).catch(() => undefined);
  },
  here: (id: number) => change(id, { there: true }),
};
if (typeof window !== 'undefined') Object.assign(window, { klCanvas: canvas });
/** Somebody else, or another business: nothing of the one before stands there any more. */
let who = useStore.getState().visitor; useStore.subscribe((s) => { if (s.visitor === who) return; who = s.visitor; last.who = ''; if (get().on && !get().whole) { const { line, picks, asks, knows } = get(); set({ ...EMPTY, line, picks, asks, knows }); } else if (get().mine) { set({ mine: [], kept: {}, full: true }); if (!get().on) build(''); const his = (n = 0): void => { if (!get().mine) return; if (get().on && n < 160) return void setTimeout(his, 50, n + 1); /* it's still growing */ goQuiet(home()); }; setTimeout(his, 0); } /* another business while all of it stands there: it stays, whole and as big, only now it's that one's */ });
/** "Show me all of it", said and not pressed: the same as More. */
useStore.subscribe((s, was) => { if (s.menuWhole && !was.menuWhole && s.visitor === was.visitor && get().mine) canvas.more(); });

/**
 * The board: which switches are on, and what they do. A switch that goes on does its thing in the Kleegr above right away, and while its page still stands there, once or twice more by
 * itself. No page ever comes without his finger, but while nobody stands there: then the four go on one after the other, all of them go dark again, and it begins anew.
 * Nothing in here waits for an answer, and nothing counts how far he is.
 */
import { create } from 'zustand';
import type { Talk } from '@/assistant/talk';
import { nav } from '@/canvas/state';
import { useAlone, Alone } from '@/frame/alone';
import { useStore } from '@/store/useStore';
import { boards, forget, type Act, type Switch } from './switches';

export interface Board { /** The first four, or the other four. */ side: 0 | 1; on: Record<string, true>; /** What each one did last, in two or three words. */ did: Record<string, string>; /** The sentence on top. Nothing: "switch it on. sit back." */ line: string; /** This one is at it right now. */ busy: string; /** Nobody stands there, it plays by itself. */ alone: boolean }
const EMPTY: Board = { side: 0, on: {}, did: {}, line: '', busy: '', alone: false };
export const useBoard = create<Board>()(() => EMPTY);
const get = useBoard.getState, set = useBoard.setState, S = useStore.getState, sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), talk = () => (window as unknown as { klTalk?: Talk }).klTalk, bare = (p = '') => p.split(/[?#]/)[0];

let turn = 0, ctl = new AbortController(), times: Record<string, number> = {}, again: ReturnType<typeof setTimeout> | undefined, last = { key: '', at: 0 };
/** Switches that are on and couldn't do their thing yet, because he pressed another one meanwhile. They come right after it. */
let owed: Switch[] = [];
/** Whatever runs, it stops, and nothing comes behind it. */
const stops = () => { turn++; ctl.abort(); ctl = new AbortController(); clearTimeout(again); };
export const four = (): Switch[] => boards(S().plan.kit)[get().side];
/** The orders come with the voice, and that one is a second behind the page. */
async function work(my: number) { for (let i = 0; i < 60 && my === turn; i++) { const w = talk()?.work; if (w) return w; await sleep(100); } return undefined; }
async function plays(a: Act, my: number): Promise<string[] | undefined> {
  const w = await work(my), did: string[] = []; if (!w) return undefined;
  for (const x of a.run) { if (my !== turn) return undefined; if (typeof x === 'number') await sleep(x); else { const o = typeof x === 'function' ? x() : x; if (!o) continue; const r = await w.run(o[0], o[1], ctl.signal, () => my === turn); if (my !== turn || !r.ok) return undefined; did.push(r.did); } }
  return my === turn ? did : undefined;
}
/** It does its thing once. Didn't work with this one: with the next one. */
async function does(x: Switch, more = 2): Promise<boolean> {
  stops(); const my = turn; set({ busy: x.key }); let did: string[] | undefined, a: Act | undefined;
  for (let i = 0; i < 3 && !did && my === turn; i++) { a = x.act(times[x.key] ?? 0); times[x.key] = (times[x.key] ?? 0) + 1; if (!a) break; if (a.first) set({ line: a.first }); did = await plays(a, my); }
  if (my !== turn) return false; if (!did || !a) { set({ busy: '', ...(more > 1 ? { line: 'nobody’s waiting there. all done.' } : {}) }); owes(1800); return false; }
  set((s) => ({ busy: '', line: a.says(did), did: { ...s.did, [x.key]: a.tile(did) } })); const at = bare(nav.path());
  if (get().alone) return true; if (useAlone.getState().mode === 'his') Alone.here(); // it just did something for him: he's looking, not gone
  if (owes(2400)) return true;
  // it's on, so it goes on: only while its page stands there, not for ever, and never while he's talking to her
  again = setTimeout(() => { if (my !== turn || !get().on[x.key] || (talk()?.get().state ?? 'rest') !== 'rest') return; if (more > 0 && bare(nav.path()) === at) void does(x, more - 1); else if (four().every((y) => get().on[y.key])) set({ line: ALLON }); }, 6500); return true;
}
/** The next one that waits, after he had time to look at this one. */
function owes(ms: number): boolean { owed = owed.filter((x) => get().on[x.key]); if (!owed.length || get().busy) return false; clearTimeout(again); again = setTimeout(() => { const x = owed.shift(); if (x && get().on[x.key] && !get().busy) void does(x); }, ms); return true; }
const OFF = 'off. that one\u2019s yours again.';
/** That it's off stands there for a moment, then the first words again. */
const off = (line = OFF) => { set({ line }); setTimeout(() => { if (get().line === line) set({ line: '' }); }, 3000); };
/** The same thing pressed twice in one go (a finger that trembles) is one press. */
const twice = (key: string) => { const t = performance.now(), yes = last.key === key && t - last.at < 350; last = { key, at: t }; return yes; };
export const ALLON = 'all on. go home early.';
const rule = (x: Switch, on: boolean) => { if (!x.rule) return; for (const w of S().workflows.filter((y) => x.rule!.test(y.name))) if ((w.status === 'published') !== on) S().switchWorkflow(w.id, on); };
const lit = (x: Switch) => { rule(x, true); set((s) => ({ on: { ...s.on, [x.key]: true } })); };
export const board = {
  press(x: Switch) {
    if (twice(x.key)) return; const b = get().busy, was = b && b !== x.key ? boards(S().plan.kit).flat().find((y) => y.key === b) : undefined; owed = owed.filter((y) => y.key !== x.key);
    if (!get().on[x.key]) { lit(x); if (was && get().on[was.key]) owed.push(was); void does(x); return; }
    if (!was) stops(); rule(x, false); set((s) => { const on = { ...s.on }, did = { ...s.did }; delete on[x.key]; delete did[x.key]; return { on, did, busy: was ? s.busy : '' }; }); off(); owes(900);
  },
  /** By voice, "all of them": the four that stand there, one after the other, or everything off. */
  all(on: boolean) { if (!on) { const l = Object.keys(get().on); stops(); owed = []; for (const x of boards(S().plan.kit).flat()) if (l.includes(x.key)) rule(x, false); set({ on: {}, did: {}, busy: '' }); off('all off. it\u2019s yours again.'); return; } const l = four().filter((x) => !get().on[x.key]); l.forEach(lit); owed.push(...l); if (!owes(100) && !l.length) set({ line: ALLON }); },
  /** The other four. What's on stays on. */
  turns() { if (!twice('turns')) set((s) => ({ side: s.side ? 0 : 1, line: '' })); },
  /** Everything dark, for somebody new or another business. */
  dark(line = '') { stops(); owed = []; times = {}; forget(); set({ ...EMPTY, line }); },
  /** By voice: "switch on the bills". The name of the one it flipped, or nothing. */
  say(words: string): string { const w = words.toLowerCase(), mine = boards(S().plan.kit).flat(), hit = mine.map((x) => ({ x, n: `${x.name} ${x.also ?? ''}`.toLowerCase().split(/\W+/).filter((y) => y.length > 3 && !/^(answer|send|give|with|back|missing)$/.test(y) && w.includes(y.replace(/s$/, ''))).length })).sort((a, b) => b.n - a.n)[0]; if (!hit?.n) { if (!/\b(all|every\w*|both)\b/.test(w)) return ''; board.all(!/\boff\b|\bstop\b/.test(w)); return 'all of them'; } const off = /\boff\b|\bstop\b/.test(w); if (!!get().on[hit.x.key] === !off) return hit.x.name; const side = boards(S().plan.kit)[0].includes(hit.x) ? 0 : 1; if (side !== get().side) set({ side }); board.press(hit.x); return hit.x.name; },
};
/** Nobody there: one after the other goes on. A finger ends it at once, and what it presses counts. */
async function shows() {
  const mine = ++shown, gone = () => mine !== shown || useAlone.getState().mode !== 'empty'; await sleep(5000); if (gone()) return; set({ alone: true });
  for (const x of four()) { if (gone()) return; lit(x); await does(x); if (gone()) return; await sleep(5200); }
  if (gone()) return; set({ line: ALLON }); await sleep(6000); if (gone()) return; board.dark(); Alone.next(); if (!gone()) void shows();
}
let shown = 0;
/** From when it stands there until it goes. */
export function wakes(): () => void {
  let who = S().visitor, mode = useAlone.getState().mode; if (mode === 'empty') void shows();
  const a = useAlone.subscribe((s) => { if (s.mode === mode) return; const was = mode; mode = s.mode; if (s.mode === 'empty') { board.dark(); void shows(); } else if (was === 'empty') { shown++; if (get().alone) board.dark(); } });
  const b = useStore.subscribe((s) => { if (s.visitor === who) return; who = s.visitor; const again = get().alone; board.dark(!again && s.plan.kit ? 'this is your Kleegr now. switch it on.' : ''); if (again) void shows(); });
  Object.assign(window, { klSwitch: board.say, klBoard: board }); return () => { a(); b(); shown++; stops(); };
}


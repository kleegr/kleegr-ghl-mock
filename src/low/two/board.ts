/**
 * The board: which lights are on, and what lies there while they're off. Off is felt: somebody writes in the Kleegr above, and nobody answers. He flips it, and that second it's answered, and
 * the next ones too, without him. Off again, and the next one lies there. All four on: everything that comes is taken care of, and that's the end: "it all runs. go home early."
 * One loop does one thing at a time (lives). What he presses comes first, in his order; what comes by itself gives way at once, and never comes over his own finger in Kleegr.
 * Nobody there: the same, by itself, and dark again.
 */
import { create } from 'zustand';
import type { Talk } from '@/assistant/talk';
import { useAlone, Alone } from '@/frame/alone';
import { useStore } from '@/store/useStore';
import { forget } from './one';
import { boards, forgets, type Act, type Step, type Switch } from './switches';
import { onPhone, pause } from '../hold';

export interface Board { /** The first four, or the other four. */ side: 0 | 1; on: Record<string, true>; /** What each one did last, in two or three words. */ did: Record<string, string>; /** How many lie there and wait for this light. */ waits: Record<string, number>; /** The sentence on top. Nothing: "switch it on. sit back." */ line: string; /** Whose words these are, when somebody writes: the customer's or Kleegr's. */ by: '' | 'them' | 'us'; /** This one is at it right now. */ busy: string; /** Nobody stands there, it plays by itself. */ alone: boolean }
const EMPTY: Board = { side: 0, on: {}, did: {}, waits: {}, line: '', by: '', busy: '', alone: false };
export const useBoard = create<Board>()(() => EMPTY);
export const ALLON = 'it all runs. go home early.', OFF = 'off. that one\u2019s yours again.', GOES = 'it goes on like that. without you.';
const get = useBoard.getState, put = useBoard.setState, S = useStore.getState, sleep = pause, talk = () => (window as unknown as { klTalk?: Talk }).klTalk, all = () => boards().flat();
const say = (line: string, by: Board['by'] = '') => put({ line, by }), quote = (t: string) => `\u201c${t.replace(/'/g, '\u2019')}\u201d`, hears = () => (talk()?.get().state ?? 'rest') !== 'rest';
export const four = (): Switch[] => boards()[get().side];
const allOn = () => four().every((x) => get().on[x.key]);

/** Another number: whatever ran is over. */
let turn = 0, alive = -1, ctl = new AbortController(), wakes_: (() => void) | undefined, times: Record<string, number> = {}, last = { key: '', at: 0 };
/** What he pressed on, in his order. / What lies there. / Off again: that light's next one lies there soon. / Lights that showed already what lies there. / The one that goes on by itself. */
let owed: Switch[] = [], there: Record<string, Act[]> = {}, again: { x: Switch; n: number }[] = [], shown = new Set<string>(), goes: { x: Switch; n: number } | undefined, round = false, his_ = 0;
const poke = () => { wakes_?.(); };
/** A rest that ends at once when he presses something, but not before `least`. */
async function rest(ms: number, least = 0) { if (least) await sleep(least); if (owed.length || ms <= least) return; await new Promise<void>((r) => { const t = setTimeout(r, ms - least); wakes_ = () => { clearTimeout(t); r(); }; }); wakes_ = undefined; }
const stops = () => { turn++; ctl.abort(); ctl = new AbortController(); owed = []; again = []; there = {}; goes = undefined; shown = new Set(); round = false; poke(); };

/** The orders come with the voice, and that one is a second behind the page. */
async function work(my: number) { for (let i = 0; i < 60 && my === turn; i++) { const w = talk()?.work; if (w) return w; await sleep(100); } return undefined; }
async function plays(l: Step[], my: number): Promise<string[] | undefined> {
  const w = await work(my), did: string[] = []; if (!w) return undefined;
  for (const x of l) { if (my !== turn) return undefined; if (typeof x === 'number') { await sleep(x); continue; } const o = typeof x === 'function' ? x() : x; if (o === false) return undefined; if (!o) continue; const r = await w.run(o[0], o[1], ctl.signal, () => my === turn); if (my !== turn || !r.ok) return undefined; did.push(r.did); }
  return my === turn ? did : undefined;
}
const makes = (x: Switch) => { const a = x.act(times[x.key] ?? 0); times[x.key] = (times[x.key] ?? 0) + 1; return a; }, counts = (x: Switch) => put((s) => ({ waits: { ...s.waits, [x.key]: there[x.key]?.length ?? 0 } }));
/** Something comes, and it lies there. `quick`: the light is on, so it isn't there for long. */
async function comes(x: Switch, my: number, quick = false, tell = !quick): Promise<Act | undefined> {
  for (let i = 0; i < 3 && my === turn; i++) { const a = makes(x); if (!a) return undefined; if (!a.lies) return a; if (a.them) say(quote(a.them), 'them'); else if (a.first && tell) say(a.first); if (!(await plays(a.lies, my))) continue;
    (there[x.key] ??= []).push(a); if (!quick) counts(x); return a; }
  return undefined;
}
/** It lies there, and nobody does anything: long enough to feel it. */
async function lies(x: Switch, my: number) { const a = await comes(x, my); if (!a || my !== turn) return; shown.add(x.key); if (get().on[x.key]) return; if (a.them) { await rest(2100, 700); if (my !== turn || get().on[x.key] || owed.length) return; if (a.first) say(a.first); } }
/** The light is on, and this one is taken care of. */
async function does(x: Switch, a: Act, my: number, quick = false): Promise<boolean> {
  there[x.key] = (there[x.key] ?? []).filter((y) => y !== a); counts(x); if (a.us) say(quote(a.us), 'us'); else if (!a.lies && a.first) say(a.first); const t0 = Date.now(), did = await plays(a.run, my); if (!did || my !== turn) return false;
  if (a.us) await rest(1900 - (Date.now() - t0), Math.max(0, 900 - (Date.now() - t0))); if (my !== turn) return false; if (get().on[x.key]) { put((s) => ({ did: { ...s.did, [x.key]: a.tile(did) } })); if (!quick || !a.us) say(a.says(did)); if (!quick && hears()) (window as unknown as { klLeads?: { tell?: (x: string, id: null) => void } }).klLeads?.tell?.(a.says(did), null); /* the voice is on: she says it too */ } if (useAlone.getState().mode === 'his') Alone.here(); return true;
}
/** He flipped it on: whatever lies there is done now. Nothing there: something comes, and it's done. */
async function flips(x: Switch, my: number) {
  put({ busy: x.key }); shown.add(x.key); let ok = false; const l = [...(there[x.key] ?? [])];
  for (const a of l) { if (my !== turn || !get().on[x.key]) break; ok = (await does(x, a, my, a !== l[l.length - 1])) || ok; }
  for (let i = 0; i < 3 && !ok && my === turn && get().on[x.key]; i++) { const a = await comes(x, my, true, true); if (!a || my !== turn) break; if (a.lies) await rest(a.them ? 1100 : 1300, 700); if (my !== turn || !get().on[x.key]) break; ok = await does(x, a, my); }
  if (my !== turn) return; put({ busy: '' }); if (!ok && get().by) say('');
}
/** One more comes, and it's taken care of, nobody pressed anything. */
async function keeps(x: Switch, my: number): Promise<boolean> { put({ busy: x.key }); const a = await comes(x, my, true); if (a?.lies) await rest(a.them ? 1300 : 500, 400); if (my === turn && a?.lies && !get().on[x.key]) { counts(x); again = again.filter((y) => y.x !== x); put({ busy: '' }); await rest(1700); if (my === turn && !get().on[x.key] && a.first && !owed.length) say(a.first); return false; } /* off in between: that one lies there now */ const ok = !!a && my === turn && (await does(x, a, my, true)); if (my === turn) put({ busy: '' }); return ok; }
/** His finger was on Kleegr itself, or the AI listens: nothing comes by itself then. */
const elsewhere = () => hears() || onPhone() || performance.now() - his_ < 25_000 || useAlone.getState().mode !== 'his' || !!document.querySelector('.l2-pop, .sp-note');
async function lives() {
  const my = turn; if (alive === my) return; alive = my;
  while (my === turn) {
    const x = owed.shift();
    if (x) { if (!get().on[x.key]) continue; goes = undefined; await flips(x, my); if (my !== turn) return; goes = { x, n: 2 }; await rest(2300, owed.length ? 700 : 0); continue; }
    if (!elsewhere()) {
      if (allOn() && get().side === 0 && !round) { round = true; for (const y of four()) { if (my !== turn || owed.length || !allOn()) break; await keeps(y, my); await rest(1500, 300); } if (my === turn && !owed.length && allOn()) say(ALLON); else round = false; continue; }
      if (allOn() && get().line !== ALLON) { say(ALLON); continue; }
      if (goes && !allOn() && get().on[goes.x.key]) { const g = goes; if (g.n-- > 0 && (await keeps(g.x, my))) { await rest(1800, 300); if (g.n === 0 && my === turn && !owed.length && goes === g) { say(GOES); await rest(3600); } continue; } if (goes === g) goes = undefined; continue; }
      const p = again.find((y) => !get().on[y.x.key]); if (p) { await rest(1900); if (my !== turn || owed.length || get().on[p.x.key]) continue; await lies(p.x, my); if (--p.n <= 0) again = again.filter((y) => y !== p); await rest(5200); continue; }
      const d = four().find((y) => !get().on[y.key] && !shown.has(y.key)); if (d && !Object.values(get().waits).some(Boolean)) { await rest(get().line ? 1700 : 900); if (my !== turn || owed.length || elsewhere() || get().on[d.key]) continue; shown.add(d.key); await lies(d, my); await rest(4600); if (my === turn && !owed.length && !get().on[d.key]) say(''); continue; }
    }
    await rest(elsewhere() ? 1500 : 60_000);
  }
}
const off = () => { say(OFF); const my = turn; setTimeout(() => { if (my === turn && get().line === OFF) say(''); }, 3000); };
/** The same thing pressed twice in one go (a finger that trembles) is one press. */
const twice = (key: string) => { const t = performance.now(), yes = last.key === key && t - last.at < 350; last = { key, at: t }; return yes; };
/** The real rule of his in Kleegr goes on and off with it. */
const rule = (x: Switch, on: boolean) => { if (!x.rule) return; for (const w of S().workflows.filter((y) => x.rule!.test(y.name))) if ((w.status === 'published') !== on) S().switchWorkflow(w.id, on); };
const lit = (x: Switch) => { rule(x, true); again = again.filter((y) => y.x.key !== x.key); put((s) => ({ on: { ...s.on, [x.key]: true } })); };
const dims = (x: Switch) => { rule(x, false); owed = owed.filter((y) => y.key !== x.key); if (goes?.x.key === x.key) goes = undefined; round = false; put((s) => { const on = { ...s.on }, did = { ...s.did }; delete on[x.key]; delete did[x.key]; return { on, did }; }); };
/** Somebody wants something while it plays by itself: then it's his. */
const his = () => { if (useAlone.getState().mode !== 'empty') return; plays_++; if (get().alone) board.dark(); };
export const board = {
  press(x: Switch) { his(); if (twice(x.key)) return; his_ = -1e9; if (!get().on[x.key]) { lit(x); owed.push(x); } else { dims(x); off(); if (boards()[0].includes(x)) again = [...again.filter((y) => y.x.key !== x.key), { x, n: 2 }]; } poke(); void lives(); },
  /** By voice, "all of them": the four that stand there, one after the other, or everything off. */
  all(on: boolean) { his(); his_ = -1e9; if (!on) { all().filter((x) => get().on[x.key]).forEach(dims); again = []; say('all off. it\u2019s yours again.'); poke(); return; } const l = four().filter((x) => !get().on[x.key]); l.forEach(lit); owed.push(...l); if (!l.length) say(ALLON); poke(); void lives(); },
  /** The other four. What's on stays on. */
  turns() { if (twice('turns')) return; his_ = performance.now(); goes = undefined; put((s) => ({ side: s.side ? 0 : 1, line: '', by: '' })); poke(); },
  /** Everything dark, for somebody new or another business. */
  dark(line = '') { stops(); times = {}; forget(); forgets(); put({ ...EMPTY, line }); },
  /** He told what bothers him, and here's a switch for that (visit/ideas.ts): the first of these that's there and still off goes on. */
  takes(l: string[]): boolean { const mine = all(), x = l.map((k) => mine.find((y) => y.key === k)).find((y) => y && !get().on[y.key]); if (!x) return false; const side = boards()[0].includes(x) ? 0 : 1; if (side !== get().side) put({ side }); board.press(x); return true; },
  /** By voice: "switch on the bills". The name of the one it flipped, or nothing. */
  say(words: string, /** Does every word of his belong to that switch? (visit/gate.ts) */ sure: (name: string) => boolean = () => true): string { const w = words.toLowerCase(), mine = all(), hit = mine.map((x) => ({ x, n: `${x.name} ${x.also ?? ''}`.toLowerCase().split(/[^a-z]+/).filter((y) => y.length > 3 && !/^(answer|send|give|with|back|missing|tell|them|where)$/.test(y) && w.includes(y.replace(/s$/, ''))).length })).sort((a, b) => b.n - a.n)[0]; if (!hit?.n) { if (!/\b(all|every\w*|both)\b/.test(w) || !sure('')) return ''; board.all(!/\boff\b|\bstop\b/.test(w)); return 'all of them'; } if (!sure(`${hit.x.name} ${hit.x.also ?? ''}`)) return ''; const no = /\boff\b|\bstop\b/.test(w); if (!!get().on[hit.x.key] === !no) return hit.x.name; const side = boards()[0].includes(hit.x) ? 0 : 1; if (side !== get().side) put({ side }); board.press(hit.x); return hit.x.name; },
};
/** Nobody there: somebody writes and nobody answers, the light goes on, it's answered, and so on. All of them on, and it's dark again. A finger ends it at once, and what it presses counts. */
async function shows() {
  const mine = ++plays_, gone = () => mine !== plays_ || useAlone.getState().mode !== 'empty'; await sleep(4000); if (gone()) return; put({ alone: true }); const my = turn;
  for (const [i, x] of four().entries()) { await lies(x, my); if (gone()) return; await sleep(2400); if (gone()) return; lit(x); await flips(x, my); if (gone()) return; await sleep(2600); if (!i) for (let k = 0; k < 2; k++) { if (gone()) return; await keeps(x, my); await sleep(900); } if (gone()) return; }
  say(ALLON); await sleep(6000); if (gone()) return; board.dark(); Alone.next(); if (!gone()) void shows();
}
let plays_ = 0;
/** From when it stands there until it goes. */
export function wakes(): () => void {
  let who = S().visitor, mode = useAlone.getState().mode; const begins = () => { if (useAlone.getState().mode === 'empty') void shows(); else if (useAlone.getState().mode === 'his') void lives(); }; begins();
  const a = useAlone.subscribe((s) => { if (s.mode === mode) return; const was = mode; mode = s.mode; if (s.mode === 'empty') { board.dark(); void shows(); } else if (s.mode === 'his' && was !== 'asks') { plays_++; if (get().alone) board.dark(); void lives(); } });
  const b = useStore.subscribe((s) => { if (s.visitor === who) return; who = s.visitor; his_ = -1e9; const again_ = get().alone; board.dark(!again_ && s.plan.kit ? 'this is your Kleegr now. switch it on.' : ''); setTimeout(begins, 0); });
  const c = (e: Event) => { if (e.isTrusted && !(e.target as Element | null)?.closest?.('.l2, #kl-ai')) his_ = performance.now(); }; addEventListener('pointerdown', c, true);
  Object.assign(window, { klSwitch: board.say, klBoard: board }); return () => { a(); b(); removeEventListener('pointerdown', c, true); plays_++; stops(); };
}

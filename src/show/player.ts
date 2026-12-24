import { create } from 'zustand';
import { collect } from '@/assistant/commands';
import { find, Hand, Speed } from '@/assistant/hand';
import { Work } from '@/assistant/work';
import { useLive } from '@/people/live';
import { people } from '@/people/think';
import { nowIndustry, openIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { isMade } from '@/store/base';
import { SCENES, type Beat, type Scene } from './scenes';

/**
 * Nobody touches the screen: the real demo plays by itself, scene after scene, each one from a clean start.
 * The first touch or the first word ends it. What it did is gone before he sees the page again, and the business that was open stays open for him.
 * At the booth it comes back by itself: a minute without anybody, one "Still there?", then everything is clean and it plays again.
 */
interface ShowState { mode: 'off' | 'plays' | 'asks'; /** The card between two scenes, and for a moment when somebody takes over. */ card: '' | 'scene' | 'yours'; title: string; under: string; line: string; scene: string; /** How many scenes it has played, for the long run. */ played: number; left: number; /** Somebody stopped it: it stands still until he lets it go on. */ paused: boolean }
export const useShow = create<ShowState>(() => ({ mode: 'off', card: '', title: '', under: '', line: '', scene: '', played: 0, left: 0, paused: false }));
const set = (p: Partial<ShowState>) => useShow.setState(p), get = useShow.getState, S = useStore.getState;
export const IDLE = 60, ASK = 12;

let turn = 0, ctl = new AbortController(), nav: { go: (p: string) => void; path: () => string } = { go: () => undefined, path: () => '/' }, work: Work | null = null, doing: Promise<unknown> = Promise.resolve(), beatAt = 0, touchedAt = performance.now(), at = 0;
/** talks: is somebody talking with the AI. next: it forgets the last one. */
interface Voice { get: () => { state: string; call: string }; subscribe: (f: () => void) => unknown; next: () => void }
let voice: Voice | null = null;
/** Comes back after a minute without anybody: at the booth yes, at home never, or it would wipe what he made. */
let booth = false, allowed = true, cast: Scene[] = SCENES;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** Waits, and hears at once when somebody takes over. */
async function rest(ms: number, my: number): Promise<boolean> { let end = performance.now() + ms; while (my === turn) { if (get().paused) { await sleep(100); end += 100; continue; } const left = end - performance.now(); if (left <= 0) return true; await sleep(Math.min(100, left)); } return false; }
const most = <T,>(p: Promise<T>, ms: number) => Promise.race([p.catch(() => undefined), sleep(ms)]);
/** A call the show makes itself isn't somebody talking. */
const talking = () => !!voice && (voice.get().state !== 'rest' || (!!voice.get().call && get().mode !== 'plays'));
const clean = (trade?: string) => { useLive.getState().hide(); if (trade) openIndustry(trade); else S().resetDemo(); useStore.setState({ toasts: [] }); work?.forget(); };
const onScreen = (words: string) => { const w = words.toLowerCase(), r = document.getElementById('root'); return !!r && r.innerText.toLowerCase().includes(w); };

async function beat(b: Beat, my: number): Promise<void> {
  beatAt = performance.now();
  if ('line' in b) { set({ line: b.line }); return; }
  if ('call' in b) { void Promise.resolve(b.call()).catch(() => undefined); if (b.hold) await rest(b.hold * 1000, my); return; }
  if ('go' in b) { if (nav.path() !== b.go) nav.go(b.go); await rest(300, my); }
  else if ('do' in b) { doing = work!.run(b.do, b.with ?? {}, ctl.signal, () => my === turn).then((r) => { if (!r.ok && my === turn) note(`${b.do}: ${r.say || 'not possible'}`); }); await most(doing, 25_000); }
  else if ('press' in b) { const t = b.near ? { text: b.press, near: b.near } : b.press; for (let i = 0; i < 20 && my === turn && !find(t); i++) await sleep(100); if (my !== turn) return; doing = Hand.click(t).then((ok) => { if (!ok && my === turn) note(`nothing to press: ${b.press}`); }); await most(doing, 5000); }
  else if ('until' in b) { const end = performance.now() + (b.most ?? 15) * 1000; while (my === turn && performance.now() < end && !onScreen(b.until)) await sleep(150); if (my === turn && !onScreen(b.until)) note(`never came: ${b.until}`); }
  if (my === turn && b.hold) await rest(b.hold * 1000, my);
}
/** What didn't work, for us: window.kleegrShowNotes, the last fifty. */
const note = (words: string) => { const w = window as { kleegrShowNotes?: string[] }; w.kleegrShowNotes = [...(w.kleegrShowNotes ?? []).slice(-49), `${get().scene}: ${words}`]; };

async function run(my: number): Promise<void> {
  while (my === turn) {
    const x = cast[at % cast.length]; at++; if (!x) return;
    beatAt = performance.now(); set({ card: 'scene', title: x.title, under: x.under ?? '', scene: x.name, line: '' }); if (!(await rest(420, my))) return; // the card is there, now everything behind it changes
    Hand.rest(); clean(x.trade); nav.go(x.at ?? '/'); if (!(await rest(1300, my))) return; set({ card: '' }); if (!(await rest(350, my))) return;
    for (const b of x.beats) { while (get().paused && my === turn) await sleep(100); if (my !== turn) return; await beat(b, my); if (my !== turn) return; }
    Hand.rest(); set({ played: get().played + 1 });
  }
}
/** A scene that hangs, whatever the reason, gives way to the next one. Counted in the guard's own seconds: a page nobody can see stands still, and that isn't hanging. */
let seen = 0, stuck = 0;
function guard() { if (beatAt !== seen || get().paused) { seen = beatAt; stuck = 0; } else stuck++; if (get().mode === 'plays' && stuck > 60) { note('hung, went on'); turn++; ctl.abort(); ctl = new AbortController(); void run(turn); } }

export const Show = {
  /** Plays, from a clean start. */
  begin(scenes?: Scene[]) {
    if (!allowed || talking() || get().mode === 'plays') return; if (scenes) { cast = scenes; at = 0; } if (!cast.length) return;
    work ??= new Work({ store: S, patch: (p) => useStore.setState(p), go: (p) => nav.go(p), path: () => nav.path(), root: () => document.getElementById('root') || document.body }, collect(import.meta.glob(['../modules/*/commands.ts', '../people/commands.ts', '../parts/commands.ts'], { eager: true })));
    voice?.next(); turn++; ctl.abort(); ctl = new AbortController(); set({ mode: 'plays', left: 0, paused: false }); void run(turn);
  },
  /** Stands still, or goes on. */
  pause(on: boolean) { set({ paused: on }); },
  /** This scene once more, or so many before it. */
  again(before = 0) { if (get().mode !== 'plays') return; at = Math.max(0, at - 1 - before); set({ paused: false }); turn++; ctl.abort(); ctl = new AbortController(); void run(turn); },
  /** Somebody is there. What the show is just doing ends fast, then it's all gone and the page is his. */
  async stop(trade?: string) {
    if (get().mode === 'asks') { set({ mode: 'off', left: 0 }); touchedAt = performance.now(); return; } if (get().mode !== 'plays') { if (trade) clean(trade); return; }
    const my = ++turn, was = trade ?? nowIndustry()?.key, pace = people.pace; ctl.abort(); touchedAt = performance.now(); set({ mode: 'off', card: 'yours', line: '' }); Hand.rest();
    Speed.k = 60; people.pace = 0.01; await most(doing, 1200); Speed.k = 1; people.pace = pace; if (my !== turn) return;
    clean(was); const p = nav.path(); if (isMade(p.split('/').pop() ?? '') || /\/(detail|workflow)\//.test(p)) nav.go('/'); await sleep(420); if (my === turn) set({ card: '' });
  },
  /** Only for one who opened his own version at home: nothing plays over it. */
  allow(on: boolean) { allowed = on; if (!on && get().mode !== 'off') { turn++; ctl.abort(); Hand.rest(); set({ mode: 'off', card: '', left: 0 }); } },
  /** The AI's talk: a word ends the show, and as long as they talk nobody asks "Still there?". */
  hear(v: Voice) { voice = v; booth = true; v.subscribe(() => { if (talking()) { touchedAt = performance.now(); if (get().mode !== 'off') void Show.stop(); } }); },
  /** Set by the page: how to go somewhere, and where it is. */
  way(go: (p: string) => void, path: () => string) { nav = { go, path }; },
  /** For tests: comes back after a minute like at the booth. */
  atBooth(on = true) { booth = on; },
};

/** His finger or a key. The first one in the show only ends it, unless it's on one of the trades or on the AI. */
function touched(e: Event) {
  if (!e.isTrusted) return; touchedAt = performance.now(); const { mode, card } = get(); if (mode === 'off') { if (card) { e.preventDefault(); e.stopImmediatePropagation(); } return; }
  const t = e.target instanceof Element ? e.target : null; if (mode === 'plays' && t?.closest('[data-ctl]')) return; if (t?.closest('#kl-ai,#kl-tab,#kl-team,[data-ai]')) { void Show.stop(); return; }
  if (e.type === 'pointerdown' || e.type === 'keydown') { swallow = performance.now(); void Show.stop(mode === 'plays' ? t?.closest<HTMLElement>('[data-trade]')?.dataset.trade : undefined); } e.preventDefault(); e.stopImmediatePropagation();
}
/** The rest of that same touch belongs to it: the click that comes after it presses nothing. */
let swallow = -1e9;
function rest1(e: Event) { if (e.isTrusted && performance.now() - swallow < 700) { e.preventDefault(); e.stopImmediatePropagation(); } }

/** Called once by the page. Gives back how to end it. */
export function watchTheRoom(): () => void {
  const first = ['pointerdown', 'keydown', 'wheel'], after = ['pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend']; first.forEach((n) => addEventListener(n, touched, { capture: true, passive: false })); after.forEach((n) => addEventListener(n, rest1, { capture: true, passive: false }));
  const t = setInterval(() => {
    guard(); const m = get().mode; if (talking() || nav.path() === '/free-demo') { touchedAt = performance.now(); return; }
    if (m === 'off' && booth && allowed && performance.now() - touchedAt > IDLE * 1000) { set({ mode: 'asks', left: ASK }); return; }
    if (m === 'asks') { const left = get().left - 1; if (left > 0) set({ left }); else { set({ mode: 'off', left: 0 }); Show.begin(); } }
  }, 1000);
  return () => { clearInterval(t); first.forEach((n) => removeEventListener(n, touched, true)); after.forEach((n) => removeEventListener(n, rest1, true)); };
}

import { create } from 'zustand';
import { collect } from '@/assistant/commands';
import { find, Hand, Speed, unring } from '@/assistant/hand';
import type { Command, Target } from '@/assistant/types';
import { Work } from '@/assistant/work';
import { momentOf } from '@/modules/watch/director';
import { useLive, writes } from '@/people/live';
import { people } from '@/people/think';
import { nowIndustry, openIndustry, readyIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { pickBusiness } from '@/templates/Row';
import { Alone, useAlone } from '@/frame/alone';
import { framed } from '@/frame/parts';
import { lookAtScreen, quiet, stirs } from './still';
import { atOnce } from '@/utils/atOnce';
import { SCENES, type Beat, type Scene } from './scenes';

/**
 * Nobody touches the screen: the real demo plays by itself, scene after scene, each one from a clean start.
 * The first touch or the first word ends it. What it did is gone before he sees the page again, and the business that was open stays open for him.
 * At the booth it comes back by itself: a minute without anybody, one "Still there?", then everything is clean and it plays again.
 */
interface ShowState { mode: 'off' | 'plays' | 'asks'; /** For a moment when somebody takes over. */ card: '' | 'yours' | 'blank'; /** Which business it is, and the big words below. */ title: string; line: string; scene: string; /** How many scenes it has played, for the long run. */ played: number; left: number }
export const useShow = create<ShowState>(() => ({ mode: 'off', card: '', title: '', line: '', scene: '', played: 0, left: 0 }));
const set = (p: Partial<ShowState>) => useShow.setState(p), get = useShow.getState, S = useStore.getState;
export const IDLE = 60, ASK = 20;
useShow.subscribe((s, was) => { if ((s.mode === 'plays') !== (was.mode === 'plays')) lookAtScreen(s.mode === 'plays'); });
const PACE = people.pace;

let turn = 0, ctl = new AbortController(), nav: { go: (p: string) => void; path: () => string } = { go: () => undefined, path: () => '/' }, work: Work | null = null, doing: Promise<unknown> = Promise.resolve(), beatAt = 0, touchedAt = performance.now(), at = 0;
/** talks: is somebody talking with the AI. next: it forgets the last one. */
interface Voice { get: () => { state: string; call: string }; subscribe: (f: () => void) => unknown; next: () => void }
let voice: Voice | null = null;
/** Comes back after a minute without anybody: at the booth yes, at home never, or it would wipe what he made. */
let commands: Command[] | undefined;
let booth = false, allowed = true, cast: Scene[] = SCENES;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** Waits, and hears at once when somebody takes over. */
async function rest(ms: number, my: number): Promise<boolean> { const end = performance.now() + ms; while (my === turn) { const left = end - performance.now(); if (left <= 0) return true; await sleep(Math.min(100, left)); } return false; }
/** Goes on as soon as nothing new has come for so many seconds, at the latest at that time. */
async function calm(seconds: number, my: number, latest: number): Promise<boolean> { while (my === turn) { if (performance.now() >= latest || quiet(seconds)) return true; await sleep(80); } return false; }
const END = 3;
const most = <T,>(p: Promise<T>, ms: number) => Promise.race([p.catch(() => undefined), sleep(ms)]);
const talking = () => !!voice && (voice.get().state !== 'rest' || !!voice.get().call);
const clean = (trade?: string) => { useLive.getState().hide(); if (trade) openIndustry(trade); else S().resetDemo(); useStore.setState({ toasts: [] }); work?.forget(); };
const onScreen = (words: string) => { const w = words.toLowerCase(), r = document.getElementById('root'); return !!r && r.innerText.toLowerCase().includes(w); };

const person = (name: string) => S().contacts.find((c) => `${c.firstName} ${c.lastName}`.trim() === name) ?? S().contacts.find((c) => c.firstName === name.split(' ')[0]);
/** Another hour, at once and quietly: what falls due on the way happens, but no phone lights up for it. */
function setClock(words: string, before = 0) {
  const t = (momentOf(words) ?? 0) - before; if (t <= 0) return; const rest = () => S().runs.filter((r) => !r.endedAt && r.contactId !== S().pace.who).forEach((r) => S().stopRun(r.id, 'Over'));
  rest(); useLive.setState({ hush: true }); S().moveClock(t); rest(); setTimeout(() => useLive.setState({ hush: false }), 1200); // what thirty others would get on the way isn't this story
}
/** The businesses on top, wherever they stand. */
const tradeButton = (key: string) => [...document.querySelectorAll<HTMLElement>(`[data-trade="${key}"],#kl-row button[data-key="${key}"]`)].find((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth; }) ?? null;
async function wake(my: number) { for (const b of document.querySelectorAll<HTMLElement>('[data-trade],#kl-row button[data-key]')) { if (my !== turn) return; b.animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(1.09)', filter: 'brightness(1.9)' }, { transform: 'none', filter: 'none' }], { duration: 620, easing: 'ease-out' }); if (!(await rest(190, my))) return; } }

async function beat(b: Beat, my: number, t0: number): Promise<void> {
  if (b.at && !(await calm(2.2, my, t0 + b.at * 1000))) return; beatAt = performance.now(); if (b.line !== undefined || 'row' in b) stirs(); if (b.line !== undefined && !('until' in b)) set({ line: b.line });
  const pressing = async (t: Target) => { for (let i = 0; i < 25 && my === turn && !find(t); i++) await sleep(100); if (my !== turn) return; doing = Hand.click(t).then((ok) => { if (!ok && my === turn) note(`nothing to press: ${JSON.stringify(b)}`); }); await most(doing, 5000); };
  if ('go' in b) { if (nav.path() !== b.go) nav.go(b.go); await rest(300, my); }
  else if ('talk' in b) { const c = person(b.talk); const v = c && S().conversations.find((x) => x.contactId === c.id); if (v) { S().setFocus('conversation', v.id); nav.go('/conversations'); await rest(500, my); } else note(`no talk with ${b.talk}`); }
  else if ('do' in b) { doing = work!.run(b.do, b.with ?? {}, ctl.signal, () => my === turn).then((r) => { if (!r.ok && my === turn) note(`${b.do}: ${r.say || 'not possible'}`); }); await most(doing, 25_000); unring(); }
  else if ('press' in b) await pressing(b.near ? { text: b.press, near: b.near } : b.press);
  else if ('fill' in b) { doing = Hand.fill(b.into, b.fill).then((ok) => { if (!ok && my === turn) note(`nowhere to write: ${b.into}`); }); await most(doing, 5000); }
  else if ('writes' in b) { const c = person(b.writes); if (c) { void writes(c.id, b.words, { channel: b.by ?? 'sms' }); } else note(`nobody called ${b.writes}`); }
  else if ('clock' in b) setClock(b.clock, 3000);
  else if ('row' in b) void wake(my);
  else if ('top' in b) document.querySelectorAll('#root *').forEach((e) => { if (e.scrollTop > 0 && e.clientHeight > 300 && !e.closest('[data-tour^="people"]')) e.scrollTo({ top: 0, behavior: 'smooth' }); });
  else if ('until' in b) { let left = (b.most ?? 15) * 1000, t = performance.now(); while (my === turn && left > 0 && !onScreen(b.until)) { await sleep(150); const n = performance.now(); left -= Math.min(400, n - t); t = n; } /* a computer that stood still for ten seconds didn't give the others ten seconds to answer */ if (my !== turn) return; if (!onScreen(b.until)) note(`never came: ${b.until}`); else if (b.line !== undefined) { set({ line: b.line }); stirs(); } }
  if (my === turn && b.hold) await rest(b.hold * 1000, my);
}
/** What didn't work, for us: window.kleegrShowNotes, the last fifty. */
const note = (words: string) => { const w = window as { kleegrShowNotes?: string[] }; w.kleegrShowNotes = [...(w.kleegrShowNotes ?? []).slice(-49), `${get().scene}: ${words}`]; };

/** The scene that's on at that place, and the place itself: after the last one comes the next round, which leaves some out and has others. */
function sceneAt(n: number): [Scene | undefined, number] { for (let i = 0; i < 2; i++) { const round = Math.floor(n / 100) + 1, x = cast.filter((y) => !y.turn || y.turn === (round % 2 ? 1 : 2))[n % 100]; if (x) return [x, n]; n = round * 100; } return [undefined, n]; }
async function run(my: number): Promise<void> {
  while (my === turn) {
    const [x, now] = sceneAt(at); if (!x) return; at = now + 1;
    beatAt = performance.now(); people.pace = 0.6; people.ready = true; dispatchEvent(new CustomEvent('kl-bring', { detail: x.trade })); if (document.querySelector('.fr-names')) await rest(900, my); const b = tradeButton(x.trade); if (b) { await most(Hand.tap(b), 1500); if (my !== turn) return; } // the finger picks the next business, and the whole system is that one
    const page = x.page ?? '/'; atOnce(() => {
      clean(x.trade); if (x.when) setClock(x.when); const star = x.star && person(x.star); if (star) S().setPace({ ms: 450, who: star.id });
      set({ title: x.title, scene: x.name, line: '' }); nav.go(page);
    }); const t0 = performance.now(); if (!(await rest(350, my))) return; Hand.rest(); if (nav.path() !== page) nav.go(page); // the page of something that's gone now sent us home
    for (const y of x.beats) { await beat(y, my, t0); if (my !== turn) return; }
    const over = performance.now(), next = sceneAt(at)[0]; if (next && next.trade !== x.trade) { if (!(await calm(1, my, over + 6000))) return; readyIndustry(next.trade); } // the picture stands still for a moment anyway: the next business gets ready behind it
    if (!(await calm(END, my, over + 15_000))) return; Hand.rest(); set({ played: get().played + 1 }); // three seconds after the last thing happened, however long the story was
  }
}
/** A scene that hangs, whatever the reason, gives way to the next one. Counted in the guard's own seconds: a page nobody can see stands still, and that isn't hanging. */
let seen = 0, stuck = 0;
function guard() { if (beatAt !== seen) { seen = beatAt; stuck = 0; } else stuck++; if (get().mode === 'plays' && stuck > 60) { note('hung, went on'); turn++; ctl.abort(); ctl = new AbortController(); void run(turn); } }

export const Show = {
  scenes: SCENES,
  /** Plays, from a clean start. */
  begin(scenes?: Scene[]) {
    if (framed() && !scenes) { if (get().mode !== 'off') set({ mode: 'off', left: 0 }); Alone.begin(); return; } // the tall screen starts empty and looks after itself (frame/alone.ts)
    if (!allowed || talking() || get().mode === 'plays') return; if (scenes) { cast = scenes; at = 0; } if (!cast.length) return;
    work ??= new Work({ store: S, patch: (p) => useStore.setState(p), go: (p) => nav.go(p), path: () => nav.path(), root: () => document.getElementById('root') || document.body }, commands ?? collect(import.meta.glob(['../modules/*/commands.ts', '../people/commands.ts', '../parts/commands.ts'], { eager: true })));
    voice?.next(); turn++; ctl.abort(); ctl = new AbortController(); set({ mode: 'plays', left: 0 }); useLive.setState({ stage: true }); void run(turn);
  },
  /** Somebody is there. What the show is just doing ends fast, then it's all gone and the page is his. `then` is what he pressed: it opens with that same press. */
  async stop(trade?: string, then?: () => void) {
    if (get().mode === 'asks') { set({ mode: 'off', left: 0 }); touchedAt = performance.now(); return; } if (get().mode !== 'plays') { if (trade) clean(trade); return; }
    const my = ++turn, was = trade ?? nowIndustry()?.key; ctl.abort(); touchedAt = performance.now(); set({ mode: 'off', card: then ? 'blank' : 'yours', line: '' }); Hand.rest();
    Speed.k = 60; people.pace = 0.01; await most(doing, 1200); Speed.k = 1; people.pace = PACE; people.ready = false; if (my !== turn) return;
    useLive.setState({ stage: false }); atOnce(() => { clean(was); nav.go(was ? '/special' : '/'); }); if (trade && 'klTalk' in window) pickBusiness(trade); /* he picked it himself, so the helper hears it too */ await sleep(then ? 140 : 420); if (my !== turn) return; if (was && nav.path() === '/') { nav.go('/special'); if (then) await sleep(80); } set({ card: '' }); then?.();
  },
  /** Only for one who opened his own version at home: nothing plays over it. */
  allow(on: boolean) { allowed = on; if (!on && get().mode !== 'off') { turn++; ctl.abort(); Hand.rest(); set({ mode: 'off', card: '', left: 0 }); } },
  /** The AI's talk: a word ends the show, and as long as they talk nobody asks "Still there?". */
  hear(v: Voice) { voice = v; booth = true; v.subscribe(() => { if (talking()) { touchedAt = performance.now(); if (get().mode !== 'off') void Show.stop(); } }); },
  /** The small messages in the corner would lie over the phones. */
  quiet() { if (get().mode === 'plays' && S().toasts.length) useStore.setState({ toasts: [] }); },
  /** Set by the page: how to go somewhere, and where it is. */
  way(go: (p: string) => void, path: () => string) { nav = { go, path }; },
  /** For tests without a browser: the commands, already collected. */
  tools(c: Command[]) { commands = c; },
  /** For tests: comes back after a minute like at the booth. */
  atBooth(on = true) { booth = on; },
};

/** His finger or a key. The first one in the show only ends it, unless it's on something that stands around the pages: a trade, the sign up, the AI. That opens with the same press. On "Still there?" his own page lies there, so what he presses counts. */
function touched(e: Event) {
  if (!e.isTrusted) return; touchedAt = performance.now(); if (e.type === 'pointerdown') owed = false; const { mode, card } = get(); const t = e.target instanceof Element ? e.target : null, ai = t?.closest('#kl-ai,#kl-tab,#kl-team'); if (mode === 'plays' && t?.closest('.fr-names')) return; /* the names glide with his finger; the one he presses ends it (frame/Names.tsx) */ if (mode === 'off') { if (card && !ai) { e.preventDefault(); e.stopImmediatePropagation(); } return; }
  if (ai) { const field = t?.closest<HTMLElement>('input,textarea'); void Show.stop(undefined, field ? () => { if (field.isConnected) field.focus(); } : undefined); return; }
  if (mode === 'asks' && e.type === 'pointerdown' && !onQuestion(e as PointerEvent)) { void Show.stop(); return; }
  const around = mode === 'plays' && e.type === 'pointerdown' ? t?.closest<HTMLElement>('.fr-top button,.ca-top button,.fr-dots,.fr-main,#kl-row button:not([data-key])') : null; if (around) { swallow = performance.now(); owed = true; void Show.stop(undefined, () => { if (around.isConnected) around.click(); }); e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (e.type === 'pointerdown' || e.type === 'keydown') { swallow = performance.now(); owed = e.type === 'pointerdown'; const b = t?.closest<HTMLElement>('[data-trade],#kl-row button[data-key]'); void Show.stop(mode === 'plays' ? b?.dataset.trade ?? b?.dataset.key : undefined); } e.preventDefault(); e.stopImmediatePropagation();
}
/** Right on the question itself: that only says he's there, whatever lies under it. */
const onQuestion = (e: PointerEvent) => { const r = document.querySelector('[data-still]')?.getBoundingClientRect(); return !!r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
/** The rest of that same touch belongs to it: the click that comes after it presses nothing. */
let swallow = -1e9, owed = false; // its click is still to come: on a slow computer, or when he holds his finger there, that takes longer than any time one could wait
function rest1(e: Event) { if (e.isTrusted && (owed || performance.now() - swallow < 700)) { if (e.type === 'click') owed = false; e.preventDefault(); e.stopImmediatePropagation(); } }

/** Called once by the page. Gives back how to end it. */
export function watchTheRoom(): () => void {
  const first = ['pointerdown', 'keydown', 'wheel'], after = ['pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend']; first.forEach((n) => addEventListener(n, touched, { capture: true, passive: false })); after.forEach((n) => addEventListener(n, rest1, { capture: true, passive: false }));
  const t = setInterval(() => {
    guard(); if (useAlone.getState().mode !== 'off') return; const m = get().mode; if (talking() || nav.path() === '/free-demo') { touchedAt = performance.now(); return; }
    if (m === 'off' && booth && allowed && performance.now() - touchedAt > IDLE * 1000) { set({ mode: 'asks', left: ASK }); return; }
    if (m === 'asks') { const left = get().left - 1; if (left > 0) set({ left }); else { set({ mode: 'off', left: 0 }); Show.begin(); } }
  }, 1000);
  // everything one sees happens inside Kleegr: no phone comes up beside it while it plays
  const off = useStore.subscribe((s, was) => { if (s.toasts !== was.toasts) Show.quiet(); }), dark = useLive.subscribe((x) => { if (!x.stage && get().mode === 'plays') useLive.setState({ stage: true }); });
  return () => { off(); dark(); clearInterval(t); first.forEach((n) => removeEventListener(n, touched, true)); after.forEach((n) => removeEventListener(n, rest1, true)); };
}

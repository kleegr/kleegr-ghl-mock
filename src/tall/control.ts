/** What the bottom of the screen does: who has the hand on Kleegr, the AI or he himself, and the way back. */
import { create } from 'zustand';
import type { Talk } from '@/assistant/talk';
import { changes, picture, undo } from '@/assistant/back';
import { Hand } from '@/assistant/hand';
import { useShow } from '@/show/player';
import { useStore } from '@/store/useStore';

interface Control { /** Whose hand it is right now. */ who: 'ai' | 'you'; /** The businesses stand open. */ open: boolean; /** Is there a step to go back, and one to show again. */ back: boolean; again: boolean }
export const useControl = create<Control>(() => ({ who: 'ai', open: true, back: false, again: false }));
const set = (p: Partial<Control>) => useControl.setState(p), S = useStore.getState;
export const talk = () => (window as unknown as { klTalk?: Talk }).klTalk;

/** How everything stood before each step, his own and the AI's: the lists as they were, nothing is copied. */
let way: { go: (p: string) => void; path: () => string } = { go: () => undefined, path: () => '/' }, steps: { path: string; was: ReturnType<typeof picture> }[] = [];
export const paths = (w: typeof way) => { way = w; };
const note = () => { steps = [...steps.slice(-29), { path: way.path(), was: picture(S()) }]; set({ back: true }); };
const forget = () => { steps = []; set({ back: false, again: false }); };

/** One step back, whoever made it: the page he was on, and everything on it the way it stood. */
export function stepBack() {
  const t = talk(); if (t?.work.busy) return; Hand.rest();
  for (let x = steps.pop(); x; x = steps.pop()) {
    const l = changes(x.was, S()); if (!l.length && x.path === way.path()) continue;
    useStore.setState(undo(l, S())); if (x.path !== way.path()) way.go(x.path); if (t?.line.on) t.line.know('He pressed "One step back": the last step is undone, the screen is as it was before it.'); break;
  }
  set({ back: steps.length > 0 });
}
export const showAgain = () => { const t = talk(); if (t) void t.work.again(); };
export function takeOver() { if (useControl.getState().who === 'you') return; set({ who: 'you', open: false }); Hand.rest(); if (useShow.getState().mode === 'plays') return; talk()?.handsOff(); }
export function giveBack() { set({ who: 'ai', open: false }); talk()?.handsOn(); }
/** The question "Start over?" and what it does are the assistant's own. */
export const startOver = () => document.querySelector<HTMLElement>('#kl-ai .over')?.click();

/** Listens once: his finger on the page, the AI's work, and a new visitor. */
export function watch(): () => void {
  const finger = (e: Event) => { if (!e.isTrusted || !(e.target instanceof Element) || !e.target.closest('#root')) return; note(); takeOver(); };
  document.addEventListener('pointerdown', finger, true); let off: (() => void) | undefined, was = 'rest';
  const t = setInterval(() => { const k = talk(); if (!k) return; clearInterval(t); k.work.step = note; off = k.subscribe(() => { const v = k.get(); if (v.hand || (was === 'rest' && v.state !== 'rest')) set({ who: 'ai', ...(was === 'rest' ? { open: false } : {}) }); was = v.state; set({ again: !!k.work.last }); }); }, 200);
  const plays = useShow.subscribe((s, w) => { if (s.mode === 'plays' && w.mode !== 'plays') { forget(); set({ who: 'ai', open: true }); } }), fresh = useStore.subscribe((s, w) => { if (s.demoRevision !== w.demoRevision || s.visitor !== w.visitor) { forget(); if (talk()?.get().state === 'rest') set({ who: 'ai', open: true }); } });
  return () => { document.removeEventListener('pointerdown', finger, true); clearInterval(t); off?.(); plays(); fresh(); };
}

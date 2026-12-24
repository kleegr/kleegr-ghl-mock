/** One step back, whoever made it, his finger or the AI: the page he was on, and everything on it the way it stood. */
import { create } from 'zustand';
import type { Talk } from '@/assistant/talk';
import { changes, picture, undo } from '@/assistant/back';
import { Hand } from '@/assistant/hand';
import { useStore } from '@/store/useStore';

export const useSteps = create<{ back: boolean; again: boolean }>(() => ({ back: false, again: false }));
const S = useStore.getState, talk = () => (window as unknown as { klTalk?: Talk }).klTalk;
/** How everything stood before each step: the lists as they were, nothing is copied. */
let way: { go: (p: string) => void; path: () => string } = { go: () => undefined, path: () => '/' }, steps: { path: string; was: ReturnType<typeof picture> }[] = [];
const note = () => { steps = [...steps.slice(-29), { path: way.path(), was: picture(S()) }]; useSteps.setState({ back: true }); };
export const forget = () => { steps = []; useSteps.setState({ back: false, again: false }); };
export function stepBack() {
  const t = talk(); if (t?.work.busy) return; Hand.rest();
  for (let x = steps.pop(); x; x = steps.pop()) {
    const l = changes(x.was, S()); if (!l.length && x.path === way.path()) continue;
    useStore.setState(undo(l, S())); if (x.path !== way.path()) way.go(x.path); if (t?.line.on) t.line.know('He pressed "One step back": the last step is undone, the screen is as it was before it.'); break;
  }
  useSteps.setState({ back: steps.length > 0 });
}
export const showAgain = () => void talk()?.work.again();
export function watchSteps(w: typeof way): () => void {
  way = w; let off: (() => void) | undefined; const finger = (e: Event) => { if (e.isTrusted && e.target instanceof Element && e.target.closest('#root')) note(); };
  document.addEventListener('pointerdown', finger, true);
  const t = setInterval(() => { const k = talk(); if (!k) return; clearInterval(t); k.work.noted = note; off = k.subscribe(() => { const again = !!k.work.last; if (again !== useSteps.getState().again) useSteps.setState({ again }); }); }, 200);
  const fresh = useStore.subscribe((s, was) => { if (s.demoRevision !== was.demoRevision || s.visitor !== was.visitor) forget(); });
  return () => { document.removeEventListener('pointerdown', finger, true); clearInterval(t); off?.(); fresh(); };
}

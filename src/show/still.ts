/**
 * Lane 7. How long nothing new has come to the screen. A story in the show goes on when it's quiet, not after a time somebody once measured:
 * on a fast computer everything is there sooner, and then the screen stood still for up to twenty seconds.
 */
import { peopleBusy, useLive } from '@/people/live';
let last = performance.now(), watch: MutationObserver | undefined;
/** Something is new, or the story itself just did something. */
export const stirs = () => { last = performance.now(); };
/** What the hand and its light do is the way there, not something new to read. */
const counts = (m: MutationRecord) => { const e = (m.target instanceof Element ? m.target : m.target.parentElement); return !!e && !e.closest('[data-hand],#kl-row,[data-quiet]') && (m.type !== 'attributes' || e.getClientRects().length > 0); };
/** Looks at the page as long as the show plays, and only then. */
export function lookAtScreen(on: boolean): void {
  watch?.disconnect(); watch = undefined; stirs(); const root = on && document.getElementById('root'); if (!root) return;
  let was = root.textContent; watch = new MutationObserver((l) => { if (!l.some(counts)) return; const now = root.textContent; if (now !== was) { was = now; stirs(); } /* drawn once more with the same words isn't new to anybody */ }); watch.observe(root, { childList: true, characterData: true, subtree: true });
}
export const stillFor = () => (performance.now() - last) / 1000;
/** Quiet for so many seconds, and nobody is just about to write or sign. Somebody who takes his time holds it up for a moment, not for long. */
export const quiet = (seconds: number) => { const n = stillFor(); return n >= seconds + 1 || (n >= seconds && !peopleBusy() && !Object.keys(useLive.getState().typing).length); };

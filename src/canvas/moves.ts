/**
 * Where a piece comes from and where it goes: out of the ball, and back into it. So one sees who brings it, without a word. Only shifted and
 * made bigger, nothing is painted anew on the way.
 */
import { real } from '@/frame/eyes';
import { ball } from '@/frame/signs';
import { origin } from './Over';
import { useCanvas } from './state';

interface At { x: number; y: number; w: number; h: number }
/** The ball in the canvas's own points. */
function from(w: HTMLElement, to: At): { x: number; y: number } | null { const b = origin() ?? ball(), p = w.parentElement; if (!b || !p) return null; const r = real.rect(p), k = r.width / p.offsetWidth; return k ? { x: (b.x - r.left) / k - to.w / 2, y: (b.y - r.top) / k - to.h / 2 } : null; }
export function comes(w: HTMLElement, to: At, ms: number): void {
  const b = from(w, to); if (!w.animate) return;
  w.animate(b ? [{ opacity: 0, translate: `${b.x}px ${b.y}px`, scale: 0.12 }, { opacity: 1, offset: 0.3 }, { opacity: 1, translate: `${to.x}px ${to.y}px`, scale: 1 }] : [{ opacity: 0, scale: 0.88 }, { opacity: 1, scale: 1 }], { duration: ms, easing: 'cubic-bezier(.22,.9,.24,1)' });
}
/** The screen is empty again: the last picture of it goes back into the ball. When another piece came over it, nobody sees it go. */
export function leaves(w: HTMLElement, deep: boolean): void {
  const p = w.parentElement; if (deep || !p || !w.animate || !useCanvas.getState().on || (useCanvas.getState().stands.length && !document.documentElement.classList.contains('kl-sys'))) return; /* on top of his Kleegr every card goes back to where it came from */
  const g = w.cloneNode(true) as HTMLElement, r = { x: 0, y: 0, w: w.offsetWidth, h: w.offsetHeight }, b = from(w, r); if (!b || !r.w) return; g.classList.add('cv-ghost'); g.setAttribute('aria-hidden', 'true'); g.removeAttribute('data-piece');
  requestAnimationFrame(() => { if (!p.isConnected) return; p.append(g); const over = () => g.remove(); g.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0, translate: `${b.x}px ${b.y}px`, scale: 0.12 }], { duration: 420, easing: 'cubic-bezier(.6,.05,.7,.3)' }).finished.then(over, over); setTimeout(over, 900); });
}

/**
 * The glass answers every finger in the same moment, wherever it comes down: a soft light under it. A button that has much to do still answers
 * right away, and where there's nothing to press one sees that the screen felt it. Two spots that are used again and again, only made bigger and paler.
 */
let on = false, next = 0; const spots: HTMLElement[] = [];
export function feels(): void {
  if (on || typeof document === 'undefined' || !document.documentElement?.append) return; on = true;
  addEventListener('pointerdown', (e) => {
    if (!e.isTrusted || !document.documentElement.classList.contains('kl-frame')) return; let s = spots[next]; if (!s) { s = spots[next] = document.createElement('i'); s.className = 'kl-felt'; s.setAttribute('aria-hidden', 'true'); document.documentElement.append(s); } next = (next + 1) % 3; if (!s.animate) return;
    s.style.left = `${e.clientX}px`; s.style.top = `${e.clientY}px`; s.getAnimations?.().forEach((a) => a.cancel()); s.animate([{ opacity: 0.55, transform: 'scale(.35)' }, { opacity: 0.4, transform: 'scale(.85)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.15)' }], { duration: 460, easing: 'cubic-bezier(.2,.7,.3,1)' });
  }, { capture: true, passive: true });
}

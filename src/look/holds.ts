/**
 * NOTHING MOVES UNDER HIS FINGER. Nobody was there, he touches the glass, and the big picture turns into the page of the talk: that waits until his finger is up again and what he pressed has heard it. Before, the writing field was somewhere else
 * before the press was through, and it went to what stood there then (coordinator, Dec 27, 7:39 PM). It has to be there before the page itself hears the finger (frame/alone.ts), so it listens from the first moment on.
 */
import { useSyncExternalStore } from 'react';
import { nav } from '@/canvas/state';

/** Longer than that nobody presses: a finger that only lies there doesn't hold the page up (ms). */ const MOST = 1400;
let on = false, from = '', t: ReturnType<typeof setTimeout> | undefined; const tells = new Set<() => void>();
const lets = () => { clearTimeout(t); if (!on) return; on = false; tells.forEach((f) => f()); };
if (typeof window !== 'undefined') {
  addEventListener('pointerdown', () => { if (!document.documentElement.classList.contains('lk-nobody')) return; on = true; from = nav.path(); clearTimeout(t); t = setTimeout(lets, MOST); }, true);
  /* a mouse and a finger both end with a click, and then the field has his letters */ addEventListener('click', () => { if (on) { clearTimeout(t); t = setTimeout(lets, 30); } }, true);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (on) { clearTimeout(t); t = setTimeout(lets, 380); } }, true);
}
export const held = (): boolean => on;
/** As soon as it's let go, or right now. */
export const after = (f: () => void): void => { if (!on) { f(); return; } const g = () => { tells.delete(g); f(); }; tells.add(g); };
export const useHeld = (): boolean => useSyncExternalStore((f) => { tells.add(f); return () => { tells.delete(f); }; }, held, held);
/** The page of Kleegr he opened with that very press, or nothing. */
export const opened = (): string => { const p = nav.path(); return p !== from ? p : ''; };

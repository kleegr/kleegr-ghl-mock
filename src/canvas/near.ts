/** The close-up under the desktop: which part of the real page it shows. Mirror.tsx draws it. */
import { create } from 'zustand';

interface State { /** The part of the real page that's close. Nothing = no close-up. */ e: Element | null; /** Every time it's asked to look, also at the same one. */ n: number; /** His own finger is there. */ hand: boolean; at: number }
export const useNear = create<State>()(() => ({ e: null, n: 0, hand: false, at: -1e9 }));
/** The list it stands in brings it into sight. */
export function reveal(e: Element): void {
  for (let p = e.parentElement; p && !p.matches('[data-shell]'); p = p.parentElement) {
    if (p.scrollWidth <= p.clientWidth + 1 && p.scrollHeight <= p.clientHeight + 1) continue; const a = e.getBoundingClientRect(), b = p.getBoundingClientRect();
    if (a.left < b.left || a.right > b.right) p.scrollLeft += a.left + a.width / 2 - (b.left + b.width / 2); if (a.top < b.top || a.bottom > b.bottom) p.scrollTop += a.height > b.height ? a.top - b.top - 12 : a.top + a.height / 2 - (b.top + b.height / 2);
  }
}
export const near = {
  /** Closer to this one. Nothing = the page's own beginning. */
  look(e?: Element, hand = false) { useNear.setState((s) => ({ e: e ?? document.querySelector('[data-shell] main'), n: s.n + 1, hand, at: performance.now() })); },
  rest() { useNear.setState({ e: null, hand: false }); },
};
if (typeof window !== 'undefined') Object.assign(window, { klNear: near });

/** What the light on the desktop is on right now: the part of the real page he should look at. Light.tsx draws it. */
import { create } from 'zustand';
import { SYS } from '@/frame/parts';

interface State { /** Nothing = no light. */ e: Element | null; /** Every time it's asked to look, also at the same one. */ n: number; /** His own finger was just there: it needs no light, he knows where he pressed. */ hand: boolean; at: number; /** The whole of it (a list of new ones), not the card or line around it. */ all?: boolean }
export const useNear = create<State>()(() => ({ e: null, n: 0, hand: false, at: -1e9 }));
/** What the light goes around: not a word alone, its card, its row, its field. */
export const WHOLE = '[data-id],[data-part],tr,li,article,[role=row],[role=dialog],[data-tour]';
export function around(e: Element): Element {
  const main = e.closest('main'), big = (x: Element) => { const r = x.getBoundingClientRect(); return r.width >= 120 && r.height >= 26; }; let x: Element | null = e.closest('[data-id]'); if (x && x !== main && big(x)) { const r = x.getBoundingClientRect(); if (r.width * r.height < SYS.W * SYS.H * 0.25) return x; } /* the whole card or line, with its name on it */ x = e.closest(WHOLE); while (x && x !== main && !big(x)) x = x.parentElement?.closest(WHOLE) ?? null;
  if (x && x !== main) return x; x = e; while (x.parentElement && x.parentElement !== main && !big(x)) x = x.parentElement; return x;
}
/** The list it stands in brings it into sight. */
export function reveal(e: Element): void {
  for (let p = e.parentElement; p && !p.matches('[data-shell]'); p = p.parentElement) {
    if (p.scrollWidth <= p.clientWidth + 1 && p.scrollHeight <= p.clientHeight + 1) continue; if (!/auto|scroll/.test(getComputedStyle(p).overflow)) continue; const a = e.getBoundingClientRect(), b = p.getBoundingClientRect(); let left = p.scrollLeft, top = p.scrollTop;
    if (a.left < b.left - 1 || a.right > b.right + 1) left += a.width > b.width ? a.left - b.left : a.left + a.width / 2 - (b.left + b.width / 2); if (a.top < b.top - 1 || a.bottom > b.bottom + 1) top += a.height > b.height ? a.top - b.top - 12 : a.top + a.height / 2 - (b.top + b.height / 2);
    if (Math.abs(left - p.scrollLeft) > 2 || Math.abs(top - p.scrollTop) > 2) p.scrollTo?.({ left, top, behavior: 'smooth' });
  }
}
export const near = {
  /** The light goes there. Nothing = it goes out: the whole page is what he should see. */
  look(e?: Element, hand = false, all = false) { useNear.setState((s) => ({ e: e ?? null, n: s.n + 1, hand, all, at: e ? performance.now() : -1e9 })); },
  rest() { useNear.setState({ e: null, hand: false }); },
  /** Everything on the page becomes another (a business of his own): that's no change to point at, for so long. */
  hold(ms: number) { useNear.setState({ e: null, hand: false, at: performance.now() + ms }); },
};
if (typeof window !== 'undefined') Object.assign(window, { klNear: near });

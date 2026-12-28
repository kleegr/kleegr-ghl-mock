/** What the light on the desktop is on right now: the part of the real page he should look at. Light.tsx draws it. */
import { create } from 'zustand';
import { SYS } from '@/frame/parts';

interface State { /** Nothing = no light. */ e: Element | null; /** Every time it's asked to look, also at the same one. */ n: number; /** Every press he sees. */ taps: number; /** His own finger was just there: it needs no light, he knows where he pressed. */ hand: boolean; at: number; /** The whole of it (a list of new ones), not the card or line around it. */ all?: boolean }
export const useNear = create<State>()(() => ({ e: null, n: 0, taps: 0, hand: false, at: -1e9 }));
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
  /** May a change on the page be marked right now? On the one page only while the AI does something (agents/visit.ts). */ may: (): boolean => true,
  /** It's still talked about: the light stays on it. The one who talks says so (look/Leads). */ stays: (): boolean => false,
  /** So long after it goes on one sees where it is (ms): then something may be pressed. The living light needs longer, it flies there. */ way: 130,
  /** The light goes there. Nothing = it goes out: the whole page is what he should see. */
  look(e?: Element, hand = false, all = false) { useNear.setState((s) => ({ e: e ?? null, n: s.n + 1, hand, all, at: e ? performance.now() : -1e9 })); },
  rest() { useNear.setState({ e: null, hand: false }); },
  /** The one mark of whoever shows something (Chaim, Dec 27, 12:48 AM: "really smooth and easy"): no arrow flies there, the light goes on right where it is. Around the button, around the field with its
      name, around a title with what stands under it; anything else as always. The same one again: it stays as it is. */
  mark(e: HTMLElement): void {
    const r = e.closest('[role=dialog],main')?.getBoundingClientRect(), small = (x: Element) => { const y = x.getBoundingClientRect(); return !r || !r.width || y.width * y.height < r.width * r.height * 0.3; }; let x: Element = e, all = true;
    if (e.matches('input:not([type=checkbox]),textarea,select')) { const l = e.closest('label') ?? e.parentElement; if (l && small(l) && l.querySelectorAll('input,textarea,select').length === 1) x = l; }
    else if (e.matches('h1,h2,h3,h4')) { for (let p = e.parentElement; p && !p.matches('main,[role=dialog]') && small(p); p = p.parentElement) x = p; }
    else all = e.matches('button,a,[role=tab],[role=switch],[role=menuitem],[role=option],input') || (!small(around(e)) && small(e));
    near.look(x, false, all);
  },
  /** One sees the press in the same light. */
  tap() { useNear.setState((s) => ({ taps: s.taps + 1 })); },
  /** Everything on the page becomes another (a business of his own): that's no change to point at, for so long. */
  hold(ms: number) { useNear.setState({ e: null, hand: false, at: performance.now() + ms }); },
};
if (typeof window !== 'undefined') Object.assign(window, { klNear: near });

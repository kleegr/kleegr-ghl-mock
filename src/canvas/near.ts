/** The close-up under the desktop: which part of the real page it shows. Mirror.tsx draws it. */
import { create } from 'zustand';

interface State { /** The part of the real page that's close. Nothing = no close-up. */ e: Element | null; /** The very thing in it that changed: a cell of that row, a word on that card. */ spot: Element | null; /** Every time it's asked to look, also at the same one. */ n: number; /** His own finger is there. */ hand: boolean; /** Since when somebody wants exactly this one. A page's beginning nobody asked for: whatever changes there may take it over at once. */ at: number }
export const useNear = create<State>()(() => ({ e: null, spot: null, n: 0, hand: false, at: -1e9 }));
const all = (q: string) => [...document.querySelectorAll<HTMLElement>(`[data-shell] main ${q}`)].filter((x) => x.offsetWidth > 20);
/** What's worth seeing first on a page when nobody said what: the next appointment, the last words of the talk, a job on the board. */
const FIRST: [RegExp, () => Element | undefined][] = [
  [/^\/calendars/, () => all('[data-tour="calendars.appointmentChip"]')[0]], [/^\/conversations/, () => all('[data-tour="conversations.thread"] [data-id]').at(-1)],
  [/^\/opportunities/, () => all('[data-tour="opportunities.card"]')[0]], [/^\/contacts/, () => all('[data-tour="contacts.row"]')[0]],
  // the pages of the lane PIECES: who's on the way next, the bill that's late, the numbers, what somebody wrote about him; then the first line or card of whatever stands there
  [/^\/field-services\/schedule/, () => { const l = all('[data-tour="field.visit"]'); return l.find((x) => !/completed/i.test(x.getAttribute('aria-label') ?? '')) ?? l[0]; }], [/^\/payments/, () => all('[data-tour="payments.invoiceRow"]').find((x) => /overdue/i.test(x.innerText))],
  [/^\/reporting/, () => all('[data-tour="reporting.charts"],[data-tour="reporting.kpis"],.recharts-responsive-container')[0]], [/^\/reputation/, () => all('[data-tour="reputation.reviews"] [data-id],[data-tour="reputation.reviews"]')[0]],
];
const LINE = '[data-tour$="Row"],[data-tour$=".row"],[data-tour$=".card"],tbody tr[data-id],[data-id]:not(button)';
/** The list it stands in brings it into sight. */
export function reveal(e: Element): void {
  for (let p = e.parentElement; p && !p.matches('[data-shell]'); p = p.parentElement) {
    if (p.scrollWidth <= p.clientWidth + 1 && p.scrollHeight <= p.clientHeight + 1) continue; if (!/auto|scroll/.test(getComputedStyle(p).overflow)) continue; const a = e.getBoundingClientRect(), b = p.getBoundingClientRect(); let left = p.scrollLeft, top = p.scrollTop;
    if (a.left < b.left - 1 || a.right > b.right + 1) left += a.width > b.width ? a.left - b.left : a.left + a.width / 2 - (b.left + b.width / 2); if (a.top < b.top - 1 || a.bottom > b.bottom + 1) top += a.height > b.height ? a.top - b.top - 12 : a.top + a.height / 2 - (b.top + b.height / 2);
    if (Math.abs(left - p.scrollLeft) > 2 || Math.abs(top - p.scrollTop) > 2) p.scrollTo?.({ left, top, behavior: 'smooth' });
  }
}
export const near = {
  /** Closer to this one. Nothing = what's worth seeing first on this page (`path`). */
  look(e?: Element, hand = false, path = '', spot: Element | null = null) { if (e?.closest('aside') && !e.closest('main')) return; /* the menu: the page it opens comes close */ const x = e ?? FIRST.find(([p]) => p.test(path))?.[1]() ?? (path && path !== '/' ? all(LINE).find((y) => y.offsetHeight > 24) : undefined) ?? document.querySelector('[data-shell] main'); useNear.setState((s) => ({ e: x, spot, n: s.n + 1, hand, at: e ? performance.now() : -1e9 })); },
  rest() { useNear.setState({ e: null, spot: null, hand: false }); },
};
if (typeof window !== 'undefined') Object.assign(window, { klNear: near });

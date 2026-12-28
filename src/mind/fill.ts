/**
 * For `build` and for the story: a page opens empty, and what belongs on it comes in line by line, card by card, in reading order, while the mind says what it is. And the way back to clean for the next one who stands there.
 * Only the eye sees it empty: everything stands in the data the whole time, so whatever stops it halfway (he talks, he presses something) leaves the whole page behind, never half of it.
 */
import { nav } from '@/canvas/state';
import { near } from '@/canvas/near';
import { useCall } from '@/people/call';
import { useStore } from '@/store/useStore';
import { clear, frame, lands, main, one_, see, shows } from './see';
import type { Seen } from './types';
import { tell } from './work';

const ROOT = 'data-mind-fills', IN = 'data-mind-in', ROWS = 'tbody tr,[role=row],[data-id],[data-widget],[data-tour="opportunities.stage"] article'; let style: HTMLStyleElement | null = null, turn = 0;
const CSS = `[${ROOT}] [data-shell] main :is(${ROWS}):not([${IN}]):not([${IN}] *){opacity:0!important}[${IN}]{animation:kl-mind-in .42s cubic-bezier(.2,.8,.2,1) both}@keyframes kl-mind-in{from{opacity:0;translate:0 14px}to{opacity:1;translate:0 0}}`;
const ends = (): void => { document.documentElement.removeAttribute(ROOT); document.querySelectorAll(`[${IN}]`).forEach((e) => e.removeAttribute(IN)); };
/** Opens `path` empty and lets it fill within `ms`. Comes back when all of it stands there, or at once when `signal` ends it. */
export async function fills(path: string, signal: AbortSignal, ms = 2400): Promise<Seen> {
  if (typeof document === 'undefined' || !document.head) { nav.go(path); return see(); } const my = ++turn; if (!style) { style = document.createElement('style'); style.textContent = CSS; document.head.append(style); }
  await clear(); near.rest(); document.documentElement.setAttribute(ROOT, ''); nav.go(path); await lands(path, [], 700);
  const m = main(), l = m ? [...m.querySelectorAll<HTMLElement>(ROWS)].filter((e) => shows(e) && !e.parentElement?.closest(ROWS)).map((e) => ({ e, r: e.getBoundingClientRect() })).filter((x) => x.r.top < innerHeight).sort((a, b) => Math.round((a.r.top - b.r.top) / 24) || a.r.left - b.r.left).slice(0, 28) : [], each = Math.max(45, Math.min(220, ms / Math.max(1, l.length)));
  for (const { e } of l) { if (signal.aborted || my !== turn) break; e.setAttribute(IN, ''); await new Promise((r) => setTimeout(r, each)); }
  if (!signal.aborted && my === turn) await new Promise((r) => setTimeout(r, 380)); if (my === turn) ends(); await frame(); return see();
}
/** Clean for the next one: nothing lies over it, no call, no light, nothing alone on the page, his company and his things gone, and the first page is there. */
export async function clean(): Promise<Seen> { turn++; if (typeof document !== 'undefined' && !!document.head) ends(); one_.off(); useCall.setState({ call: null, last: null, open: false }); await clear(); near.rest(); tell.prep(''); const s = useStore.getState(); s.resetDemo(); useStore.setState({ toasts: [] }); nav.go('/'); await lands('/', [], 700); return see(); }

/**
 * For `build` and for the story: a page opens empty, and what belongs on it comes in line by line, card by card, in reading order, while the mind says what it is. And the way back to clean for the next one who stands there.
 * Only the eye sees it empty: everything stands in the data the whole time, so whatever stops it halfway (he talks, he presses something) leaves the whole page behind, never half of it.
 */
import { nav } from '@/canvas/state';
import { near } from '@/canvas/near';
import { useCall } from '@/people/call';
import { mind } from './mind';
import { about, clear, frame, lands, main, one_, see, shows } from './see';
import type { Seen } from './types';
import { tell } from './work';

const ROOT = 'data-mind-fills', IN = 'data-mind-in', ROWS = 'tbody tr,[role=row],[data-id],[data-widget]'; let style: HTMLStyleElement | null = null, turn = 0;
const CSS = `[${ROOT}] [data-shell] main :is(${ROWS}):not([${IN}]):not([${IN}=now] *){opacity:0!important}[${IN}=now]{animation:kl-mind-in .42s cubic-bezier(.2,.8,.2,1) both}@keyframes kl-mind-in{from{opacity:0;translate:0 14px}to{opacity:1;translate:0 0}}`;
const ends = (): void => { document.documentElement.removeAttribute(ROOT); document.querySelectorAll(`[${IN}]`).forEach((e) => e.removeAttribute(IN)); };
/** Opens `path` empty and lets it fill within `ms`. Comes back when all of it stands there, or at once when `signal` ends it. */
export async function fills(path: string, signal: AbortSignal, ms = 2400): Promise<Seen> {
  if (typeof document === 'undefined' || !document.head) { nav.go(path); return see(); } const my = ++turn; if (!style) { style = document.createElement('style'); style.textContent = CSS; document.head.append(style); }
  await clear(); near.rest(); document.documentElement.setAttribute(ROOT, ''); nav.go(path); await lands(path, [], 700);
  // a column that holds cards stands there from the start, its cards come one by one
  const m = main(), all = m ? [...m.querySelectorAll<HTMLElement>(ROWS)].filter(shows) : [], holds = all.filter((e) => e.querySelectorAll(ROWS).length > 1); holds.forEach((e) => e.setAttribute(IN, 'holds')); const l = m ? all.filter((e) => !holds.includes(e) && !all.some((x) => x !== e && !holds.includes(x) && x.contains(e))).map((e) => ({ e, r: e.getBoundingClientRect() })).filter((x) => x.r.top < (m?.getBoundingClientRect().bottom ?? 0)).sort((a, b) => Math.round((a.r.top - b.r.top) / 24) || a.r.left - b.r.left).slice(0, 28) : [], each = Math.max(45, Math.min(220, ms / Math.max(1, l.length)));
  for (const { e } of l) { if (signal.aborted || my !== turn) break; e.setAttribute(IN, 'now'); await new Promise((r) => setTimeout(r, each)); }
  if (!signal.aborted && my === turn) await new Promise((r) => setTimeout(r, 380)); if (my === turn) ends(); await frame(); return see();
}
/** Clean for the next one, what lies on the glass: no window, no call, no light, nothing alone on the page, nothing half filled. His company and his things go with `mind.next()`, which asks for this. */
export function clean(): void { turn++; if (typeof document !== 'undefined' && !!document.head) ends(); one_.off(); about.e = null; about.at = undefined; useCall.setState({ call: null, last: null, open: false }); near.rest(); tell.prep(''); void clear(); }
mind.over(() => clean());

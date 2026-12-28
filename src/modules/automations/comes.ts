/**
 * A box of an automation comes, in front of somebody: the line runs down to it, it grows out of the line's end, its sign and its words last. The show builds with it (acts/build/up.ts), and so does whatever is
 * made by a sentence (play.ts, buildSlowly). Only the page moves, nothing here touches the data.
 */
import { all, draws, glow, grow, one, there, writes } from '@/acts/build/raise';

export const GROUND = '[data-tour="automations.canvas"]', STEP = '[data-tour="automations.actionNode"]', START = '[data-tour="automations.triggerNode"]', LITTLE_ONES = '[data-tour="automations.addNodeButton"],[data-sign],[data-tour="automations.addTrigger"]';
/** How far down it stands. */
export const topOf = (e: HTMLElement): number => parseFloat(e.style.top || e.parentElement?.style.top || '0') || 0;
export function boxComes(e: HTMLElement, at = 0): void {
  there(e); grow(e, at, { x: 0.5, y: 0, from: 0.55 }); glow(e, at + 120); const icon = e.querySelector<HTMLElement>('svg')?.closest<HTMLElement>('span') ?? undefined; if (icon && icon !== e) grow(icon, at + 160, { from: 0.2, ms: 560 }); writes(e.querySelector<HTMLElement>('.truncate,.line-clamp-2') ?? undefined, at + 220);
}
/** It was made at once and stands there whole: in front of him the boxes still come one after the other, from the start down, in about a second. */
export function comesNow(ms = 1000): void {
  const g = one(GROUND); if (!g) return; const l = all(`${START},${STEP}`, g).sort((a, b) => topOf(a) - topOf(b)), each = Math.min(170, ms / Math.max(1, l.length)); l.forEach((e, i) => { e.removeAttribute('data-bwin'); boxComes(e, i * each); });
}
/** What stands there already doesn't come again. */
export const known = (): void => all(`${LITTLE_ONES},${START},${STEP}`, one(GROUND)).forEach(there);
/** This one was just put in, and the page has drawn it: it comes, with its line and what hangs on it. */
export function justCame(id: string): void {
  const g = one(GROUND), e = one(`[data-id="${id}"]`, g); if (!g || !e || e.hasAttribute('data-bwin')) return; const y = topOf(e), left = parseFloat(e.parentElement?.style.left || '0') + 120;
  g.querySelectorAll<SVGPathElement>('path[data-to]').forEach((l) => { const ends = l.dataset.to === String(y) && Math.abs((l.getPointAtLength?.(1e6).x ?? left) - left) < 4; if (ends) draws(l, 0, 240); });
  /* lines aren't kept by the page, a new one may stand in an old one's place: whatever comes down to a box that's there is there */ const low = Math.max(y, ...all(`${STEP}[data-bwin],${START}[data-bwin]`, g).map(topOf)); g.querySelectorAll<SVGPathElement>('path[data-to]').forEach((l) => { if (Number(l.getAttribute('data-to')) <= low + 1) there(l); else l.removeAttribute('data-bwin'); }); boxComes(e, 210);
  all(LITTLE_ONES, g).forEach((x) => { if (!x.hasAttribute('data-bwin')) { there(x); grow(x, 420, { from: 0.4, ms: 420 }); } });
}

/**
 * What he really sees. An order counts as done only when its thing stands on the glass, whole and big enough to read (Chaim, Dec 25, after his first talk on a
 * phone: "I don't see the screen and he doesn't show me anything", while every order had said "it stands there"). Measured in units of 1080, as wide as the glass
 * is, so a phone and the 55 inches get the same answer.
 */
import { useCanvas } from '@/canvas/state';
import { framed } from './parts';
import { real } from './eyes';

/** The least: a letter of the page, how wide and how high the whole Kleegr is, and one single piece. */
const LEAST = { letter: 20, W: 900, H: 760, piece: 180 };
/** '' = it stands there and one can read it. Else what's wrong, in a few words for the AI. */
export function glass(): string {
  if (typeof document === 'undefined' || typeof innerWidth !== 'number' || !document.querySelector || !framed()) return '';
  const c = useCanvas.getState(), all = real.rect(document.documentElement), as = (document.documentElement.offsetWidth ? all.width / document.documentElement.offsetWidth : 1) || 1 /* the whole page made smaller, on a page we only look at */, k = as * Math.min(innerWidth / 1080, innerHeight / 1920); if (!k) return '';
  const sys = document.documentElement.classList.contains('kl-sys'), front = c.stands.find((x) => x.where === 'big'), lies = front && document.querySelector(`.cv [data-piece="${CSS.escape(front.name)}"]`); /* his Kleegr stands there all the time (canvas/system.ts): the card on top of it, else its page */
  if (sys && front && !front.there) return 'it isn\'t there yet';
  const big = c.on && (!sys || lies) ? front : undefined; if (c.on && !sys && !big) return 'only the empty first screen stands there';
  const el = big ? document.querySelector<HTMLElement>(`.cv [data-piece="${CSS.escape(big.name)}"]`) : document.querySelector<HTMLElement>('[data-shell]'); if (!el) return 'nothing stands there';
  const r = real.rect(el), W = r.width / k, H = r.height / k, look = getComputedStyle(el); if (look.visibility === 'hidden' || +look.opacity < 0.5 || !W || !H) return 'it can\'t be seen';
  if (r.bottom < 0 || r.top > innerHeight * as || r.right < 0 || r.left > innerWidth * as) return 'it stands beside the screen'; if (big) return H < LEAST.piece ? 'it\'s too small to see' : '';
  if (W < LEAST.W || H < LEAST.H || (14 * r.width) / (el.offsetWidth || r.width) / k < LEAST.letter) return 'it\'s too small to read';
  return (el.querySelector('main')?.textContent ?? '').trim().length < 12 ? 'the page is empty' : '';
}
/** The same, given a moment: a page that loads and a piece that flies in need up to two seconds. */
export async function shows(): Promise<string> { let why = glass(); for (let i = 0; why && i < 40; i++) { await new Promise((r) => setTimeout(r, 50)); why = glass(); } return why; }
if (typeof window !== 'undefined') Object.assign(window, { klGlass: glass });

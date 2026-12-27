/** Where everything stands, in units (1080 = the whole width of the glass). Kleegr gets all there is; what's under it is one line and one bar. Only while nobody is there the big words have their place too. */
import { bigger, place, type Desk, type Glass } from '@/frame/parts';
import { isSmall } from '@/agents/small';

export interface Foot { /** The bar: its upper edge and how high it is. */ bar: number; high: number; /** The line over it. */ line: number; lineHigh: number; font: number; /** Where Kleegr ends. */ foot: number }
/** The tall touchscreen stands on the floor: the bar ends a hand's breadth over its lower edge, and the ground under it goes on to the edge. A tablet and a phone are held, there the bar stands right at the edge. While he writes, all of it stands on his keyboard. */
export function footOf(H: number, phone: boolean): Foot {
  const f = phone ? 1.55 : 1, high = (H >= 1900 && !phone ? 136 : 124) * f, lineHigh = 104 * f, end = keys.up ? H - keys.up - 18 : phone ? H - 26 : H >= 1900 ? 1806 : H - 26, bar = end - high, line = bar - 14 - lineHigh; return { bar, high, line, lineHigh, font: 48 * f, foot: line - 12 };
}
/** The list "We can also do this" stands between Kleegr and the bar, one row for each. Kleegr makes room for it. While he writes it's away. */
export const rows = { n: 0 }, ROW = 108, HEAD = 84;
export const listHigh = (phone: boolean, n = rows.n): number => (n && !keys.up ? ((n > 1 ? HEAD : 24) + n * ROW + 40) * (phone ? 1.4 : 1) : 0);
/** His small Kleegr has less in it, and all of it is bigger. */
bigger.by = () => (isSmall() ? 1.32 : 1);
export const desk = ({ H, top, phone, wide, full = 1080 }: Glass): Desk | undefined => {
  if (wide) return opening.on ? { x: OPEN_WIDE, y: 28, w: full - OPEN_WIDE - 28, h: H - 150 - 56, W: 1320 } : undefined; const by = opening.on ? openHigh(phone) : 0;
  return { x: 0, y: top + by, w: 1080, h: Math.max(300, footOf(H, phone).foot - top - by - listHigh(phone)), W: isSmall() ? 880 : 1200 };
};
/** Nobody is there: the big words stand over Kleegr (Opening.tsx), and it plays under them; lying they stand at its left. The first touch or word gives it the whole place. */
export const opening = { on: true }, OPEN_WIDE = 1130;
export const openHigh = (phone: boolean): number => (phone ? 780 : 668);

/** So high his own keyboard stands over the lower edge of the glass, in units. 0 = it isn't there. */
export const keys = { up: 0 };
/** The window the glass really is: the demo may stand in a frame of our own page. */
const outer = (): { w: Window; at: number; high: number } => { let w: Window = window, at = 0, high = innerHeight; try { while (w.parent !== w && w.frameElement) { const r = w.frameElement.getBoundingClientRect(); at += r.top; high = r.height; w = w.parent; } } catch { /* somebody else's page */ } return { w, at, high }; };
/** While he writes: the bar goes up onto the keyboard, and Kleegr stands whole over it. Gives back what ends it. */
export function watchKeys(changed: () => void): () => void {
  const { w } = outer(), v = w.visualViewport; if (!v) return () => undefined; let t: ReturnType<typeof setTimeout> | undefined;
  const look = () => { const typing = document.activeElement?.matches('input:not([type=checkbox]):not([type=radio]),textarea,[contenteditable=true]') ?? false, o = outer(), k = parseFloat(document.documentElement.style.getPropertyValue('--fr-k')) || 1, covers = (o.at + o.high - (v.offsetTop + v.height)) * (innerHeight / (o.high || 1)), up = typing && v.scale < 1.05 && covers > innerHeight * 0.12 && innerHeight > innerWidth ? Math.round(covers / k) : 0; if (Math.abs(up - keys.up) < 6) return; keys.up = up; place(); changed(); dispatchEvent(new Event('resize')); };
  const soon = () => { clearTimeout(t); t = setTimeout(look, 60); }; v.addEventListener('resize', soon); v.addEventListener('scroll', soon); document.addEventListener('focusout', soon); document.addEventListener('focusin', soon);
  return () => { clearTimeout(t); v.removeEventListener('resize', soon); v.removeEventListener('scroll', soon); document.removeEventListener('focusout', soon); document.removeEventListener('focusin', soon); keys.up = 0; };
}

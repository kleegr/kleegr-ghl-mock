/** Where everything stands, in units (1080 = the whole width of the glass). Kleegr gets all there is; what's under it is one line and one bar. Only while nobody is there the big words have their place too. */
import { bigger, place, type Desk, type Glass } from '@/frame/parts';
import { useTyping } from '@/booth/Typing';
import { isSmall } from '@/agents/small';
import { real } from '@/frame/eyes';
import { bandOf } from '@/acts/plays/place';

export interface Foot { /** The bar: its upper edge and how high it is. */ bar: number; high: number; /** The line over it. */ line: number; lineHigh: number; font: number; /** Where Kleegr ends. */ foot: number; /** The small line under the bar: that the talk is saved (agents/learn/Saves.tsx). */ under: number }
/** Room for the small line under the bar. */ const UNDER = 46;
/** The tall touchscreen stands on the floor: the bar ends a hand's breadth over its lower edge, and the ground under it goes on to the edge. A tablet and a phone are held, there the bar stands right at the edge. While he writes to it, all of it stands on the keyboard. */
export function footOf(H: number, phone: boolean): Foot {
  const f = phone ? 1.55 : 1, up = keys.up && keys.below ? keys.up : 0, high = (H >= 1900 && !phone ? 136 : 124) * f, lineHigh = 104 * f, end = up ? H - up - 14 : !phone && H >= 1900 ? 1806 : H - 14 - UNDER * f, bar = end - high, line = bar - 14 - lineHigh;
  return { bar, high, line, lineHigh, font: 48 * f, foot: keys.up && !up ? H - keys.up - 12 /* he writes into a field of Kleegr: that stands whole over the keys */ : line - 12, under: end + 6 };
}
/** The list "We can also do this" stands between Kleegr and the bar, one row for each. Kleegr makes room for it. While he writes it's away. */
export const rows = { n: 0 }, ROW = 108, HEAD = 84;
export const listHigh = (phone: boolean, n = rows.n): number => (n && !(keys.up && keys.below) ? ((n > 1 ? HEAD : 24) + n * ROW + 40) * (phone ? 1.4 : 1) : 0);
/** His small Kleegr has less in it, and all of it is bigger. */
bigger.by = () => (isSmall() ? 1.32 : 1);
export const desk = ({ H, top, phone, wide, full = 1080 }: Glass): Desk | undefined => {
  const line = opening.on ? bandOf({ phone, wide }) : 0; if (wide) return keys.up ? { x: 0, y: 0, w: full, h: Math.max(300, H - keys.up - (keys.below ? 150 : 0)), W: isSmall() ? 1160 : 1530 } : opening.on ? { x: OPEN_WIDE, y: 28 + line, w: full - OPEN_WIDE - 28, h: H - 150 - 56 - line, W: 1200 } : side.on ? { x: 0, y: 0, w: full - SIDE, h: H - 150, W: 1160 } : undefined; const by = opening.on ? openHigh(phone) + line : 0;
  return { x: 0, y: top + by, w: 1080, h: Math.max(300, footOf(H, phone).foot - top - by - listHigh(phone)), W: opening.on ? 1000 : isSmall() ? 880 : 1200 };
};
/** Lying: at the end of a visit the big code stands at the right (Page.tsx). */ export const side = { on: false }, SIDE = 480;
/** Nobody is there: the big words stand over Kleegr (Opening.tsx), and it plays under them; lying they stand at its left. The first touch or word gives it the whole place. */
export const opening = { on: true }, OPEN_WIDE = 1130;
export const openHigh = (phone: boolean): number => (phone ? 780 : 668);

/** So high a keyboard stands over the lower edge of the glass, in units: ours (booth/Typing.tsx) or the machine's own. 0 = none. `below`: what he writes there goes to the line under Kleegr, else into a field of Kleegr. */
export const keys = { up: 0, below: false };
/** The window the glass really is: the demo may stand in a frame of our own page. */
const outer = (): { w: Window; at: number; high: number } => { let w: Window = window, at = 0, high = document.documentElement.clientHeight || innerHeight; try { while (w.parent !== w && w.frameElement) { const r = w.frameElement.getBoundingClientRect(); at += r.top; high = r.height; w = w.parent; } } catch { /* somebody else's page */ } return { w, at, high }; };
/** While he writes nothing is covered: the bar goes up onto the keyboard, and Kleegr stands whole over it. Gives back what ends it. */
export function watchKeys(changed: () => void): () => void {
  const { w } = outer(), v = w.visualViewport; let t: ReturnType<typeof setTimeout> | undefined; const k = () => parseFloat(document.documentElement.style.getPropertyValue('--fr-k')) || 1;
  /** Ours: as high as it really came out, on every glass. */ const ours = (): number => { const e = document.querySelector('.fr-keys:not([data-shield])'), b = document.querySelector('.q-stage'); if (!e || !b) return 0; const r = real.rect(e), q = real.rect(b); return q.height > 0 ? (1 - (r.top - q.top) / q.height) * (innerHeight / k()) : 0; };
  const theirs = (): number => { if (!v) return 0; const o = outer(), covers = (o.at + o.high - (v.offsetTop + v.height)) * (innerHeight / (o.high || 1)); return v.scale < 1.05 && covers > innerHeight * 0.12 ? covers / k() : 0; };
  const look = () => { const e = document.activeElement, typing = e?.matches('input:not([type=checkbox]):not([type=radio]),textarea,[contenteditable=true]') ?? false, up = Math.round(ours() || (typing ? theirs() : 0)), below = !!(useTyping.getState().field ?? e)?.closest('.q-write'); if (Math.abs(up - keys.up) < 6 && (!up || below === keys.below)) return; keys.up = up; keys.below = below; place(); changed(); dispatchEvent(new Event('resize')); if (up && !below) setTimeout(() => (useTyping.getState().field ?? document.activeElement)?.scrollIntoView({ block: 'nearest' }), 80); };
  const soon = () => { clearTimeout(t); t = setTimeout(look, 40); }, off = useTyping.subscribe((s, o) => { if (s.field !== o.field) soon(); }); v?.addEventListener('resize', soon); v?.addEventListener('scroll', soon); document.addEventListener('focusout', soon); document.addEventListener('focusin', soon);
  return () => { off(); clearTimeout(t); v?.removeEventListener('resize', soon); v?.removeEventListener('scroll', soon); document.removeEventListener('focusout', soon); document.removeEventListener('focusin', soon); keys.up = 0; };
}

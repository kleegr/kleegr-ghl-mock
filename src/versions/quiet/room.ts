/** Where everything stands, in units (1080 = the whole width of the glass). Kleegr gets all there is; what's under it is one line and one bar. Only while nobody is there the big words have their place too. */
import { bigger, place, STRIP, type Desk, type Glass } from '@/frame/parts';
import { useTyping } from '@/booth/Typing';
import { isSmall } from '@/agents/small';
import { real } from '@/frame/eyes';
import { chooses, useAround } from '@/light/around';
import { bandOf } from '@/acts/plays/place';

/** Everything under Kleegr. The face is big, all the time (Chaim, Dec 27, 3:22 PM: "3, big all the time"): it stands at the left, and beside it, one under the other, the line with its buttons, "Talk to me" and the place to write. */
export interface Foot { /** Where Kleegr ends. */ foot: number; /** The face: its middle, and how big. */ face: { x: number; y: number; r: number }; /** What stands beside it: where it begins, and how wide it is. */ left: number; width: number; /** The line, with the buttons under it. */ line: number; lineHigh: number; font: number; /** One button in it. */ go: number; talk: number; talkHigh: number; write: number; writeHigh: number; /** The small line under all of it: that the talk is saved (agents/learn/Saves.tsx). */ under: number }
/** Room for the small line under the bar. */ const UNDER = 46; /** Lying: so wide the logo and the code are at the right of it. */ const LOGO = 230;
/** The tall touchscreen stands on the floor: all of it ends a hand's breadth over its lower edge, and the ground under it goes on to the edge. A tablet and a phone are held, there it stands right at the edge. While he writes to it, it stands on the keyboard, and "Talk to me" makes room. */
/** A glass that's wider than high, a computer or a tablet lying: the face has a place of its own at the left, from the logo on top down to where he writes, and Kleegr gets all the rest, as high as the glass. While nobody is there the big words stand in it too, so it's as wide as the tall glass. 0 = the window is nearly square: one strip under Kleegr. */
const SIDE = 640, HEAD_ = 172, /** The letters at the top right stand free over it. */ SIGN = 38; export const besideOf = (full: number, H: number): number => (full < H * 1.3 ? 0 : opening.on ? 1080 : SIDE);
function sideOf(H: number, C: number): Foot {
  if (C > SIDE) return footOf(H, false); const up = keys.up && keys.below ? keys.up : 0, write_ = 104, talk_ = 116, gap = 15, line_ = up ? 170 : 226, end = up ? H - up - 16 : H - 24 - UNDER - (chooses() ? 50 : 0), write = end - write_, talk = up ? write : write - gap - talk_, line = talk - gap - line_, room = line - HEAD_, r = Math.max(56, Math.min(room / 2 - 18, 250));
  return { foot: keys.up ? H - keys.up - 12 : H, face: { x: C / 2, y: HEAD_ + room / 2, r }, left: 34, width: C - 68, line, lineHigh: line_, font: 50, go: 92, talk, talkHigh: talk_, write, writeHigh: write_, under: end + 6 };
}
export function footOf(H: number, phone: boolean, /** The glass is wider than high, and so wide it is: all of it stands in one strip, from the left edge of the glass, with the logo and the code at its right. */ lying = 0): Foot {
  const C = lying ? besideOf(lying, H) : 0; if (C) return sideOf(H, C); if (lying) { const end = H - (keys.up && keys.below ? keys.up + 10 : 42), high = 98, bar = end - high, line = bar - 12 - 74, r = 100; return { foot: H - STRIP, face: { x: 58 + r, y: (line + end) / 2 + 2, r } /* its ring is wider than it is, and nothing of it is cut */, left: 58 + 2 * r + 40, width: lying - 298 - LOGO, line, lineHigh: 74, font: 44, go: 74, talk: bar, talkHigh: high, write: bar, writeHigh: high, under: end + 6 }; }
  const tall = H >= 1900 && !phone, up = keys.up && keys.below ? keys.up : 0, [line_, go, talk_, write_, gap, font] = phone ? [up ? 236 : 270, 128, 176, 156, 20, 72] : tall ? [up ? 156 : 214, 98, 128, 110, 17, 54] : [up ? 150 : 196, 92, 116, 104, 15, 50];
  const end = up ? H - up - 16 : tall ? 1806 : H - 14 - UNDER * (phone ? 1.55 : 1) - (chooses() ? (phone ? 88 : 48) : 0), write = end - write_, talk = up ? write : write - gap - talk_, line = talk - gap - line_, high = end - line, r = Math.min(high / 2 - 8, phone ? 176 : 206), left = 28 + 2 * r + (phone ? 34 : 44);
  return { foot: keys.up && !up ? H - keys.up - 12 /* he writes into a field of Kleegr: that stands whole over the keys */ : line - 14, face: { x: 42 + r /* its ring is wider than it is */, y: line + high / 2, r }, left, width: 1052 - left, line, lineHigh: line_, font, go, talk, talkHigh: talk_, write, writeHigh: write_, under: end + 6 };
}
/** On the phone with his own company: what he could say stands between Kleegr and the face, one row for each, and Kleegr makes room for it. While he writes it's away. */
export const rows = { n: 0 }, ROW = 108, HEAD = 84;
export const listHigh = (phone: boolean, n = rows.n): number => (n && !(keys.up && keys.below) ? ((n > 1 ? HEAD : 24) + n * ROW + 40) * (phone ? 1.4 : 1) : 0);
/** His small Kleegr has less in it, and all of it is bigger. */
bigger.by = () => (isSmall() ? 1.32 : 1);
export const desk = ({ H, top, phone, wide, full = 1080 }: Glass): Desk | undefined => {
  const line = opening.on ? bandOf({ phone, wide }) : 0, C = wide ? besideOf(full, H) : 0;
  if (C) { const l = !opening.on && useAround.getState().n === 2 ? 34 : 0, w = full - C, h = Math.max(300, (keys.up ? H - keys.up - 12 : H) - listHigh(false)); return opening.on ? { x: C, y: 28 + line, w: w - 28, h: h - 56 - line, W: 1200 } : { x: C + l, y: Math.max(l, SIGN), w: w - 2 * l, h: h - l - Math.max(l, SIGN), W: Math.round(isSmall() ? Math.max(880, Math.min(1160, w / 1.6)) : Math.max(1200, Math.min(1536, w / 1.35))) }; }
  if (wide) return keys.up ? { x: 0, y: 0, w: full, h: Math.max(300, H - keys.up - (keys.below ? STRIP - 32 : 0)), W: isSmall() ? 1160 : 1530 } : opening.on ? { x: OPEN_WIDE, y: 28 + line, w: full - OPEN_WIDE - 28, h: H - STRIP - 56 - line, W: 1200 } : undefined; const by = opening.on ? openHigh(phone) + line : 0;
  /* the second light goes around the page: it stands in the middle of its white */ const l = !opening.on && useAround.getState().n === 2 ? 36 : 0;
  return { x: l, y: top + by + l * 0.6, w: 1080 - 2 * l, h: Math.max(300, footOf(H, phone).foot - top - by - listHigh(phone) - l * 1.7), W: opening.on ? 1000 : isSmall() ? 880 : 1200 };
};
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

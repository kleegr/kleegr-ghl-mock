/**
 * The tall touchscreen in Chaim's own three parts (Dec 24): the code and the promotion on top, always there; only Kleegr in the
 * middle, where the AI works and he can take over; the control at the bottom, right at his hand: the businesses and the talking.
 * LAYOUT is all there is to move: the pieces from top to bottom, how high each one is on a screen of 1080, the page takes the rest.
 * His screen stands on the floor (his photo): the picture goes from about 27 to 75 inches above it. So the bottom part begins high, what one
 * presses stands at its upper edge, and below about 1700 there's nothing to press. The glass mirrors: light grounds, strong letters.
 * Each piece gets its place as --fr-<name>-y and --fr-<name>-h (in units of 1080), --fr-k is how much bigger the screen really is.
 * Is the screen too low for all of it (the browser's own bars, a squarer screen), everything gets smaller together and stands in the middle:
 * --fr-x is what's free at the left then. LEAST is how high the talking has to be at least.
 * The middle is the whole of Kleegr, big. Until Dec 25 it lay there like a computer screen, 1536 wide and so small that he said "I don't see the screen" after his
 * first talk on a phone. Now it stands there the way it stands on a tablet held up: SCREEN is how big it thinks it is, everything on it comes out nearly twice as big.
 */
import { create } from 'zustand';
import { useBooth } from '@/booth/flag';
import { smaller } from './eyes';

export interface Piece { part: string; high?: number }
export const WIDE = 1080, LEAST = 760, /** The screen floats: so much is free at its left and right. */ FREE = 32, /** Where the whole Kleegr stands on the glass, and how high it is: below it come her question, the answers and the ball. */ STANDS = 240, TALL = 1160, SCREEN = { W: 560, H: Math.round((TALL * 560) / (WIDE - 2 * FREE)) };
export const LAYOUT: Piece[] = [{ part: 'top', high: STANDS }, { part: 'page', high: TALL }, { part: 'talk' }];
/** While it's built in front of him (src/canvas): a small top, the empty middle as high as it can be, and the ball. The page is the canvas then, point for point as on the glass. */
export const BUILD: Piece[] = [{ part: 'top', high: 230 }, { part: 'page', high: 1400 }, { part: 'talk' }], LEAST_BUILD = 170, /** The ball's middle: at the hand, and nothing to press lower than that. What one touches begins at 360, that's 5 foot 6 on his 55 inches. */ BALL = 1730, /** The talking begins here, over the lowest edge of the canvas: the keys and what one says on a call need the room. */ TALK = 1500;
/** His own Kleegr, right after it was built: at the same place and as big, only its menu is his. */
export const HIS = SCREEN, END: Piece[] = [{ part: 'top', high: STANDS }, { part: 'page', high: TALL }, { part: 'talk' }];
/** A phone is longer than the big screen: the free middle grows, and the ball goes down to the thumb with it. Up to so much, in units of 1080. */
const LONGER = 850, HIGH = BUILD[1].high!;
let way: '' | 'build' | 'his' = '', stands = false;
/** The real Kleegr, one desktop everywhere (Chaim, Dec 25, 1:42 PM: "Has to be the layout of the Kleegr dashboard, my regular desktop website"): the same menu, bar and page as on his computer, DESK points wide on the big screen and on a phone, drawn as wide as the glass (z), as high as there's room above the ball. x, y: where, in points of the canvas. To look at a part of it closer the camera moves (--cam-x, --cam-y, --cam-z on html), nothing is drawn anew. */
export interface Sys { phone: boolean; W: number; H: number; z: number; x: number; y: number; /** The menu at the left and the bar on top, in its own points. */ menu: number; tabs: number; top: number }
export const DESK = 1200;
export const SYS: Sys = { phone: false, W: DESK, H: 1318, z: WIDE / DESK, x: 0, y: -2, menu: 232, tabs: 0, top: 48 };
/** It stands there now, or it doesn't. A phone gives it all its height then: the ball goes down to the edge. */
export const system = (on: boolean) => { if (on === stands) return; stands = on; place(); };
export const isPhone = () => typeof innerWidth === 'number' && innerWidth < 480;
/** The canvas is on ('build'), his Kleegr stands there ('his'), or all of it as always (''). canvas/state.ts says so. */
export const build = (w: typeof way) => { way = w; place(); };
/** What belongs to the bottom part, together: the keyboard comes up over it. */
export const LOW = ['talk'];

export const useFrame = create<{ /** The tall screen in three parts. */ on: boolean; /** He signs up: that stands over the whole middle, the page waits below it as he left it. */ signs: boolean }>()(() => ({ on: false, signs: false }));
export const framed = () => useFrame.getState().on;

/** At home, on his own phone, it isn't a booth. */
let away = false;
/** Every screen shows the same clean page: the big one, a phone, and a computer, where it stands in the middle. To look at the whole of Kleegr on a wide screen (to compare, in the checks): window.kleegrWide = false before it starts. */
const fits = () => typeof innerHeight === 'number' && !away && (innerHeight > innerWidth * 1.3 || (globalThis as { kleegrWide?: boolean }).kleegrWide !== false);

export function place(): void {
  if (typeof document === 'undefined' || typeof innerHeight !== 'number') return; const h = document.documentElement, on = fits(); h.classList.toggle('kl-frame', on); h.classList.toggle('kl-his', way === 'his'); smaller(on); const sys = stands && way === 'build', long = on ? Math.max(0, sys && isPhone() ? (innerHeight / innerWidth) * WIDE - 1905 : Math.min(LONGER, (innerHeight / innerWidth) * WIDE - 1920)) : 0; BUILD[1].high = HIGH + long; for (const l of [LAYOUT, END]) l[1].high = TALL + long; SCREEN.H = Math.round(((TALL + long) * SCREEN.W) / (WIDE - 2 * FREE)); /* a longer glass shows more of it */ if (on !== framed()) useFrame.setState({ on, ...(on ? {} : { signs: false }) }); if (!on) return;
  const now = way === 'build', l = now ? BUILD : LAYOUT, free = now ? 0 : FREE, screen = now ? { W: WIDE, H: BUILD[1].high! } : SCREEN, fixed = l.reduce((n, p) => n + (p.high ?? 0), 0), least = now ? LEAST_BUILD : 1800 + long - fixed /* as big as while it was built: on a low window (a laptop) the picks stand in sight too */, k = Math.min(innerWidth / WIDE, innerHeight / (fixed + least)), H = innerHeight / k, rest = H - fixed, set = (name: string, y: number, high: number) => { h.style.setProperty(`--fr-${name}-y`, `${y}px`); h.style.setProperty(`--fr-${name}-h`, `${high}px`); };
  h.style.setProperty('--fr-k', String(k)); h.style.setProperty('--fr-his-w', `${HIS.W}px`); h.style.setProperty('--fr-his-h', `${HIS.H}px`); h.style.setProperty('--fr-z', String((WIDE - 2 * free) / screen.W)); h.style.setProperty('--fr-free', `${free}px`); h.style.setProperty('--fr-w', `${screen.W}px`); h.style.setProperty('--fr-wh', `${screen.H}px`); h.style.setProperty('--fr-x', `${Math.max(0, innerWidth / k - WIDE) / 2}px`); let y = 0, from = H; for (const p of l) { const high = p.high ?? rest; set(p.part, y, high); if (LOW.includes(p.part)) from = Math.min(from, y); y += high; } { from = TALK + long; set('talk', from, H - from); } set('low', from, H - from);
  if (now) { const phone = isPhone(), W = DESK, z = WIDE / W, y = phone ? -14 : -2, two = phone && long > 350 /* a long phone: the answers get two rows, as big as a thumb wants them */, high = BALL + long - (two ? 440 : 316) - BUILD[0].high! - y; h.classList.toggle('kl-two', two); Object.assign(SYS, { phone, W, z, H: Math.round(high / z), x: 0, y }); for (const [n, v] of [['w', `${W}px`], ['h', `${SYS.H}px`], ['x', `${SYS.x}px`], ['y', `${y}px`], ['z', String(z)]]) h.style.setProperty(`--sy-${n}`, v); }
  h.classList.toggle('kl-sys', sys); h.classList.toggle('kl-phone', now && isPhone());
  h.style.setProperty('--fr-mid', `${BALL + long - from}px`); h.style.setProperty('--fr-long', `${long}px`); // the ball stays where it is, whatever stands above it
}
/** Not a booth (his own version at home). */
export const noFrame = (x: boolean) => { away = x; place(); };
if (typeof window !== 'undefined' && typeof document !== 'undefined' && document.documentElement?.classList) { place(); addEventListener('resize', place); useBooth.subscribe(place);
  // something called into sight can push the whole tall screen up a little, the window's own keyboard too: it goes right back
  addEventListener('scroll', () => { const h = document.documentElement; if (h.classList.contains('kl-frame') && (h.scrollTop || h.scrollLeft)) { h.scrollTop = 0; h.scrollLeft = 0; } }, { passive: true }); }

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
let way: '' | 'build' | 'his' = '';
/**
 * The real Kleegr, as on a desktop, on every glass (Chaim, Dec 25, 1:42 PM: "I want to see the regular clear dashboard and not different layouts. Has to be the
 * layout of the Kleegr dashboard, my regular desktop website"). DESK is how wide a computer it stands on, W x H how big it thinks it is, z how much of that is left on
 * the glass, x and y where, in points of the canvas. A tall glass has it on top, as wide as the glass, and the AI's own layer in the band below it. A wide one (a
 * computer, a phone held sideways) is filled by it, and the layer stands at its foot. To show a part of it canvas/camera.ts zooms in; the page itself never changes.
 */
export const DESK = 1280, /** On a long phone it isn't longer than a page is: the rest belongs to the ball and the answers. */ LONGEST = 2200;
export interface Sys { phone: boolean; /** The glass is wider than high. */ wide: boolean; W: number; H: number; z: number; x: number; y: number; /** The menu at the left and the bar on top, in its own points. */ menu: number; top: number }
export const SYS: Sys = { phone: false, wide: false, W: DESK, H: 1493, z: WIDE / DESK, x: 0, y: 0, menu: 264, top: 48 };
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
  if (typeof document === 'undefined' || typeof innerHeight !== 'number') return; const h = document.documentElement, on = fits(); h.classList.toggle('kl-frame', on); h.classList.toggle('kl-his', way === 'his'); smaller(on); if (on !== framed()) useFrame.setState({ on, ...(on ? {} : { signs: false }) }); if (!on) return;
  if (way === 'build') { desk(h); return; } h.classList.remove('kl-sys', 'kl-phone', 'kl-two', 'kl-wide');
  const long = Math.max(0, Math.min(LONGER, (innerHeight / innerWidth) * WIDE - 1920)); BUILD[1].high = HIGH + long; for (const l of [LAYOUT, END]) l[1].high = TALL + long; SCREEN.H = Math.round(((TALL + long) * SCREEN.W) / (WIDE - 2 * FREE)); /* a longer glass shows more of it */
  const l = LAYOUT, fixed = l.reduce((n, p) => n + (p.high ?? 0), 0), least = 1800 + long - fixed, k = Math.min(innerWidth / WIDE, innerHeight / (fixed + least)), x = Math.max(0, innerWidth / k - WIDE) / 2; tell(h, { k, x, bx: x, free: FREE, w: SCREEN.W, wh: SCREEN.H, z: (WIDE - 2 * FREE) / SCREEN.W, long, H: innerHeight / k, top: l[0].high!, page: l[1].high! });
}
interface Told { k: number; x: number; bx: number; free: number; w: number; wh: number; z: number; long: number; H: number; top: number; page: number }
function tell(h: HTMLElement, t: Told): void {
  const set = (n: string, v: string | number) => h.style.setProperty(`--fr-${n}`, typeof v === 'number' ? `${v}px` : v), from = TALK + t.long;
  set('k', String(t.k)); set('z', String(t.z)); set('x', t.x); set('bx', t.bx); set('free', t.free); set('w', t.w); set('wh', t.wh); set('his-w', HIS.W); set('his-h', HIS.H); set('top-y', 0); set('top-h', t.top); set('page-y', t.top); set('page-h', t.page); set('talk-y', from); set('talk-h', t.H - from); set('low-y', from); set('low-h', t.H - from); set('mid', BALL - TALK); set('long', t.long);
}
/** The real Kleegr on this glass. */
function desk(h: HTMLElement): void {
  const wide = innerWidth > innerHeight, phone = !wide && isPhone(), k = wide ? Math.max(innerHeight / 1800, 0.34) : Math.min(innerWidth / WIDE, innerHeight / 1800), H = innerHeight / k, full = innerWidth / k, long = wide ? H - 1800 : Math.max(0, H - (phone ? 1905 : 1920)), two = phone && long > 350; // a long phone: the answers get two rows, as big as a thumb wants them
  const top = wide || phone ? 0 : 150, W = wide ? Math.max(DESK, Math.round(innerWidth)) : DESK, w = wide ? full : WIDE, z = w / W, page = wide ? H : Math.min(BALL + long - (two ? 440 : 316) - top, phone ? LONGEST * z : Infinity);
  BUILD[0].high = top; BUILD[1].high = page; Object.assign(SYS, { phone, wide, W, z, H: Math.round(page / z), x: 0, y: 0 });
  tell(h, { k, x: Math.max(0, full - WIDE) / 2, bx: wide ? 0 : Math.max(0, full - WIDE) / 2, free: 0, w, wh: page, z: 1, long, H, top, page });
  for (const [n, v] of [['w', `${W}px`], ['h', `${SYS.H}px`], ['z', String(z)]]) h.style.setProperty(`--sy-${n}`, v);
  h.classList.add('kl-sys'); h.classList.toggle('kl-two', two); h.classList.toggle('kl-phone', phone); h.classList.toggle('kl-wide', wide);
}
/** Not a booth (his own version at home). */
export const noFrame = (x: boolean) => { away = x; place(); };
if (typeof window !== 'undefined' && typeof document !== 'undefined' && document.documentElement?.classList) { place(); addEventListener('resize', place); useBooth.subscribe(place);
  // something called into sight can push the whole tall screen up a little, the window's own keyboard too: it goes right back
  addEventListener('scroll', () => { const h = document.documentElement; if (h.classList.contains('kl-frame') && (h.scrollTop || h.scrollLeft)) { h.scrollTop = 0; h.scrollLeft = 0; } }, { passive: true }); }

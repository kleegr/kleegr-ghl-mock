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
import { idea } from '@/low/idea';
import { useBooth } from '@/booth/flag';
import { smaller } from './eyes';
import { vars, where } from '@/low/where';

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
 * The three parts of the glass, Chaim's own (Dec 24, 2:43 PM, settled Dec 25, 1:52 PM: "you have to divide the screen. It should look the same way it looks on a regular
 * desktop, not vertical. It has to be horizontal, like a regular website screen. We have to utilize all the other real estate for other stuff").
 *   top     the logo, "win big" and the code. Nothing else
 *   page    the real Kleegr as on a desktop, DESK.W x DESK.H, lying wide, whole. It stands there from the first second to the last and nothing ever covers it
 *   below   (--fr-below-y, --fr-below-h) all the rest (src/low): his system being built, and the talk: the ball, the question, the answers
 * A phone held up has the same three. A glass that's wider than high (a computer, a phone held sideways) is filled by the desktop, the talk is a slim strip under it.
 */
export const DESK = { W: 1440, H: 900 }, /** What the slim strip needs, in units. */ STRIP = 150;
export interface Sys { phone: boolean; /** The glass is wider than high. */ wide: boolean; W: number; H: number; z: number; x: number; y: number; /** The menu at the left and the bar on top, in its own points. */ menu: number; top: number }
export const SYS: Sys = { phone: false, wide: false, W: DESK.W, H: DESK.H, z: WIDE / DESK.W, x: 0, y: 0, menu: 264, top: 48 };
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
/** Since Dec 27 (EXPERIENCE.md) Kleegr is a whole tall screen, no strip in the middle. */
const tall = idea === 5;
/** What a version has to know about the glass, in units (1080 = its whole width). `top`: how high the strip with the logo and the code is. */
export interface Glass { H: number; top: number; phone: boolean; /** Wider than high, and then how wide it is in units. A version may say nothing for it: Kleegr takes all of it. */ wide?: boolean; full?: number }
/** Where Kleegr stands on it, and how wide it is inside. */
export interface Desk { x: number; y: number; w: number; h: number; W: number }
let lay: ((g: Glass) => Desk | undefined) | undefined;
/** A version puts Kleegr somewhere else (src/versions). Nothing said: as version 1. */
export const layout = (f?: (g: Glass) => Desk | undefined): void => { if (f === lay) return; lay = f; place(); };
/** The end of a visit: the code on top gets big, and the strip it stands in is so much higher (frame/End.tsx). */ export const tops = { more: 0 };
/** On a glass that's wider than high: so much bigger everything in Kleegr is (agents/small.ts). */
export const bigger = { by: (): number => 1 };
/** The real Kleegr on this glass. */
function desk(h: HTMLElement): void {
  const wide = innerWidth > innerHeight, phone = !wide && isPhone(), k = wide ? Math.max(0.36, Math.min(0.62, innerHeight / 1250)) : Math.min(innerWidth / WIDE, innerHeight / 1800), H = innerHeight / k, full = innerWidth / k, long = wide ? H - STRIP / 2 - BALL : Math.max(0, H - (phone ? 1905 : 1920));
  const top = wide ? 0 : phone ? 150 : 172 + tops.more, own_ = tall ? lay?.({ H, top, phone, wide, full }) : undefined, side = wide ? own_ : undefined, d = tall && !wide ? own_ ?? { x: 0, y: top, w: WIDE, h: H - top - (phone ? 660 : 610) /* Kleegr as big as it goes, the living light under it */, W: 1200 /* a size bigger to read from where one stands */ } : null;
  const W = d ? d.W : side ? side.W : wide ? Math.round(Math.max(DESK.W, innerWidth) / bigger.by()) : DESK.W, w = d ? d.w : side ? side.w : wide ? full : WIDE, z = w / W, page = d ? d.h : side ? side.h : wide ? H - STRIP : DESK.H * z, y = d ? d.y : side ? side.y : top, foot = y + page, x = Math.max(0, full - WIDE) / 2;
  BUILD[0].high = top; BUILD[1].high = page; Object.assign(SYS, { phone, wide, W, z, H: Math.round(page / z), x: 0, y: 0 });
  tell(h, { k, x, bx: wide ? side?.x ?? 0 : x + (d?.x ?? 0), free: 0, w, wh: page, z: 1, long, H, top, page }); h.style.setProperty('--fr-page-y', `${y}px`);
  const mid = BALL + long, own = !!d /* there he signs up where Kleegr stood, and the light stays under it */, from = wide ? 24 : own ? y + 20 : foot + 24 /* signing up (modules/close): under the desktop, down to the ball. On a wide glass there's no room under it */, room = (wide || own ? foot : mid - 80) - from - 12, first = foot + (H - foot) * (phone ? 0.36 : 0.3);
  for (const [n, v] of [['sy-w', `${W}px`], ['sy-h', `${SYS.H}px`], ['sy-z', String(z)], ['fr-first-y', `${wide ? mid : first}px`], ['fr-full', `${full}px`], ['fr-below-y', `${foot}px`], ['fr-ask-y', `${from}px`], ['fr-ask-h', `${room}px`], ['fr-ask-keys', `${Math.max(340, Math.min(640, room * 0.42))}px`], ['fr-below-h', `${H - foot}px`]]) h.style.setProperty(`--${n}`, v);
  // what's under it, on a glass that's higher than wide: src/low
  if (!wide) { const l = where({ foot, H, phone }); for (const [n, v] of vars(l)) h.style.setProperty(n, v); h.classList.toggle('lo-three', l.talk.three); }
  h.classList.add('kl-sys'); h.classList.toggle('kl-two', phone && long > 350); h.classList.toggle('kl-phone', phone); h.classList.toggle('kl-wide', wide);
}
/** Not a booth (his own version at home). */
export const noFrame = (x: boolean) => { away = x; place(); };
if (typeof window !== 'undefined' && typeof document !== 'undefined' && document.documentElement?.classList) { place(); addEventListener('resize', place); useBooth.subscribe(place);
  // something called into sight can push the whole tall screen up a little, the window's own keyboard too: it goes right back
  addEventListener('scroll', () => { const h = document.documentElement; if (h.classList.contains('kl-frame') && (h.scrollTop || h.scrollLeft)) { h.scrollTop = 0; h.scrollLeft = 0; } }, { passive: true }); }

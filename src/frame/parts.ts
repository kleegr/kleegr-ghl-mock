/**
 * The tall touchscreen in Chaim's own three parts (Dec 24): the code and the promotion on top, always there; only Kleegr in the
 * middle, where the AI works and he can take over; the control at the bottom, right at his hand: the businesses and the talking.
 * LAYOUT is all there is to move: the pieces from top to bottom, how high each one is on a screen of 1080, the page takes the rest.
 * His screen stands on the floor (his photo): the picture goes from about 27 to 75 inches above it. So the bottom part begins high, what one
 * presses stands at its upper edge, and below about 1700 there's nothing to press. The glass mirrors: light grounds, strong letters.
 * Each piece gets its place as --fr-<name>-y and --fr-<name>-h (in units of 1080), --fr-k is how much bigger the screen really is.
 */
import { create } from 'zustand';

export interface Piece { part: string; high?: number }
export const WIDE = 1080;
export const LAYOUT: Piece[] = [{ part: 'top', high: 256 }, { part: 'page' }, { part: 'trades', high: 134 }, { part: 'talk', high: 576 }];
/** What belongs to the bottom part, together: the keyboard comes up over it. */
export const LOW = ['trades', 'talk'];

export const useFrame = create<{ /** The tall screen in three parts. */ on: boolean; /** He signs up: that stands over the whole middle, the page waits below it as he left it. */ signs: boolean }>()(() => ({ on: false, signs: false }));
export const framed = () => useFrame.getState().on;

/** At home, on his own phone, it isn't a booth. */
let away = false;
const fits = () => typeof innerHeight === 'number' && innerHeight > innerWidth * 1.3 && innerWidth >= 700 && !away;
/** Without the assistant nobody is there to talk to: its place goes to the page. */
const talks = () => document.documentElement.classList.contains('kl-on');

export function place(): void {
  if (typeof document === 'undefined' || typeof innerHeight !== 'number') return; const h = document.documentElement, on = fits(); h.classList.toggle('kl-frame', on); if (on !== framed()) useFrame.setState({ on, ...(on ? {} : { signs: false }) }); if (!on) return;
  const k = innerWidth / WIDE, H = innerHeight / k, l = LAYOUT.map((p) => ({ ...p, high: p.part === 'talk' && !talks() ? 0 : p.high })), rest = Math.max(400, H - l.reduce((n, p) => n + (p.high ?? 0), 0)), set = (name: string, y: number, high: number) => { h.style.setProperty(`--fr-${name}-y`, `${y}px`); h.style.setProperty(`--fr-${name}-h`, `${high}px`); };
  h.style.setProperty('--fr-k', String(k)); let y = 0, from = H; for (const p of l) { const high = p.high ?? rest; set(p.part, y, high); if (LOW.includes(p.part)) from = Math.min(from, y); y += high; } set('low', from, H - from);
}
/** Not a booth (his own version at home). */
export const noFrame = (x: boolean) => { away = x; place(); };
if (typeof window !== 'undefined' && typeof document !== 'undefined' && document.documentElement?.classList) { place(); addEventListener('resize', place); }

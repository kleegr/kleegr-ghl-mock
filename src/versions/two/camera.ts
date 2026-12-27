/**
 * The real Kleegr fills the whole glass, and the glass goes close to what's being done there, so one reads it from six feet; done, it steps back. Only <body> is moved: whatever measures itself in the page
 * goes on as always (frame/eyes.ts asks where it stands). His own finger in the page: it stays where it is.
 */
import { useNear } from '@/canvas/near';
import { real } from '@/frame/eyes';
import { SYS } from '@/frame/parts';
import { low as foot0 } from './desk';

export interface Box { x: number; y: number; w: number; h: number }
/** Stays at least so long, and goes back so long after nothing is shown any more (ms). */
const STAYS = 1500, BACK = 1100;
const root = () => document.documentElement, num = (n: string) => parseFloat(root().style.getPropertyValue(n)) || 0;
let z = 1, x = 0, y = 0, at = -1e9, off = 0, timer: ReturnType<typeof setInterval> | undefined, low = 0, gone = 0, last: Element | null = null;

/** What's marked on the page right now, on the glass (pixels). null: nothing. */
export function marked(): Box | null { const l = document.querySelector<HTMLElement>('.sy-light[data-on]'); if (!l || root().classList.contains('kl-in')) return null; const r = real.rect(l); return r.width > 3 ? { x: r.left, y: r.top, w: r.width, h: r.height } : null; }
function put(Z: number, X: number, Y: number): void { if (Math.abs(Z - z) < 0.01 && Math.abs(X - x) < 2 && Math.abs(Y - y) < 2) return; z = Z; x = X; y = Y; at = performance.now(); const h = root().style; h.setProperty('--v2-z', Z.toFixed(4)); h.setProperty('--v2-x', `${X.toFixed(1)}px`); h.setProperty('--v2-y', `${Y.toFixed(1)}px`); }
export const home = (): void => put(1, 0, 0);
/** Where the whole page stands, and what can be seen of it: from the strip on top down to what stands at the foot. All of it in pixels. */
const stands = () => { const k = num('--fr-k') || 1, X = (num('--fr-bx')) * k, Y = num('--fr-page-y') * k, W = num('--fr-w') * k, H = num('--fr-wh') * k; return { X, Y, W, H, foot: Math.min(innerHeight, low * k || innerHeight) }; };
function look(): void {
  const h = root().classList, t = performance.now(); if (SYS.wide || foot0.on || h.contains('kl-in') || h.contains('kl-real')) { if (!gone) gone = t; if (t - gone > 420) { home(); last = null; } return; } /* it goes where it stands, and is back at its place before one sees it again */ gone = 0;
  const s = useNear.getState(); if (s.hand && t - s.at < 6000) { off = 0; return; } const l = document.querySelector<HTMLElement>('.sy-light[data-on]'); if (!l || !s.e || s.hand) { if (!off) off = t; if (t - off > BACK && t - at > STAYS) { home(); last = null; } return; }
  off = 0; if (s.e === last && t - at < 6000) return; if (t - at < STAYS && last) return;
  const B = real.rect(document.body), r = real.rect(l), { X, Y, W, H, foot } = stands(); if (B.width < 10 || r.width < 3) return; const f = { x: (r.left - B.left) / B.width, y: (r.top - B.top) / B.height, w: r.width / B.width, h: r.height / B.height };
  // a word gets big, a whole list hardly
  const most = SYS.phone ? 2.7 : 1.62, see = foot - Y, Z = Math.max(1, Math.min(most, 0.8 / f.w, (see * 0.62) / (f.h * H)));
  let L = innerWidth / 2 - (f.x + f.w / 2) * W * Z, T = Y + see * 0.46 - (f.y + f.h / 2) * H * Z; L = Math.min(X, Math.max(X + W - W * Z, L)); T = Math.min(Y, Math.max(foot - H * Z, T));
  last = s.e; put(Z, L - X, T - Y);
}
/** `foot`: from here down something else stands on the glass (units). */
export function camera(foot: () => number): () => void { clearInterval(timer); timer = setInterval(() => { low = foot(); look(); }, 120); const back = () => { z = 0; last = null; home(); }; addEventListener('resize', back); return () => { clearInterval(timer); removeEventListener('resize', back); z = 0; home(); }; }

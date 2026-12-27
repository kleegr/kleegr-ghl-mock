/**
 * The real Kleegr fills the whole glass, and the glass goes close to what's being done there, so one reads it from six feet; done, it steps back. Only <body> is moved: whatever measures itself in the page
 * goes on as always (frame/eyes.ts asks where it stands). While something is shown the menu lies beside the glass; as soon as it's his turn all of Kleegr stands there. His own finger in the page: it stays where it is.
 */
import { useNear } from '@/canvas/near';
import { useDirector } from '@/director/director';
import { real } from '@/frame/eyes';
import { SYS } from '@/frame/parts';
import { stage } from '@/shows/stage';
import { low as foot0 } from './desk';

export interface Box { x: number; y: number; w: number; h: number }
/** Stays at least so long, and goes back so long after nothing is shown any more (ms). */
const STAYS = 1900, BACK = 1100, /** All of it first, then closer. */ WHOLE = 1300;
const root = () => document.documentElement, num = (n: string) => parseFloat(root().style.getPropertyValue(n)) || 0;
let z = 1, x = 0, y = 0, at = -1e9, off = 0, timer: ReturnType<typeof setInterval> | undefined, low = 0, gone = 0, began = 0, last: unknown = null, was = '', known = new WeakSet<Element>(), fresh: { e: Element; t: number }[] = [];

/** What's marked on the page right now, on the glass (pixels). null: nothing. */
export function marked(): Box | null { const l = document.querySelector<HTMLElement>('.sy-light[data-on]'); if (!l || root().classList.contains('kl-in')) return null; const r = real.rect(l); return r.width > 3 ? { x: r.left, y: r.top, w: r.width, h: r.height } : null; }
function put(Z: number, X: number, Y: number): void { if (Math.abs(Z - z) < 0.01 && Math.abs(X - x) < 2 && Math.abs(Y - y) < 2) return; z = Z; x = X; y = Y; at = performance.now(); const h = root().style; h.setProperty('--v2-z', Z.toFixed(4)); h.setProperty('--v2-x', `${X.toFixed(1)}px`); h.setProperty('--v2-y', `${Y.toFixed(1)}px`); }
export const home = (): void => put(1, 0, 0);
/** Where the whole page stands, and what can be seen of it: from the strip on top down to what stands at the foot. All of it in pixels. */
const stands = () => { const k = num('--fr-k') || 1, X = num('--fr-bx') * k, Y = num('--fr-page-y') * k, W = num('--fr-w') * k, H = num('--fr-wh') * k; return { X, Y, W, H, foot: Math.min(innerHeight, low * k || innerHeight) }; };
/** A page that builds itself (acts/build/raise.ts): what became real a moment ago, all of it together. */
function built(t: number): Box | null {
  const w = root().getAttribute('data-bw') ?? ''; if (w !== was) { was = w; known = new WeakSet(); fresh = []; } if (!w) return null;
  document.querySelectorAll('[data-bwin]').forEach((e) => { if (!known.has(e)) { known.add(e); fresh.push({ e, t }); } }); fresh = fresh.filter((f) => t - f.t < 1500 && f.e.isConnected);
  let L = 1e9, T = 1e9, R = -1e9, B = -1e9; for (const f of fresh) { if (t - f.t < 160) continue; const r = real.rect(f.e); if (r.width < 4 || r.height < 4) continue; L = Math.min(L, r.left); T = Math.min(T, r.top); R = Math.max(R, r.right); B = Math.max(B, r.bottom); } return R > L ? { x: L, y: T, w: R - L, h: B - T } : null;
}
function look(): void {
  const h = root().classList, t = performance.now(); if (SYS.wide || foot0.on || h.contains('kl-in') || h.contains('kl-real')) { if (!gone) gone = t; if (t - gone > 420) { home(); last = null; began = 0; } return; } /* it goes where it stands, and is back at its place before one sees it again */ gone = 0;
  const s = useNear.getState(), d = useDirector.getState(); if (s.hand && t - s.at < 6000) { off = 0; return; } const shows = (d.state === 'plays' && !!d.act) || stage.on; if (!shows) began = 0; else if (!began) began = t;
  const m = !s.hand && s.e ? marked() : null, to = m ?? built(t), key = m ? s.e : to ? `${was} ${fresh.length} ${Math.round(to.y / 40)}` : null, main = shows && t - began > WHOLE ? document.querySelector('[data-shell] main') : null; if (!to && !main) { if (!off) off = t; if (t - off > BACK && t - at > STAYS) { home(); last = null; } return; } off = 0;
  const B = real.rect(document.body), { X, Y, W, H, foot } = stands(), see = foot - Y; if (B.width < 10) return; const part = (r: Box) => ({ x: (r.x - B.left) / B.width, y: (r.y - B.top) / B.height, w: r.w / B.width, h: r.h / B.height }), of = (e: Element): Box => { const r = real.rect(e); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const M = main ? part(of(main)) : null, near = M && M.w > 0.5 ? Math.min(1.34, 1 / M.w) : 1, set = (Z: number, cx: number, top: number) => { const L = Math.min(X, Math.max(X + W - W * Z, innerWidth / 2 - cx * W * Z)), T = Math.min(Y, Math.max(foot - H * Z, top)); put(Z, L - X, T - Y); };
  if (!to) { if (M && last !== 'main' && t - at > STAYS) { last = 'main'; set(near, M.x + M.w / 2, Y); } return; }
  if ((key === last && t - at < 6000) || (last && t - at < STAYS)) return; const f = part(to), menu = M && f.x + f.w / 2 < M.x, most = SYS.phone ? 2.7 : 1.62, Z = menu ? 1 : Math.max(near, Math.min(most, 0.84 / f.w, (see * 0.62) / (f.h * H)));
  // it's well in sight already: nothing moves
  const l = X + x + f.x * W * z, o = Y + y + f.y * H * z; if (last && Z < z * 1.22 && Z > z * 0.8 && l > 6 && l + f.w * W * z < innerWidth - 6 && o > Y + 4 && o + f.h * H * z < foot) { last = key; return; }
  last = key; set(Z, f.x + f.w / 2, Y + see * 0.46 - (f.y + f.h / 2) * H * Z);
}
/** `foot`: from here down something else stands on the glass (units). */
export function camera(foot: () => number): () => void { clearInterval(timer); timer = setInterval(() => { low = foot(); look(); }, 120); const back = () => { z = 0; last = null; home(); }; addEventListener('resize', back); return () => { clearInterval(timer); removeEventListener('resize', back); z = 0; home(); }; }

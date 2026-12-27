/**
 * ONE THING TO LOOK AT. The real Kleegr fills the whole glass, and while something is shown the glass goes close to that one part: it stands there big and clear, everything around it steps back behind a white
 * veil. So one reads it from a few steps away, and what one sees is always the real page. It stays with that part until the next one comes; the moment it's his turn, or his finger is on the page, all of Kleegr
 * stands there as always. Only <body> is moved: whatever measures itself in the page goes on (frame/eyes.ts asks where it stands).
 */
import { around, useNear } from '@/canvas/near';
import { useDirector } from '@/director/director';
import { real } from '@/frame/eyes';
import { SYS } from '@/frame/parts';
import { stage } from '@/shows/stage';
import { low as foot0 } from './desk';

export interface Box { x: number; y: number; w: number; h: number }
/** What Page.tsx says: from where to where Kleegr can be seen, in units, and the two sheets of the veil. */
export interface Sight { top: number; foot: number; veil?: HTMLElement | null }
/** Stays at least so long, and goes back so long after nothing is shown any more (ms). */
const STAYS = 1700, BACK = 1100, /** A page that just came: first all of it, behind the veil. */ WHOLE = 700, /** The closest it goes. */ CLOSE = 1.95, CLOSE_PHONE = 3;
const root = () => document.documentElement, num = (n: string) => parseFloat(root().style.getPropertyValue(n)) || 0;
let z = 1, x = 0, y = 0, at = -1e9, off = 0, timer: ReturnType<typeof setInterval> | undefined, gone = 0, began = 0, focus: Element | null = null, seen = -1, cam = '', was = '', built: { e: Element; t: number; n: number }[] = [], known = new WeakSet<Element>(), sheet = 0, hole = 'off', part0 = '', rest: Element | null | undefined, sight: Sight = { top: 0, foot: 0 };

/** What's marked on the page right now, on the glass (pixels). null: nothing. */
export function marked(): Box | null { const l = document.querySelector<HTMLElement>('.sy-light[data-on]'); if (!l || root().classList.contains('kl-in')) return null; const r = real.rect(l); return r.width > 3 ? { x: r.left, y: r.top, w: r.width, h: r.height } : null; }
function put(Z: number, X: number, Y: number): void { if (Math.abs(Z - z) < 0.01 && Math.abs(X - x) < 2 && Math.abs(Y - y) < 2) return; z = Z; x = X; y = Y; at = performance.now(); const h = root().style; h.setProperty('--v2-z', Z.toFixed(4)); h.setProperty('--v2-x', `${X.toFixed(1)}px`); h.setProperty('--v2-y', `${Y.toFixed(1)}px`); }
/** The veil: 'off', 'plain' (over everything), or a clear place in it. Two sheets, one goes as the other comes: nothing on it ever moves, so it costs a slow screen nothing. */
function veil(to: 'off' | 'soft' | 'plain' | Box, soft = to === 'soft'): void {
  const l = sight.veil?.children as HTMLCollectionOf<HTMLElement> | undefined; if (!l || l.length < 2) return; const key = typeof to === 'string' ? to : [to.x, to.y, to.x + to.w, to.y + to.h].map((n) => Math.round(n / 9)).join() + soft; if (key === hole) return; hole = key;
  l[sheet].removeAttribute('data-on'); if (to === 'off') return; sheet = 1 - sheet; const s = l[sheet].style, b = typeof to === 'string' ? { x: -40, y: -40, w: 2, h: 2 } : to; s.left = `${b.x}px`; s.top = `${b.y}px`; s.width = `${b.w}px`; s.height = `${b.h}px`; l[sheet].toggleAttribute('data-soft', soft || to === 'plain' /* nothing is lit yet: the page has to be seen, else it looks as if it didn't load (STRANGER) */); l[sheet].setAttribute('data-on', '');
}
export const home = (): void => put(1, 0, 0);
const union = (l: Box[]): Box | null => { let L = 1e9, T = 1e9, R = -1e9, B = -1e9; for (const r of l) { if (r.w < 4 || r.h < 4) continue; L = Math.min(L, r.x); T = Math.min(T, r.y); R = Math.max(R, r.x + r.w); B = Math.max(B, r.y + r.h); } return R > L ? { x: L, y: T, w: R - L, h: B - T } : null; };
const of = (e: Element): Box => { const r = real.rect(e); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
/** What a page that builds itself is going to fill: its fine sketch is the one thing to look at until the first part stands there. */
const SKETCH: Record<string, string> = { board: '[data-tour="opportunities.stageColumn"]', auto: '[data-tour="automations.canvas"]', rows: '[data-tour="lists.page"] table', asks: '[data-tour="form.canvas"]', phone: '[data-tour="voice.greeting"],[data-tour="voice.job"]', numbers: '[data-tour="dashboard.page"] section[data-widget]', people: '[data-tour="settings.staff"] table' };
/** A page that builds itself (acts/build/raise.ts): all of it that stands there already, and what came just now. */
function builds(t: number, stop: string): { all: Box | null; now: Box | null; n: number } | null {
  const w = root().getAttribute('data-bw') ?? ''; if (stop !== part0 || (w && w !== was)) { part0 = stop; was = w; known = new WeakSet(); built = []; } /* it's all there: what was built stays clear until the next part */ if (!was) return null; const last = built[built.length - 1];
  let n = last ? (t - last.t > 900 ? last.n + 1 : last.n) : 1; document.querySelectorAll('[data-bwin]').forEach((e) => { if (!known.has(e)) { known.add(e); built.push({ e, t, n }); } }); built = built.filter((b) => b.e.isConnected); if (!built.length) return null; n = built[built.length - 1].n;
  return { all: union(built.filter((b) => t - b.t > 160).map((b) => of(b.e))), now: union(built.filter((b) => b.n === n && t - b.t > 160).map((b) => of(b.e))), n };
}
/** An open window is often marked over the whole page, with the window itself in it: that one is meant. */
function pane(d: Element): Element { const D = of(d), l = [...d.children].map((e) => ({ e, r: of(e) })).filter((x) => x.r.w > 60 && x.r.h > 40 && x.r.w * x.r.h < D.w * D.h * 0.9).sort((a, b) => b.r.w * b.r.h - a.r.w * a.r.h); return l[0]?.e ?? d; }
/** What belongs together around the marked thing: the open window it's in, its card, its row. */
function piece(e: Element, W: number, H: number): Element {
  const d = e.closest('[role=dialog]'); if (d && d.closest('[data-shell]')) return pane(d); const c = around(e), r = of(c); return r.w < W * z * 0.84 && r.h < H * z * 0.45 ? c : e;
}
function look(): void {
  const h = root().classList, t = performance.now(); if (SYS.wide || foot0.on || h.contains('kl-in') || h.contains('kl-real')) { if (!gone) gone = t; veil('off'); focus = null; if (t - gone > 420) { home(); cam = ''; began = 0; } return; } /* it goes where it stands, and is back at its place before one sees it again */ gone = 0;
  const s = useNear.getState(), d = useDirector.getState(), k = num('--fr-k') || 1, X = num('--fr-bx') * k, Y = num('--fr-page-y') * k, W = num('--fr-w') * k, H = num('--fr-wh') * k, foot = Math.min(innerHeight, sight.foot * k || innerHeight), top = Math.max(Y, sight.top * k), see = foot - top;
  if (s.hand && t - s.at < 9000) { off = 0; focus = null; cam = ''; veil('off'); return; }
  const act = d.state === 'plays' && !!d.act, /* he asked for something: the page he wanted to see is never covered, it only steps back a little around what's pointed at */ shows = act || stage.on, mark = !s.hand && s.e?.isConnected && document.querySelector('.sy-light[data-on]') ? s.e : null; if (!shows) began = 0; else if (!began) began = t;
  if (d.state === 'asks') { veil('plain'); focus = null; off = 0; return; } // the question is the one thing now
  if (mark && s.n !== seen) { seen = s.n; focus = piece(mark, W, H); } else if (focus && (!focus.isConnected || of(focus).w < 4)) focus = null;
  if (shows && !focus?.closest('[role=dialog]')) { const w = [...document.querySelectorAll('[data-shell] [role=dialog]')].filter((e) => of(e).w > 60).pop(); if (w) focus = pane(w); }
  if (shows) rest = undefined;
  if (!shows && !mark) { // his turn. What the show left behind steps back a little, so what the light says is the one thing; a page he asked for stands there as it is
    const on = document.querySelector('[data-shell] main')?.firstElementChild ?? null; if (!off) { off = t; if (rest === undefined) rest = on; } if (t - off > BACK) { veil(rest && rest === on ? 'soft' : 'off'); focus = null; if (t - at > STAYS) { home(); cam = ''; } } return;
  } off = 0; if (!shows) rest = null;
  const B = of(document.body); if (B.w < 10) return; const part = (r: Box): Box => ({ x: (r.x - B.x) / B.w, y: (r.y - B.y) / B.h, w: r.w / B.w, h: r.h / B.h }), glass = (f: Box, pad = 0): Box => ({ x: X + x + f.x * W * z - pad, y: Y + y + f.y * H * z - pad, w: f.w * W * z + 2 * pad, h: f.h * H * z + 2 * pad });
  const go = (Z: number, cx: number, T: number) => put(Z, Math.min(X, Math.max(X + W - W * Z, innerWidth / 2 - cx * W * Z)) - X, Math.min(top, Math.max(foot - H * Z, T)) - Y), up = builds(t, `${d.act} ${d.stop}`), main = document.querySelector('[data-shell] main'), M = main ? part(of(main)) : null, near = M && M.w > 0.5 ? Math.min(1.34, 1 / M.w) : 1;
  const b = focus ? of(focus) : up?.all && up.now ? (up.all.w < B.w * 0.62 && up.all.h < B.h * 0.4 ? up.all : up.now) : null, clear = focus ? b : up?.all ?? null;
  if (!b) { // nothing on it is meant yet: the page stands behind the veil, without its menu, and the words on top say what it is
    const how = SKETCH[root().getAttribute('data-bw') ?? ''], sk = shows && how ? union([...document.querySelectorAll(`[data-shell] :is(${how})`)].map(of)) : null, c = sk ? glass(part(sk), 10 * k) : null;
    veil(!act ? 'off' : c && c.y < foot && c.y + c.h > top ? c : 'soft'); if (t - began > WHOLE && cam !== 'main' && t - at > STAYS) { cam = 'main'; if (M) go(near, M.x + M.w / 2, top); } return;
  }
  // a high column or a long list: its upper end is what one reads
  const f = part(b), menu = M && f.x + f.w / 2 < M.x, win = !!focus && !!focus.closest('[role=dialog]'), /* a window as high as the page: it goes along with what's marked in it */ tall = win && f.h > 0.62, m = tall ? of(mark && focus!.contains(mark) ? mark : focus!) : null, mp = m && m.h < B.h * 0.5 ? part(m) : null, high = tall ? 1 : win ? f.h * H : Math.min(f.h * H, see * 0.42), Z = menu ? 1 : Math.max(win ? 1 : near, Math.min(SYS.phone ? CLOSE_PHONE : CLOSE, 0.9 / f.w, (see * (win ? 0.94 : 0.72)) / high)), g = glass(f), key = focus ? `f${seen} ${Math.round(f.w * 50)} ${Math.round(f.h * 50)}` : `b${was}${up?.n}`;
  const e = mp ? glass(mp) : g, inSight = g.x > -10 && g.x + Math.min(g.w, innerWidth) < innerWidth + 10 && (tall && !mp ? true : e.y > top - 10 && e.y + Math.min(e.h, see * 0.42) < foot + 10);
  if ((key !== cam || !inSight /* its list still slid */) && t - at > (!cam ? 0 : inSight ? STAYS : 750)) { const well = cam && cam !== 'main' && inSight && Z < z * 1.15 && Z > z * 0.87; cam = key; if (!well) go(Z, f.x + f.w / 2, mp ? Math.min(top + 26 * k - f.y * H * Z, top + see * 0.42 - (mp.y + mp.h / 2) * H * Z) : f.h * H * Z > see * 0.86 ? top + 26 * k - f.y * H * Z : top + see * 0.48 - (f.y + f.h / 2) * H * Z); }
  const c = clear ? glass(part(clear), 14 * k) : null; veil(c && c.y < foot && c.y + c.h > top ? c : act ? 'plain' : 'off', !act);
}
/** `f`: what Page.tsx knows, asked every time. */
export function camera(f: () => Sight): () => void { clearInterval(timer); const tick = () => { sight = f(); look(); }; timer = setInterval(tick, 120); const back = () => { z = 0; cam = ''; focus = null; hole = ''; home(); }; addEventListener('resize', back); return () => { clearInterval(timer); removeEventListener('resize', back); veil('off'); z = 0; home(); }; }

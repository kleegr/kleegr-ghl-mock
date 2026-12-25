/**
 * The way a person shows something in Kleegr (Chaim, Dec 25, 1:42 PM: only the real page, never another layout): he goes to the page, and then he comes closer to the
 * part he means. Nothing is cut out or drawn again. The whole real page is made bigger inside its own glass ([data-stage]), and back. His own fingers do the
 * same: two of them bring it closer, one pushes it around while it's close.
 */
import { glassAt, real } from '@/frame/eyes';
import { pace } from '@/frame/pace';
import { SYS } from '@/frame/parts';

interface At { s: number; x: number; y: number }
const HOME: At = { s: 1, x: 0, y: 0 };
let now: At = HOME, hand = false;
const shell = () => (typeof document === 'undefined' ? null : document.querySelector<HTMLElement>('[data-shell]'));
/** The glass it stands on, in points of the canvas. On a wide glass the AI's own layer lies over its foot: what's shown stays above that. */
const room = () => { const w = SYS.W * SYS.z, h = SYS.H * SYS.z; return { w, h, free: SYS.wide && h > 900 ? h - 380 : h }; };
/** Closer than this shows nothing more: a letter is as big as in a book then, also on a phone. */
export const nearest = () => (SYS.phone ? 3.6 : SYS.wide ? 2.2 : 2.5);
/** Never past the edge of the page. */
const edge = (a: At): At => { const { w, h } = room(), s = Math.max(1, Math.min(a.s, nearest() * 1.5)); return { s, x: Math.min(0, Math.max(w - w * s, a.x)), y: Math.min(0, Math.max(h - h * s, a.y)) }; };
function put(a: At, ms = 0): Promise<void> {
  now = edge(a); const e = shell(), far = Math.abs(now.s - 1) > 0.02; if (!e) return Promise.resolve(); document.documentElement.classList.toggle('kl-near', far);
  e.style.transition = ms ? `transform ${ms}ms cubic-bezier(.45,.05,.15,1)` : 'none'; e.style.setProperty('--cam-s', String(now.s)); e.style.setProperty('--cam-x', `${now.x}px`); e.style.setProperty('--cam-y', `${now.y}px`);
  return new Promise((r) => setTimeout(r, ms));
}
/** The list it stands in brings it into sight first, at once: the page only just came. */
function scrolls(e: Element) {
  for (let p = e.parentElement; p && !p.matches('[data-shell]'); p = p.parentElement) {
    if (p.scrollWidth <= p.clientWidth + 1 && p.scrollHeight <= p.clientHeight + 1) continue; const a = e.getBoundingClientRect(), b = p.getBoundingClientRect();
    if (a.left < b.left || a.right > b.right) p.scrollLeft += a.left + a.width / 2 - (b.left + b.width / 2); if (a.top < b.top || a.bottom > b.bottom) p.scrollTop += a.height > b.height ? a.top - b.top - 12 : a.top + a.height / 2 - (b.top + b.height / 2);
  }
}
export const camera = {
  at: () => now,
  /** Is it closer than the whole page? */
  near: () => now.s > 1.02,
  /** The whole page again. */
  home: (ms = pace.ms(650)) => (now.s === 1 ? Promise.resolve() : put(HOME, ms)),
  /** Closer to this part of the page. `most`: not closer than so many times. */
  async look(e: Element, ms = pace.ms(800), most = nearest()): Promise<void> {
    scrolls(e); const r = e.getBoundingClientRect() /* in the page's own points: frame/eyes.ts */, { w, h, free } = room(); if (!r.width || !r.height) return;
    const s = Math.max(1, Math.min(most, (w * 0.94) / (r.width * SYS.z), Math.max((free * 0.9) / (r.height * SYS.z), (w * 0.6) / (r.width * SYS.z)))), k = SYS.z * s, tall = r.height * k > free * 0.94;
    await put({ s, x: w / 2 - (r.left + r.width / 2) * k, y: tall ? free * 0.04 - r.top * k : Math.max(h - h * s, free / 2 - (r.top + r.height / 2) * k) }, Math.abs(s - now.s) < 0.01 && s === 1 ? 0 : ms);
  },
  /** It's another glass now. */
  reset() { now = HOME; hand = false; void put(HOME); },
};

/* his fingers */
if (typeof addEventListener === 'function' && typeof document !== 'undefined') {
  let two: { d: number; cx: number; cy: number; from: At } | null = null, one: { x: number; y: number; from: At; on: Element; moved: boolean } | null = null;
  const stage = () => document.querySelector<HTMLElement>('[data-stage]'), here = (t: Touch): [number, number] => { const g = stage()!, r = real.rect(g), k = r.width / g.offsetWidth || 1, [x, y] = glassAt(t); return [(x - r.left) / k, (y - r.top) / k]; };
  const ours = (e: TouchEvent) => document.documentElement.classList.contains('kl-sys') && (e.target as Element | null)?.closest?.('[data-stage]');
  addEventListener('touchstart', (e) => {
    if (!ours(e)) return;
    if (e.touches.length === 2) { const [a, b] = [here(e.touches[0]), here(e.touches[1])]; two = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, from: now }; one = null; hand = true; e.preventDefault(); }
    else if (e.touches.length === 1 && now.s > 1.02 && !(e.target as Element).closest('[draggable=true],[data-drag],input,textarea,[contenteditable=true]')) { const [x, y] = here(e.touches[0]); one = { x, y, from: now, on: e.target as Element, moved: false }; }
  }, { passive: false, capture: true });
  addEventListener('touchmove', (e) => {
    if (two && e.touches.length === 2) { e.preventDefault(); const [a, b] = [here(e.touches[0]), here(e.touches[1])], cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, s = Math.max(1, Math.min(nearest() * 1.5, two.from.s * (Math.hypot(a[0] - b[0], a[1] - b[1]) / two.d))), k = s / two.from.s; void put({ s, x: cx - (two.cx - two.from.x) * k, y: cy - (two.cy - two.from.y) * k }); return; }
    if (!one || e.touches.length !== 1) return; const [x, y] = here(e.touches[0]), dx = x - one.x, dy = y - one.y; if (!one.moved && Math.hypot(dx, dy) < 14) return; one.moved = true; e.preventDefault(); const y0 = one.from.y + dy; void put({ ...now, x: one.from.x + dx, y: y0 });
    // at the edge of the page the list under his finger goes on
    const rest = y0 - now.y; if (Math.abs(rest) > 1) { for (let p: Element | null = one.on; p && !p.matches('[data-shell]'); p = p.parentElement) if (p.scrollHeight > p.clientHeight + 1 && getComputedStyle(p).overflowY !== 'visible') { p.scrollTop -= rest / (SYS.z * now.s); break; } one = { ...one, x, y, from: now }; }
  }, { passive: false, capture: true });
  const ends = (e: TouchEvent) => { if (two && e.touches.length < 2) two = null; if (!e.touches.length) one = null; };
  addEventListener('touchend', ends, true); addEventListener('touchcancel', ends, true); addEventListener('resize', () => camera.reset());
  Object.assign(window, { klCamera: camera });
}
/** His own fingers brought it closer: then the AI doesn't pull it away under them. */
export const byHand = () => hand;

/** The line shows things (version 3): the nine words everybody calls (src/light/index.ts, `Light`), done by the living line. */
import { near, useNear } from '@/canvas/near';
import { real } from '@/frame/eyes';
import type { Light } from '@/light';
import { line, type Is, type Rect, type Spot } from './line';
import { pictureOf } from './pen';

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), num = (n: string) => parseFloat(document.documentElement.style.getPropertyValue(n)) || 0;
/** On the page we only look at, the whole glass is made smaller: everything is drawn in its smaller points then. */
const as = (): number => { const h = document.documentElement, w = h.offsetWidth; return (w && real.rect(h).width / w) || 1; };
const box = (e: Element): Rect => { const z = as(), r = real.rect(e); return { x: r.left / z, y: r.top / z, w: r.width / z, h: r.height / z }; };
/** Where Kleegr stands on the glass. */
export const stands = (): Rect => { const k = num('--fr-k') || 1; return { x: num('--fr-bx') * k, y: num('--fr-page-y') * k, w: num('--fr-w') * k, h: num('--fr-page-h') * k }; };
let turn = 0;

/** What's pointed at: a bit of its light runs there, the mark itself goes on when it lands (canvas/Light.tsx), and it looks there. */
function watches(): () => void {
  let n = useNear.getState().n; return useNear.subscribe((s) => { if (s.n === n) return; n = s.n; const e = s.e; if (!e || s.hand || document.documentElement.classList.contains('kl-in')) return; requestAnimationFrame(() => { if (!e.isConnected) return; const mark = document.querySelector('.sy-light[data-on]'), r = box(mark ?? e), from = line.top, x = Math.max(r.x + 8, Math.min(r.x + r.w - 8, from[0])), y = r.y + r.h; if (r.w < 4) return; line.sparks(from, [x, y]); line.looks(r.x + r.w / 2, r.y + r.h / 2, 2600); }); });
}
export const guide = {
  mount(b: HTMLElement) { const off = line.mount(b), un = watches(); return () => { un(); off(); }; },
  place(s: Spot) { line.to = s; }, is(w: Is) { if (w === 'greets' && line.is !== 'greets') { line.hops(); line.laughs(1400); } line.is = w; }, ears(t: () => number, h: () => number) { line.talk = t; line.hear = h; }, eyes(w: () => { x: number; y: number } | null) { line.look = w; },
  point(e: Element | null) { if (e instanceof HTMLElement) near.mark(e); else near.rest(); }, press() { near.tap(); },
  async become(shape: string, o: { stays?: number } = {}) { const k = pictureOf(shape), me = ++turn, stays = o.stays ?? 1.7; if (!k) { line.laughs(); return; } line.draws(k, 2.1); if (stays > 0) setTimeout(() => { if (me === turn) line.ring(); }, stays * 1000); await wait(480); },
  async open() { turn++; line.frames(stands(), num('--v3-under') * (num('--fr-k') || 1) || undefined); await wait(560); line.ring(); await wait(120); },
  home() { turn++; near.rest(); line.closes(stands()); }, hide(on: boolean) { line.hidden = on; }, way: 340,
  feel(m: string, seconds = 1.4) { if (/happy|wow/.test(m)) line.laughs(seconds * 1000); }, hop() { line.hops(); }, faces() { turn++; line.ring(); },
  look(at: Element | { x: number; y: number } | 'you' | null, seconds = 2) { if (at instanceof Element) { const r = box(at); line.looks(r.x + r.w / 2, r.y + r.h / 2, seconds * 1000); } else if (at && at !== 'you') line.looks(at.x, at.y, seconds * 1000); },
  async send(a: Element | Rect, b: Element | Rect, color?: [number, number, number]) { const [x, y] = [a, b].map((e) => { const r = e instanceof Element ? box(e) : e; return [r.x + r.w / 2, r.y + r.h / 2] as [number, number]; }); line.sparks(x, y, color ? `rgb(${color.join()})` : ''); await wait(400); },
  async make(e: Element) { const r = box(e); if (r.w > 3) line.sparks(line.top, [r.x + r.w / 2, r.y + r.h / 2], '', 300); await wait(260); },
} satisfies Partial<Light>;

/** The line shows things (version 3): the nine words everybody calls (src/light/index.ts, `Light`), done by the living line. */
import { near, useNear } from '@/canvas/near';
import { real } from '@/frame/eyes';
import type { Light } from '@/light';
import { line, type Rect } from './line';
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
export const guide: Light = {
  mount(b) { const off = line.mount(b), un = watches(); return () => { un(); off(); }; },
  place(s) { line.to = s; }, is(w) { if (w === 'greets' && line.is !== 'greets') { line.hops(); line.laughs(1400); } line.is = w; }, ears(t, h) { line.talk = t; line.hear = h; }, eyes(w) { line.look = w; },
  point(e) { if (e instanceof HTMLElement) near.mark(e); else near.rest(); }, press() { near.tap(); },
  async become(shape) { const k = pictureOf(shape), me = ++turn; if (!k) { line.laughs(); return; } line.draws(k, 2.1); setTimeout(() => { if (me === turn) line.ring(); }, 1700); await wait(480); },
  async open() { turn++; line.frames(stands()); await wait(560); line.ring(); await wait(120); },
  home() { turn++; near.rest(); line.closes(stands()); }, hide(on) { line.hidden = on; }, way: 340,
};

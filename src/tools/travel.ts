/** What changes place really goes there, one after the other but quick: the card he sees leaves its column and lands in the other one. Works for whatever carries its id (data-id): a card, a visit in the calendar, a line in a list. */
import { real } from '@/frame/eyes';

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const there = (r: DOMRect) => r.width > 4 && r.height > 4;
/** The piece in front on the empty canvas, else the whole page. */
const root = (): HTMLElement | null => document.querySelector<HTMLElement>('.cv-win[data-deep="0"] [data-cut]') ?? document.body;
const find = (id: string, of: HTMLElement) => [...of.querySelectorAll<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)].find((e) => there(real.rect(e)) && getComputedStyle(e).visibility !== 'hidden');
/** What one can see of the list it stands in: a card far down in its column lands at the column's foot. */
function seen(e: HTMLElement, r: DOMRect, of: HTMLElement): { x: number; y: number } {
  let { left: x, top: y } = r; for (let p = e.parentElement; p && p !== of.parentElement; p = p.parentElement) { if (getComputedStyle(p).overflowY === 'visible' && getComputedStyle(p).overflowX === 'visible') continue; const b = real.rect(p); y = Math.min(Math.max(y, b.top), b.bottom - r.height); x = Math.min(Math.max(x, b.left - r.width * 0.3), b.right - r.width * 0.7); }
  return { x, y };
}
let sky: HTMLElement | null = null;
/** Over the page, inside the piece: so a card keeps its look while it flies. */
function layer(of: HTMLElement): HTMLElement { if (sky?.isConnected && sky.parentElement === of) return sky; sky?.remove(); sky = document.createElement('div'); sky.setAttribute('aria-hidden', 'true'); sky.className = 'kl-sky'; sky.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:60;visibility:visible;overflow:visible'; of.append(sky); return sky; }
/** When the next one leaves, counted from the first: the first ones slowly enough to be understood, then quick. All of them together never take longer than about three seconds, also on a slow screen: then the last ones just stand there. */
const leaves = (i: number, n: number) => (n < 2 ? 0 : (i > 0 ? 260 : 0) + (i > 1 ? 200 : 0) + Math.max(0, i - 2) * Math.max(12, Math.min(150, 2600 / n))), LATE = 5000;
let since = 0;
/** The next picture on the glass, or a moment later when nobody draws one. */
const drawn = () => new Promise<void>((f) => { const t = setTimeout(f, 60); requestAnimationFrame(() => { clearTimeout(t); f(); }); });

/** Runs `change` for this one, and what can be seen of it travels. Comes back when the next one may leave. */
export async function travel(id: string, change: () => unknown, i = 0, n = 1, still: () => boolean = () => true): Promise<void> {
  if (!i) since = performance.now(); const of = typeof document === 'undefined' || !still() || performance.now() - since > LATE || typeof requestAnimationFrame === 'undefined' ? null : root(), a = of && find(id, of), r = a && real.rect(a), ghost = a && (a.cloneNode(true) as HTMLElement), wide = a?.offsetWidth ?? 0, from = a && r && of ? seen(a, r, of) : undefined;
  await change(); if (!of || !a || !r || !ghost || !from || !still()) return; await drawn();
  const up = layer(of), o = real.rect(up), k = o.width / (up.offsetWidth || o.width) || 1, b = find(id, of), q = b && real.rect(b), to = b && q ? seen(b, q, of) : undefined, far = to ? Math.hypot(to.x - from.x, to.y - from.y) : 0;
  const at = (p: { x: number; y: number }) => `translate(${(p.x - o.left) / k}px,${(p.y - o.top) / k}px)`;
  if (!b || !to) {      // it's gone from here: it goes up and away
    ghost.removeAttribute('data-id'); ghost.style.cssText += `;position:absolute;left:0;top:0;margin:0;width:${wide}px;transform-origin:50% 50%`; up.append(ghost); void ghost.animate([{ transform: `${at(from)} scale(1)`, opacity: 1 }, { transform: `${at(from)} scale(.7)`, opacity: 0 }], { duration: 320, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => undefined).then(() => ghost.remove());
  } else if (far > 12 * k) {
    ghost.removeAttribute('data-id'); ghost.style.cssText += `;position:absolute;left:0;top:0;margin:0;width:${wide}px;transform-origin:50% 50%;box-shadow:0 14px 34px rgba(30,20,90,.3)`; up.append(ghost); b.style.visibility = 'hidden';
    const x = (from.x + to.x) / 2, y = (from.y + to.y) / 2 - Math.min(60 * k, far * 0.12), t = Math.min(620, 320 + (far / k) * 0.35);
    void ghost.animate([{ transform: `${at(from)} rotate(0deg) scale(1)` }, { transform: `${at({ x, y })} rotate(-2.5deg) scale(1.06)`, offset: 0.5 }, { transform: `${at(to)} rotate(0deg) scale(1)` }], { duration: t, easing: 'cubic-bezier(.35,.05,.2,1)', fill: 'forwards' }).finished.catch(() => undefined).then(() => { ghost.remove(); b.style.visibility = ''; const c = find(id, of); if (c) { c.style.visibility = ''; glow(c); } });
  } else glow(b);
  if (i + 1 < n) await wait(Math.max(0, since + leaves(i + 1, n) - performance.now()));
}
/** It changed where it stands. */
function glow(e: HTMLElement) { e.animate([{ boxShadow: '0 0 0 3px rgba(21,94,239,.55)' }, { boxShadow: '0 0 0 3px rgba(21,94,239,0)' }], { duration: 700, easing: 'ease-out' }); }

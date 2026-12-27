/**
 * How words fly over his Kleegr (Words.tsx, Breath.tsx): up out of where they stand, big enough to read from three steps, and down to where they belong. They lie in the light's own layer,
 * nothing in the page changes for it, and nothing of them stays.
 */
import { near, useNear } from '@/canvas/near';
import { pace } from '@/frame/pace';
import { SYS } from '@/frame/parts';
import { air as sky } from './air';

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** How big a word is on its way, in units of the glass: big enough to read on his phone, where the page below it isn't. */
export const size = () => (SYS.phone ? 50 : SYS.wide ? 24 : 40);
export interface Spot { x: number; y: number; w: number; h: number }
/** On the desktop, in its own points; the layer is as much smaller as the desktop is. */
export const spot = (r: DOMRect): Spot => ({ x: r.left * SYS.z, y: r.top * SYS.z, w: r.width * SYS.z, h: r.height * SYS.z });
/** The words in the message as it stands there. */
export function rangeOf(line: Element, b: { from: number; to: number }, body: string): Range | undefined {
  const w = document.createTreeWalker(line, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const at = (n.nodeValue ?? '').indexOf(body); if (at < 0) continue; const r = document.createRange(); r.setStart(n, at + b.from); r.setEnd(n, at + b.to); return r; } return undefined;
}
/** The words stay lit where they stood, also while the talk moves up. Nothing is changed in the page for it. */
export const lit = (name: string, l: Range[]) => { const h = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights, H = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight; if (!h || !H) return; if (l.length) h.set(name, new H(...l)); else h.delete(name); };
/** Where one comes down, and how big its letters are there. Without `text` it goes into the thing as a whole. */
export interface Down { e: HTMLElement; r: () => Spot; text?: number }
export const letters = (e: Element) => (parseFloat(getComputedStyle(e).fontSize) || 14) * SYS.z;
/** In what was made out of it: the very words, if they stand there where one sees them, else the thing itself. */
export function onThing(put: string, thing?: Element): Down | undefined {
  if (!thing?.isConnected) return undefined; const want = put.toLowerCase(), d = SYS;
  for (const box of document.querySelectorAll('[data-shell] [role=dialog],[data-shell] main')) { const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const at = (n.nodeValue ?? '').toLowerCase().indexOf(want), e = n.parentElement; if (at < 0 || !e) continue; const g = document.createRange(); g.setStart(n, at); g.setEnd(n, at + want.length); const q = g.getBoundingClientRect(); if (q.width < 4 || q.left < 0 || q.top < 0 || q.right > d.W || q.bottom > d.H) continue; return { e, r: () => spot(g.getBoundingClientRect()), text: letters(e) }; } }
  return { e: thing as HTMLElement, r: () => spot(thing.getBoundingClientRect()) };
}
/** One word, up out of where it stands, a moment in the middle where one reads it, and down to its place. */
export function flies(box: HTMLElement | null, put: string, from: Spot, mid: { x: number; y: number }, to: () => Down | undefined | Promise<Down | undefined>, wait: number, lands: (d?: Down) => void, old = false): Promise<void> {
  if (!box) { lands(); return Promise.resolve(); } sky.flying++;
  const e = document.createElement('span'), W = SYS.W * SYS.z, H = SYS.H * SYS.z; let k = size(); e.className = old ? 'pw-w pw-old' : 'pw-w'; e.style.setProperty('--pw-size', `${k}px`); e.append(document.createElement('i'), put); box.append(e); if (e.offsetWidth > W * 0.66) { k *= (W * 0.66) / e.offsetWidth; e.style.setProperty('--pw-size', `${k}px`); }
  const w = e.offsetWidth, h = e.offsetHeight, s0 = Math.min(1, (14 * SYS.z) / k), x = Math.max(w / 2 + 12, Math.min(W - w / 2 - 12, mid.x)), y = Math.max(h / 2 + 8, Math.min(H - h / 2 - 8, mid.y)), go = (a: number, b: number, z: number) => `translate(${(a - w / 2).toFixed(1)}px,${(b - h / 2).toFixed(1)}px) scale(${z.toFixed(3)})`;
  const up = pace.ms(430), rests = pace.ms(SYS.phone ? 560 : 420), down = pace.ms(520), b = go(x, y, 1); let at: Down | undefined;
  e.style.transform = b; const first = e.animate([{ transform: go(from.x + from.w / 2, from.y + from.h / 2, s0), opacity: 0, offset: 0 }, { opacity: 1, offset: 0.25 }, { transform: b, opacity: 1, offset: 1 }], { duration: up, delay: wait, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards' });
  return first.finished.then(() => sleep(rests)).then(to).then((d) => {
    at = d; if (!d) return e.animate([{ opacity: 1 }, { opacity: 0, transform: go(x, y - 14, 0.92) }], { duration: 260, fill: 'forwards' }).finished; const t = d.r(), z = d.text ? d.text / k : 0.3;
    return e.animate([{ transform: b, opacity: 1 }, { opacity: 1, offset: 0.8 }, { transform: go(d.text ? t.x + (w * z) / 2 : t.x + t.w / 2, t.y + t.h / 2, z), opacity: d.text ? 1 : 0.2 }], { duration: down, easing: 'cubic-bezier(.55,0,.25,1)', fill: 'forwards' }).finished;
  }).catch(() => undefined).then(() => { sky.flying--; lands(at); e.remove(); });
}
/** While words are in the air the light on the desktop keeps out of it. What it wanted to show meanwhile, it shows after, if it's still the same page. */
export function quiet(same: () => boolean): () => void { let kept: Element | null = null; near.hold(1200); const un = useNear.subscribe((s) => { if (!s.e || s.hand || !same()) return; kept = s.e; near.hold(1200); }); return () => { un(); if (kept?.isConnected && same()) near.look(kept); }; }

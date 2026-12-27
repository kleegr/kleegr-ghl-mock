/**
 * What stands around Kleegr while it plays by itself: a white frame, so the page can come close without touching the rest of the glass, a white sheet behind which the next page is put up, and the one line over
 * it. Four plain boxes, made once (idle.css). They outlive the act for half a second: the page is still on its way back to its whole size when his Kleegr is his already.
 */
import { SYS } from '@/frame/parts';
import { glide, place } from './glide';
import './idle.css';

let box: HTMLElement | null = null, frame: HTMLElement, sheet: HTMLElement, line: HTMLElement;
const at = (e: HTMLElement, x: number, y: number, w: number, h: number) => { Object.assign(e.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` }); };
/** The page stands smaller than its window (that's how we look at it on a computer): what comes close is cut at the page's own edge, like the glass does it. On a real screen the two are the same, and nothing is cut. */
const cuts = (on: boolean) => { const v = globalThis.visualViewport, own = on && !!v && (Math.abs(v.width * v.scale - innerWidth) > 4 || Math.abs(v.height * v.scale - innerHeight) > 4), W = innerWidth, H = innerHeight; document.documentElement.style.clipPath = own ? `polygon(0 0,${W}px 0,${W}px ${H}px,0 ${H}px)` : ''; };
const lays = () => { if (!box) return; if (box.isConnected) cuts(true); const p = place(); at(frame, p.x, p.y, p.w, p.h); at(sheet, p.x, p.y + p.band, p.w, p.h - p.band); at(line, p.x, p.y, p.w, p.band); fits(); };
const fits = () => { const p = place(), n = line.textContent?.length ?? 0; line.style.fontSize = `${Math.min(p.band * (SYS.wide ? 0.6 : 0.56), (p.w * 0.94) / (Math.max(18, n) * 0.53)).toFixed(1)}px`; };
export const pane = {
  on(): void {
    if (typeof document === 'undefined') return; if (!box) { const made = (c: string) => { const e = document.createElement('div'); e.setAttribute('class', c); return e; }; box = made('id'); frame = made('id-frame'); sheet = made('id-cover'); line = made('id-line'); box.append(frame, sheet, line); addEventListener('resize', () => requestAnimationFrame(() => { lays(); glide.again(); setTimeout(() => { lays(); glide.again(); }, 400); })); }
    box.removeAttribute('data-gone'); if (!box.isConnected) document.documentElement.appendChild(box); lays();
  },
  /** The next page is put up behind white. */
  covers(on: boolean): void { sheet?.toggleAttribute('data-on', on); },
  says(w: string): void { if (!box || line.textContent === w) return; const p = document.createElement('p'); p.textContent = w; line.textContent = ''; line.appendChild(p); lays(); },
  /** He is there: no line, no sheet. The frame stays until the page is back. */
  goes(): void { box?.setAttribute('data-gone', ''); sheet?.removeAttribute('data-on'); },
  off(): void { box?.remove(); if (box) cuts(false); },
};

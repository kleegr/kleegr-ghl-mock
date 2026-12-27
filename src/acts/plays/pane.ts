/**
 * What stands around Kleegr while it plays by itself: a frame that catches his first touch, a quiet sheet behind which the next page is put up, and the one line over
 * it. Four plain boxes, made once (idle.css).
 */
import { SYS } from '@/frame/parts';
import { place } from './place';
import './idle.css';

let box: HTMLElement | null = null, frame: HTMLElement, sheet: HTMLElement, line: HTMLElement;
const at = (e: HTMLElement, x: number, y: number, w: number, h: number) => { Object.assign(e.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` }); };
const lays = () => { if (!box) return; const p = place(); at(frame, p.x, p.y, p.w, p.h); at(sheet, p.x, p.y, p.w, p.h); at(line, p.x, p.y - p.band, p.w, p.band); fits(); };
const fits = () => { const p = place(), n = line.textContent?.length ?? 0; line.style.fontSize = `${Math.min(p.band * (SYS.wide ? 0.6 : 0.56), (p.w * 0.94) / (Math.max(18, n) * 0.53)).toFixed(1)}px`; };
export const pane = {
  on(): void {
    if (typeof document === 'undefined') return; if (!box) { const made = (c: string) => { const e = document.createElement('div'); e.setAttribute('class', c); return e; }; box = made('id'); frame = made('id-frame'); sheet = made('id-cover'); line = made('id-line'); box.append(frame, sheet, line); addEventListener('resize', () => requestAnimationFrame(() => { lays(); setTimeout(lays, 400); })); }
    box.removeAttribute('data-gone'); if (!box.isConnected) document.documentElement.appendChild(box); lays();
  },
  /** The next page is put up behind it. */
  covers(on: boolean): void { sheet?.toggleAttribute('data-on', on); },
  says(w: string): void { if (!box || line.textContent === w) return; const p = document.createElement('p'); p.textContent = w; line.textContent = ''; line.appendChild(p); lays(); },
  /** He is there: nothing of it is left. */
  goes(): void { box?.setAttribute('data-gone', ''); sheet?.removeAttribute('data-on'); },
  off(): void { box?.remove(); },
};

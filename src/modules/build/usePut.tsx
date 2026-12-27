/** Takes a part out of the list at the left, or one that stands there already, and puts it where the blue line is. With a mouse at once, with a finger as soon as it goes sideways (out of the list) or by its grip. */
import { useEffect, useRef, useState } from 'react';
import { out } from '@/canvas/home';
import { place } from '../office/Pop';

export interface Held { new?: string; id?: string; row?: string; label: string }
export function usePut(onDrop: (h: Held, to: string) => void) {
  const [over, setOver] = useState<string | null>(null), [ghost, setGhost] = useState<{ label: string; x: number; y: number } | null>(null), hold = useRef<{ h: Held; el: Element; x: number; y: number; on: boolean; grip: boolean; to: string | null } | null>(null), layer = useRef<HTMLDivElement>(null), just = useRef(false), drop = useRef(onDrop); drop.current = onDrop;
  useEffect(() => {
    /** The place under the finger: before or after a part, in an empty column, or between two rows when a whole row is moved. */
    const under = (x: number, y: number, h: Held): string | null => {
      const el = document.elementFromPoint(x, y); if (!el) return null;
      if (h.row || h.new === 'row') { const r = el.closest('[data-row]') as HTMLElement | null; if (!r) return el.closest('[data-build]') ? 'gap|end' : null; const b = r.getBoundingClientRect(); return `gap|${Number(r.dataset.at) + (y > b.top + b.height / 2 ? 1 : 0)}`; }
      const bit = el.closest('[data-bit]') as HTMLElement | null; if (bit) { const b = bit.getBoundingClientRect(); return `row|${bit.dataset.of}|${bit.dataset.col}|${Number(bit.dataset.at) + (y > b.top + b.height / 2 ? 1 : 0)}`; }
      const col = el.closest('[data-column]') as HTMLElement | null; if (col) return `row|${col.dataset.of}|${col.dataset.col}|${col.dataset.n}`; const r = el.closest('[data-row]') as HTMLElement | null; if (r) return `gap|${Number(r.dataset.at) + 1}`; return el.closest('[data-build]') ? 'gap|end' : null;
    };
    const show = (e: PointerEvent, label: string) => { const l = layer.current, o = l?.getBoundingClientRect(), k = l && o ? o.width / (l.offsetWidth || 1) || 1 : 1; setGhost({ label, x: (e.clientX - (o?.left ?? 0)) / k, y: (e.clientY - (o?.top ?? 0)) / k }); };
    const move = (e: PointerEvent) => { const q = hold.current; if (!q) return; const dx = Math.abs(e.clientX - q.x), dy = Math.abs(e.clientY - q.y); if (!q.on) { const go = q.grip || e.pointerType === 'mouse' ? dx + dy > 6 : dx > 14 && dx > dy; if (!go) { if (!q.grip && e.pointerType !== 'mouse' && dy > 14) hold.current = null; return; } q.on = true; } e.preventDefault(); show(e, q.h.label); q.to = under(e.clientX, e.clientY, q.h); setOver(q.to); };
    const up = (e: PointerEvent) => { const q = hold.current; hold.current = null; if (!q?.on) return; just.current = true; setTimeout(() => { just.current = false; }, 60); setGhost(null); setOver(null); if (e.type === 'pointerup' && q.to) drop.current(q.h, q.to); };
    const still = (e: TouchEvent) => { if (hold.current?.on) e.preventDefault(); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('touchmove', still, { passive: false });
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('touchmove', still); };
  }, []);
  const take = (h: Held, grip = false) => ({
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => { if (e.button) return; if (grip) e.stopPropagation(); hold.current = { h, el: e.currentTarget, x: e.clientX, y: e.clientY, on: false, grip, to: null }; },
    onClickCapture: (e: React.MouseEvent) => { if (just.current) { e.stopPropagation(); e.preventDefault(); } },
    style: { touchAction: grip ? ('none' as const) : ('pan-y' as const), userSelect: 'none' as const, cursor: 'grab' },
  });
  const drawn = out(<div ref={layer} className="pointer-events-none fixed left-0 top-0 z-[60] h-full w-full">{ghost && <span className="absolute -translate-x-1/2 -translate-y-1/2 rotate-2 rounded-lg border border-brand bg-white px-3.5 py-2 text-sm font-semibold text-ink shadow-pop" style={{ left: ghost.x, top: ghost.y }}>{ghost.label}</span>}</div>);
  return { take, over, drawn, on: !!ghost };
}
export { place };

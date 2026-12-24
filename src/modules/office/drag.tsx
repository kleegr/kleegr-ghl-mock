/** Takes a card by hand, with a finger or a mouse, and puts it on another column. A column says where it is with data-drop. */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export function useDrag(onDrop: (id: string, column: string) => void) {
  const [over, setOver] = useState<string | null>(null), [ghost, setGhost] = useState<{ id: string; html: string; x: number; y: number; w: number } | null>(null);
  const hold = useRef<{ id: string; el: HTMLElement; x: number; y: number; dx: number; dy: number; on: boolean; timer?: number } | null>(null), just = useRef(false), drop = useRef(onDrop); drop.current = onDrop;
  useEffect(() => {
    const under = (x: number, y: number) => (document.elementFromPoint(x, y)?.closest('[data-drop]') as HTMLElement | null)?.dataset.drop ?? null;
    const begin = () => { const h = hold.current; if (!h) return; h.on = true; setGhost({ id: h.id, html: h.el.innerHTML, x: h.x - h.dx, y: h.y - h.dy, w: h.el.offsetWidth }); };
    const move = (e: PointerEvent) => { const h = hold.current; if (!h) return; const far = Math.hypot(e.clientX - h.x, e.clientY - h.y); if (!h.on) { if (e.pointerType === 'mouse' && far > 6) begin(); else if (far > 10) { clearTimeout(h.timer); hold.current = null; } return; } e.preventDefault(); setGhost((g) => (g ? { ...g, x: e.clientX - h.dx, y: e.clientY - h.dy } : g)); setOver(under(e.clientX, e.clientY)); };
    const up = (e: PointerEvent) => { const h = hold.current; hold.current = null; if (!h) return; clearTimeout(h.timer); if (!h.on) return; just.current = true; setTimeout(() => { just.current = false; }, 50); setGhost(null); setOver(null); const to = e.type === 'pointerup' ? under(e.clientX, e.clientY) : null; if (to) drop.current(h.id, to); };
    const still = (e: TouchEvent) => { if (hold.current?.on) e.preventDefault(); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('touchmove', still, { passive: false });
    begin_.current = begin;
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('touchmove', still); };
  }, []);
  const begin_ = useRef<() => void>(() => {});
  const card = (id: string) => ({
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => { if (e.button || (e.target as HTMLElement).closest('button,input,select,a')) return; const el = e.currentTarget, r = el.getBoundingClientRect(); hold.current = { id, el, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, on: false, timer: e.pointerType === 'mouse' ? undefined : window.setTimeout(() => begin_.current(), 260) }; },
    onClickCapture: (e: React.MouseEvent) => { if (just.current) { e.stopPropagation(); e.preventDefault(); } },
    style: { opacity: ghost?.id === id ? 0.35 : undefined, userSelect: 'none' as const, touchAction: 'pan-x pan-y' },
  });
  const layer = ghost && createPortal(<div className="pointer-events-none fixed z-[60] rotate-2 rounded-[10px] border border-line bg-white px-3 py-3 shadow-pop" style={{ left: ghost.x, top: ghost.y, width: ghost.w }} dangerouslySetInnerHTML={{ __html: ghost.html }} />, document.body);
  return { card, over, layer };
}

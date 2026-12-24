/** Lines that are pulled up and down by their handle, with the mouse or a finger, or with the arrow keys. All of them are equally high. */
import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { GripVertical } from 'lucide-react';
import { cx } from '@/utils';

const HIGH = 48;
export function Sorted<T extends { id: string }>({ items, name, onMove, children, tour }: { items: T[]; name: (x: T) => string; onMove: (id: string, to: number) => void; children: (x: T) => ReactNode; tour?: string }) {
  const [held, setHeld] = useState<{ id: string; from: number; y: number; k: number; by: number } | null>(null);
  const to = held ? Math.max(0, Math.min(items.length - 1, held.from + Math.round(held.by / HIGH))) : -1;
  const down = (i: number) => (e: PointerEvent<HTMLElement>) => { if (e.button > 0) return; const row = e.currentTarget.parentElement!; e.currentTarget.setPointerCapture(e.pointerId); setHeld({ id: items[i].id, from: i, y: e.clientY, k: row.offsetHeight ? row.getBoundingClientRect().height / row.offsetHeight || 1 : 1, by: 0 }); };      // the tall screen draws the page bigger: k says how much
  const move = (e: PointerEvent) => { if (held) setHeld({ ...held, by: (e.clientY - held.y) / held.k }); };
  const up = () => { if (held && to !== held.from) onMove(held.id, to); setHeld(null); };
  const keys = (i: number) => (e: KeyboardEvent) => { const by = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0; if (by && items[i + by]) { e.preventDefault(); onMove(items[i].id, i + by); } };
  return (
    <div data-tour={tour} className="rounded-lg border border-line">
      {items.map((x, i) => {
        const mine = held?.id === x.id, shift = !held ? 0 : mine ? held.by : i > held.from && i <= to ? -HIGH : i < held.from && i >= to ? HIGH : 0;
        return (
          <div key={x.id} data-id={x.id} style={{ height: HIGH, transform: shift ? `translateY(${shift}px)` : undefined }} className={cx('flex items-center gap-1 border-b border-line bg-surface pr-1 first:rounded-t-lg last:rounded-b-lg last:border-0', held && !mine && 'transition-transform duration-150', mine && 'relative z-10 rounded-lg shadow-pop ring-1 ring-brand')}>
            <button type="button" aria-label={`Move ${name(x)}`} title="Pull to move" onPointerDown={down(i)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setHeld(null)} onKeyDown={keys(i)} className="grid h-11 w-9 shrink-0 cursor-grab touch-none place-items-center text-ink-subtle hover:text-ink active:cursor-grabbing"><GripVertical size={17} /></button>
            {children(x)}
          </div>
        );
      })}
    </div>
  );
}

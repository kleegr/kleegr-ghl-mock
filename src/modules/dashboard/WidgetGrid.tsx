/**
 * The cards beside and under each other. While editing they can be dragged, and a
 * free place at the end adds one.
 */
import { useRef, useState } from 'react';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import {
  DndContext, DragOverlay, MouseSensor, TouchSensor,
  useSensor, useSensors, closestCenter,
} from '@dnd-kit/core';
import {
  SortableContext, useSortable, arrayMove, rectSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Pipeline } from '@/types';
import { cx } from '@/utils';
import {
  SPAN_CLASS, type DashWidget, type WidgetSpan,
} from './dashboardData';
import type { MetricsCtx } from './metrics';
import { WidgetCard } from './WidgetCard';

export interface WidgetGridProps {
  widgets: DashWidget[];
  ctx: MetricsCtx;
  pipelines: Pipeline[];
  editing: boolean;
  /** Not the usual cards any more. */
  touched?: boolean;
  onReorder: (next: DashWidget[]) => void;
  onChange: (id: string, patch: Partial<DashWidget>) => void;
  onRemove: (id: string) => void;
  /** Only while it's changed: one more of the same. */
  onCopy?: (w: DashWidget) => void;
}

/** A card came in or went out: the ones that stand in one row share what's left of it, so there's no hole. As it usually is: nothing changes. */
export function inRows(widgets: DashWidget[], touched: boolean): Map<string, number> {
  const wide = new Map<string, number>(); if (!touched) return wide; let row: DashWidget[] = [], used = 0;
  const close = () => { const free = 24 - used; if (row.length && free > 0 && used >= 12) { let left = free; row.forEach((w, i) => { const more = i === row.length - 1 ? left : Math.round((free * w.span) / used); left -= more; wide.set(w.id, w.span + more); }); } row = []; used = 0; };
  for (const w of widgets) { if (used + w.span > 24) close(); row.push(w); used += w.span; } close(); return wide;
}

export function WidgetGrid(props: WidgetGridProps) {
  const { widgets, ctx, pipelines, editing, onReorder } = props;
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
  );

  function handleDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id));
  }
  function handleDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const from = widgets.findIndex((w) => w.id === active.id);
    const to = widgets.findIndex((w) => w.id === over.id);
    if (from === -1 || to === -1) return;
    onReorder(arrayMove(widgets, from, to));
  }

  const activeWidget = activeId ? widgets.find((w) => w.id === activeId) ?? null : null;

  const wide = inRows(widgets, !!props.touched);
  const gridCls = 'grid grid-cols-24 items-stretch gap-x-1.5 gap-y-4 md:gap-x-4'; // 24 columns with wide gaps don't fit on a phone

  if (!editing) {
    return (
      <div className={gridCls}>
        {widgets.map((w) => (
          <div key={w.id} className={cx(SPAN_CLASS[w.span], wide.has(w.id) && 'md:![grid-column:span_var(--wide)_/_span_var(--wide)]')} style={wide.has(w.id) ? { '--wide': wide.get(w.id) } as React.CSSProperties : undefined}>
            <WidgetCard
              widget={w}
              ctx={ctx}
              pipelines={pipelines}
              editing={false}
                  onChange={(patch) => props.onChange(w.id, patch)}
              onRemove={() => props.onRemove(w.id)}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <SortableContext items={widgets.map((w) => w.id)} strategy={rectSortingStrategy}>
        <div className={gridCls}>
          {widgets.map((w) => (
            <SortableCell key={w.id} widget={w} onPull={(patch) => props.onChange(w.id, patch)}>
              {(handleProps, dragging, now) => (
                <WidgetCard
                  widget={now}
                  ctx={ctx}
                  pipelines={pipelines}
                  editing
                  dragHandleProps={handleProps}
                  dragging={dragging}
                  onChange={(patch) => props.onChange(w.id, patch)}
                  onRemove={() => props.onRemove(w.id)}
                  onCopy={() => props.onCopy?.(w)}
                />
              )}
            </SortableCell>
          ))}
        </div>
      </SortableContext>

      <DragOverlay dropAnimation={null}>
        {activeWidget && (
          <div className="rotate-1 cursor-grabbing">
            <WidgetCard
              widget={activeWidget}
              ctx={ctx}
              pipelines={pipelines}
              editing
              onChange={() => {}}
              onRemove={() => {}}
            />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

/* ──── Sortable grid cell ──── */

const SPANS: WidgetSpan[] = [6, 8, 10, 12, 16, 24];
function SortableCell({ widget, onPull, children }: {
  widget: DashWidget;
  /** The corner was pulled: how wide and how high it is now. */
  onPull: (patch: Partial<DashWidget>) => void;
  children: (handleProps: React.HTMLAttributes<HTMLButtonElement>, dragging: boolean, now: DashWidget) => React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: widget.id }), cell = useRef<HTMLDivElement | null>(null), [pull, setPull] = useState<Pick<DashWidget, 'span' | 'high'> | null>(null), now = pull ? { ...widget, ...pull } : widget;
  const start = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = cell.current, row = el?.parentElement; if (!el || !row) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId);
    const zoom = el.getBoundingClientRect().width / el.offsetWidth || 1, x = e.clientX, y = e.clientY, w = el.offsetWidth, h = el.offsetHeight, one = row.offsetWidth / 24, knob = e.currentTarget; let last: Pick<DashWidget, 'span' | 'high'> = { span: widget.span, high: widget.high };
    const move = (m: PointerEvent) => { const want = (w + (m.clientX - x) / zoom) / one; last = { span: SPANS.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a)), high: Math.max(88, Math.round((h + (m.clientY - y) / zoom) / 8) * 8) }; setPull(last); };
    const end = () => { knob.removeEventListener('pointermove', move); knob.removeEventListener('pointerup', end); knob.removeEventListener('pointercancel', end); setPull(null); onPull(last); };
    knob.addEventListener('pointermove', move); knob.addEventListener('pointerup', end); knob.addEventListener('pointercancel', end);
  };
  return (
    <div ref={(el) => { setNodeRef(el); cell.current = el; }} style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 20 : undefined }} className={cx('group/cell relative', SPAN_CLASS[now.span], isDragging && 'opacity-50')}>
      {children({ ...attributes, ...listeners }, isDragging, now)}
      <button type="button" aria-label="Pull it wider or higher" title="Pull it wider or higher" onPointerDown={start} className="absolute bottom-0.5 right-0.5 grid h-7 w-7 cursor-nwse-resize touch-none place-items-end p-1 text-ink-gray"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M11 1 1 11M11 6l-5 5" stroke="currentColor" strokeWidth="1.2" /></svg></button>
    </div>
  );
}

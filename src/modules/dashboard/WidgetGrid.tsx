/**
 * The cards beside and under each other. While editing they can be dragged, and a
 * free place at the end adds one.
 */
import { useState } from 'react';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import {
  DndContext, DragOverlay, MouseSensor, TouchSensor,
  useSensor, useSensors, closestCenter,
} from '@dnd-kit/core';
import {
  SortableContext, useSortable, arrayMove, rectSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus } from 'lucide-react';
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
  onAdd: () => void;
}

/** A card came in or went out: the ones that stand in one row share what's left of it, so there's no hole. As it usually is: nothing changes. */
export function inRows(widgets: DashWidget[], touched: boolean): Map<string, number> {
  const wide = new Map<string, number>(); if (!touched) return wide; let row: DashWidget[] = [], used = 0;
  const close = () => { const free = 24 - used; if (row.length && free > 0 && used >= 12) { let left = free; row.forEach((w, i) => { const more = i === row.length - 1 ? left : Math.round((free * w.span) / used); left -= more; wide.set(w.id, w.span + more); }); } row = []; used = 0; };
  for (const w of widgets) { if (used + w.span > 24) close(); row.push(w); used += w.span; } close(); return wide;
}

export function WidgetGrid(props: WidgetGridProps) {
  const { widgets, ctx, pipelines, editing, onReorder, onAdd } = props;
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
            <SortableCell key={w.id} id={w.id} span={w.span}>
              {(handleProps, dragging) => (
                <WidgetCard
                  widget={w}
                  ctx={ctx}
                  pipelines={pipelines}
                  editing
                  dragHandleProps={handleProps}
                  dragging={dragging}
                  onChange={(patch) => props.onChange(w.id, patch)}
                  onRemove={() => props.onRemove(w.id)}
                />
              )}
            </SortableCell>
          ))}
          <button
            onClick={onAdd}
            className="col-span-24 flex min-h-[9rem] flex-col items-center justify-center gap-2 rounded-lg md:col-span-8 border border-dashed border-line-strong bg-white text-ink-muted transition-colors hover:border-brand/50 hover:bg-brand-soft/40 hover:text-brand"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-surface-sunken">
              <Plus size={18} />
            </span>
            <span className="text-sm font-semibold">Add widget</span>
          </button>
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

function SortableCell({
  id, span, children,
}: {
  id: string;
  span: WidgetSpan;
  children: (
    handleProps: React.HTMLAttributes<HTMLButtonElement>,
    dragging: boolean,
  ) => React.ReactNode;
}) {
  const {
    attributes, listeners, setNodeRef, transform, transition, isDragging,
  } = useSortable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cx(SPAN_CLASS[span], isDragging && 'opacity-50')}
    >
      {children({ ...attributes, ...listeners }, isDragging)}
    </div>
  );
}

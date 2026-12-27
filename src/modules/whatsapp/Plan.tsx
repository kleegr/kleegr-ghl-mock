/**
 * The calendar of the Status Planner, as in the real one: a month or a week,
 * a strip for each status, and a planned one is pulled to another day.
 */
import { useMemo, useState, type ReactNode } from 'react';
import { DndContext, DragOverlay, MouseSensor, TouchSensor, pointerWithin, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import { ChevronLeft, ChevronRight, Plus, Repeat } from 'lucide-react';
import type { ID, WaStatus } from '@/types';
import { useStore } from '@/store/useStore';
import { nextOf, statusName, statusState } from '@/store/phone';
import { addDays, dayKey, startOfDay } from '@/data/hours';
import { cx } from '@/utils';
import { at12, card, DAYS, plain, when } from './bits';

type Strip = { s: WaStatus; t: number; again?: boolean };
/** Friday stops before the afternoon, and Saturday stays empty. */
const FRIDAY = 12 * 60 + 45;
const zone = () => {
  const z = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '', short = new Date().toLocaleTimeString('en-US', { timeZoneName: 'short' }).split(' ').pop();
  return `${(z.split('/').pop() || 'your').replace(/_/g, ' ')} time (${short})`;
};
/** The same hour on the other day, or why it can't go there. */
export function moved(s: Pick<WaStatus, 'at'>, day: number, now = Date.now()): { at: string } | { no: string } {
  const from = new Date(s.at), to = new Date(day); to.setHours(from.getHours(), from.getMinutes(), 0, 0);
  if (to.getDay() === 6) return { no: 'Nothing goes out on Saturday' };
  if (to.getDay() === 5 && to.getHours() * 60 + to.getMinutes() > FRIDAY) to.setHours(9, 0, 0, 0);
  if (+to <= now) return { no: startOfDay(+to) === startOfDay(now) ? 'That hour has already passed today' : 'That day has already passed' };
  return { at: to.toISOString() };
}

export function Plan({ all, onOpen, onNew, tell }: { all: WaStatus[]; onOpen: (id: ID) => void; onNew: (at: string) => void; tell: (w: string) => void }) {
  const [span, setSpan] = useState<'month' | 'week'>('month'), [at, setAt] = useState(() => startOfDay(Date.now())), [held, setHeld] = useState<Strip | null>(null), update = useStore((s) => s.updateStatus);
  const day0 = new Date(at), first = new Date(day0.getFullYear(), day0.getMonth(), 1), week = span === 'week', start = week ? addDays(at, -day0.getDay()) : addDays(+first, -first.getDay()), many = week ? 7 : Math.ceil((first.getDay() + new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()) / 7) * 7, end = addDays(start, many), today = dayKey(Date.now());
  const step = (n: number) => { if (week) return setAt(addDays(at, 7 * n)); setAt(+new Date(first.getFullYear(), first.getMonth() + n, 1)); };
  const on = useMemo(() => {
    const map = new Map<string, Strip[]>(), put = (x: Strip) => map.set(dayKey(x.t), [...(map.get(dayKey(x.t)) ?? []), x]);
    all.filter((s) => !s.draft).forEach((s) => {
      put({ s, t: +new Date(s.at) });
      let x: WaStatus = s;
      if (s.repeat && statusState(s) === 'scheduled') for (let i = 0; i < 60; i++) { const n = nextOf(x); if (!n || n > end) break; put({ s, t: n, again: true }); x = { ...x, at: new Date(n).toISOString() }; }
    });
    map.forEach((l) => l.sort((a, b) => a.t - b.t));
    return map;
  }, [all, end]);
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }));
  const drop = (id: ID, day: number) => { const s = all.find((x) => x.id === id); if (!s || dayKey(+new Date(s.at)) === dayKey(day)) return; const m = moved(s, day); if ('no' in m) return tell(m.no); update(id, { at: m.at }); tell(`Moved to ${when(m.at)}`); };
  const title = week ? `${new Date(start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} to ${new Date(addDays(start, 6)).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  return (
    <div data-tour="status.calendar" className={cx(card, 'overflow-hidden')}>
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 px-4 py-3">
        <div className="min-w-0 flex-1 basis-full sm:basis-0"><p className="text-[15px] font-semibold">{title}</p><p className="hidden truncate text-[12px] text-gray-400 sm:block">Times in {zone()} · drag a status to move it</p></div>
        <button type="button" aria-label={week ? 'Last week' : 'Last month'} onClick={() => step(-1)} className="rounded-lg p-1.5 hover:bg-gray-100"><ChevronLeft size={18} /></button><button type="button" aria-label={week ? 'Next week' : 'Next month'} onClick={() => step(1)} className="rounded-lg p-1.5 hover:bg-gray-100"><ChevronRight size={18} /></button>
        <div className="flex rounded-xl bg-gray-100 p-0.5">{(['month', 'week'] as const).map((k) => <button type="button" key={k} aria-pressed={span === k} onClick={() => setSpan(k)} className={cx('rounded-[10px] px-3 py-1.5 text-[13px] font-semibold', span === k ? 'bg-white text-[#008069] shadow-sm' : 'text-gray-500')}>{k === 'month' ? 'Month' : 'Week'}</button>)}</div>
        <button type="button" onClick={() => setAt(startOfDay(Date.now()))} className={cx(plain, 'py-1.5 text-[13px]')}>Today</button>
      </div>
      <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50 text-center text-[12px] font-semibold uppercase tracking-wide text-gray-500">{DAYS.map((d) => <span key={d} className="py-2">{d.slice(0, 3)}</span>)}</div>
      <DndContext sensors={sensors} collisionDetection={pointerWithin} onDragStart={({ active }) => setHeld((active.data.current as Strip) ?? null)} onDragCancel={() => setHeld(null)} onDragEnd={({ active, over }) => { setHeld(null); if (over) drop(String(active.id), Number(over.id)); }}>
        <div className="grid grid-cols-7">{Array.from({ length: many }, (_, i) => {
          const day = addDays(start, i), k = dayKey(day), l = on.get(k) ?? [], inside = week || new Date(day).getMonth() === first.getMonth(), later = day >= startOfDay(Date.now()) && new Date(day).getDay() !== 6, show = week ? l : l.slice(0, 3);
          return (
            <Day key={k} day={day} className={cx('group relative border-b border-r border-gray-100 p-1.5', week ? 'min-h-[420px]' : 'min-h-[104px]', !inside && 'bg-gray-50/60')}>
              <div className="mb-1 flex items-center justify-between"><span className={cx('grid h-6 w-6 place-items-center rounded-full text-[12px] font-semibold', k === today ? 'bg-[#008069] text-white' : inside ? 'text-gray-700' : 'text-gray-400')}>{new Date(day).getDate()}</span>{later && <button type="button" title="New status on this day" aria-label="New status on this day" onClick={() => { const d = new Date(day); d.setHours(k === today ? Math.min(23, new Date().getHours() + 1) : 9, 0, 0, 0); onNew(d.toISOString()); }} className="rounded-full p-0.5 text-gray-400 opacity-50 hover:bg-[#008069]/10 hover:text-[#008069] group-hover:opacity-100"><Plus size={15} /></button>}</div>
              <div className="space-y-1">{show.map((x) => <Piece key={`${x.s.id} ${x.t}`} x={x} tall={week} onOpen={onOpen} />)}{l.length > show.length && <button type="button" onClick={() => { setAt(day); setSpan('week'); }} className="px-1 text-[12px] text-gray-500 hover:text-[#008069]">+{l.length - show.length} more</button>}</div>
            </Day>
          );
        })}</div>
        <DragOverlay dropAnimation={null}>{held && <span className={cx(look(held), 'rotate-1 shadow-lg')}><Inside x={held} /></span>}</DragOverlay>
      </DndContext>
    </div>
  );
}
function Day({ day, className, children }: { day: number; className: string; children: ReactNode }) {
  const { isOver, setNodeRef } = useDroppable({ id: String(day) });
  return <div ref={setNodeRef} className={cx(className, isOver && 'bg-[#e7f6f1]')}>{children}</div>;
}
const look = ({ t, again }: Strip) => cx('flex w-full items-center gap-1 rounded-md border px-1.5 py-0.5 text-left text-[12px] font-medium', again ? 'border-dashed border-[#008069]/40 bg-white text-[#008069]' : t <= Date.now() ? 'border-[#b7efae] bg-[#d9fdd3] text-[#00664f]' : 'border-blue-100 bg-blue-50 text-blue-700');
function Inside({ x, tall }: { x: Strip; tall?: boolean }) {
  return <>{(x.again || x.s.repeat) && <Repeat size={11} className="shrink-0" />}<span className="hidden shrink-0 xl:inline">{at12(x.t).replace(':00', '')}</span><span className={tall ? 'line-clamp-3 min-w-0 basis-full' : 'truncate'}>{statusName(x.s)}</span></>;
}
function Piece({ x, tall, onOpen }: { x: Strip; tall?: boolean; onOpen: (id: ID) => void }) {
  // what is out stays where it was, and a repeating one moves by its first day
  const can = !x.again && x.t > Date.now(), { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: x.again ? `${x.s.id} ${x.t}` : x.s.id, data: x, disabled: !can });
  return <button type="button" ref={setNodeRef} {...attributes} {...(can ? listeners : {})} data-id={x.s.id} onClick={() => onOpen(x.s.id)} title={statusName(x.s)} className={cx(look(x), tall && 'flex-wrap py-1.5', can && 'cursor-grab touch-manipulation', isDragging && 'opacity-40')}><Inside x={x} tall={tall} /></button>;
}

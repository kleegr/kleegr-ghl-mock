/** The words the team uses. Six states are fixed; each has one word or several, and the first one is the usual one. */
import { useState } from 'react';
import { closestCenter, DndContext, MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AlertCircle, CalendarDays, Check, ChevronDown, Clock, Frown, GripVertical, Plus, Trash2, X, type LucideIcon } from 'lucide-react';
import type { VisitStatus } from '@/types';
import type { Label } from '@/store/fieldRules';
import { cx } from '@/utils';
import { many, VISIT_GROUPS } from '../words';

const SIGN: Record<string, [LucideIcon, string]> = { Pending: [Clock, '#b54708 #fffaeb'], Active: [CalendarDays, '#155eef #eff4ff'], Completed: [Check, '#079455 #ecfdf3'], 'No show': [Frown, '#c4320a #fff4ed'], Cancelled: [X, '#d92d20 #fef3f2'], Invalid: [AlertCircle, '#475467 #f2f4f7'] };

export function Statuses({ labels, onChange }: { labels: Label[]; onChange: (l: Label[]) => void }) {
  const [open, setOpen] = useState<string[]>(['Pending']);
  return (
    <section className="rounded-lg border border-line bg-surface px-5 pb-6 pt-5 shadow-card" data-tour="field.statuses">
      <h2 className="text-base font-semibold text-ink">Visit statuses</h2><p className="mt-1 text-13 text-ink-gray">Manage the labels your team uses for each visit state.</p>
      <div className="mt-5 space-y-3 border-t border-line pt-5">{VISIT_GROUPS.map((g) => { const mine = labels.filter((x) => g.of.includes(x.of)), on = open.includes(g.name), [Icon, colors] = SIGN[g.name], [color, background] = colors.split(' '); return (
        <div key={g.name} className="rounded-lg border border-line">
          <button type="button" aria-expanded={on} data-tour={`field.statuses.${g.of[0]}`} onClick={() => setOpen((l) => (on ? l.filter((x) => x !== g.name) : [...l, g.name]))} className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full" style={{ color, background }}><Icon size={15} /></span><span className="min-w-0 flex-1"><b className="block text-sm font-semibold text-ink">{g.name}</b><span className="block text-13 text-ink-gray">{g.about}</span></span><span className="text-13 text-ink-muted">{many(mine.length, 'label')}</span><ChevronDown size={17} className={cx('shrink-0 text-ink-gray transition-transform', on && 'rotate-180')} /></button>
          {on && <Labels mine={mine} of={g.of[g.of.length - 1]} onChange={(l) => onChange(labels.filter((x) => !g.of.includes(x.of)).concat(l))} />}
        </div>); })}</div>
      <p className="mt-4 text-13 text-ink-gray">Drag to reorder. The default label is used when a visit enters that stage.</p>
    </section>
  );
}

function Labels({ mine, of, onChange }: { mine: Label[]; of: VisitStatus; onChange: (l: Label[]) => void }) {
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 4 } }), useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } })), usual = (x: Label) => mine.find((y) => y.of === x.of)?.id === x.id, several = (x: Label) => mine.filter((y) => y.of === x.of).length > 1;
  const drop = (e: DragEndEvent) => { const a = mine.findIndex((x) => x.id === e.active.id), b = mine.findIndex((x) => x.id === e.over?.id); if (a >= 0 && b >= 0 && a !== b) onChange(arrayMove(mine, a, b)); };
  return (
    <div className="border-t border-line p-3">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={drop}><SortableContext items={mine.map((x) => x.id)} strategy={verticalListSortingStrategy}>
        {mine.map((x) => <One key={x.id} x={x} note={several(x) && usual(x) ? 'Default' : ''} onName={(name) => onChange(mine.map((y) => (y.id === x.id ? { ...y, name } : y)))} onGone={several(x) ? () => onChange(mine.filter((y) => y.id !== x.id)) : undefined} />)}
      </SortableContext></DndContext>
      <button type="button" data-tour="field.statuses.new" onClick={() => onChange([...mine, { id: `st_${of}_${Date.now()}`, of, name: 'New status' }])} className="inline-flex h-9 items-center gap-2 rounded-md border border-line-strong bg-surface px-3 text-sm font-semibold text-ink-strong shadow-xs hover:bg-surface-sunken"><Plus size={16} />New status</button>
    </div>
  );
}
function One({ x, note, onName, onGone }: { x: Label; note: string; onName: (name: string) => void; onGone?: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: x.id });
  return (
    <div ref={setNodeRef} data-id={x.id} style={{ transform: CSS.Translate.toString(transform), transition }} className={cx('mb-2 flex h-10 items-center gap-2 rounded-md border border-line bg-surface pl-2 pr-1 focus-within:border-brand', isDragging && 'z-10 shadow-pop')}>
      <span {...attributes} {...listeners} aria-label={`Move ${x.name}`} className="grid h-8 w-6 shrink-0 cursor-grab touch-none place-items-center text-ink-subtle"><GripVertical size={15} /></span>
      <input aria-label={`Label: ${x.name || 'empty'}`} data-tour="field.statuses.name" value={x.name} onChange={(e) => onName(e.target.value)} className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none" />
      {note && <span className="rounded-full bg-[#f2f4f7] px-2 text-xs font-medium leading-[22px] text-ink-muted">{note}</span>}
      {onGone && <button type="button" aria-label={`Delete ${x.name}`} onClick={onGone} className="grid h-8 w-8 shrink-0 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-bad"><Trash2 size={15} /></button>}
    </div>
  );
}

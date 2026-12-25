import { useDraggable, useDroppable } from '@dnd-kit/core';
import type { ID, User, Visit } from '@/types';
import { addDays, dayKey, startOfDay } from '@/data/hours';
import { cx } from '@/utils';
import type { FieldData } from '../useField';
import { movable, over } from '../visit';
import { between, clock, nameOf } from '../words';
import type { LaneData, Target, What } from './drag';
import { laneId, shown, type Filters } from './lanes';

/** The days of the weeks this month stands in, from Sunday to Saturday. */
export function monthDays(day: number): number[] {
  const x = new Date(day), first = +new Date(x.getFullYear(), x.getMonth(), 1), from = addDays(first, -new Date(first).getDay()), last = +new Date(x.getFullYear(), x.getMonth() + 1, 0), n = Math.ceil((Math.round((startOfDay(last) - from) / 864e5) + 1) / 7) * 7; return Array.from({ length: n }, (_, i) => addDays(from, i));
}
/** Everybody's visits of a day that the filters let through, once each. */
export const allOn = (d: FieldData, day: number, crew: User[], f: Filters): Visit[] => [...new Map([...crew.flatMap((u) => shown(d, day, u.id, f)), ...shown(d, day, null, f)].map((v) => [v.id, v])).values()].sort((a, b) => +new Date(a.start) - +new Date(b.start));

/** The month: every day with its visits, in their worker's color. One is pulled to another day and keeps its hour. */
export function MonthBoard({ d, day, now, crew, filters, picked, target, onPick, onDay }: { d: FieldData; day: number; now: number; crew: User[]; filters: Filters; picked?: ID; target: Target | null; onPick: (id: ID) => void; onDay: (day: number) => void }) {
  const days = monthDays(day), month = new Date(day).getMonth(), today = dayKey(now);
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-auto" data-tour="field.monthBoard">
      <div className="sticky top-0 z-10 grid shrink-0 grid-cols-7 border-b border-[#d5deee] bg-[#f0f4fc] text-13 font-medium text-ink-gray">{days.slice(0, 7).map((t) => <span key={t} className="py-2 text-center">{new Date(t).toLocaleDateString('en-US', { weekday: 'short' })}</span>)}</div>
      <div className="grid flex-1 grid-cols-7" style={{ gridAutoRows: 'minmax(104px, 1fr)' }}>
        {days.map((t) => <Square key={t} d={d} day={t} out={new Date(t).getMonth() !== month} today={dayKey(t) === today} list={allOn(d, t, crew, filters)} picked={picked} mark={target?.lane === `m${laneId(t, null)}` ? target : null} onPick={onPick} onDay={onDay} />)}
      </div>
    </div>
  );
}
const FIT = 3;
function Square({ d, day, out, today, list, picked, mark, onPick, onDay }: { d: FieldData; day: number; out: boolean; today: boolean; list: Visit[]; picked?: ID; mark: Target | null; onPick: (id: ID) => void; onDay: (day: number) => void }) {
  const open = !!d.account.hours[new Date(day).getDay()], lane: LaneData = { day, userId: null, from: 0, to: 1440, flow: 'day' }, id = `m${laneId(day, null)}`, { setNodeRef } = useDroppable({ id, data: lane, disabled: !open || day < startOfDay(Date.now()) });
  return (
    <div ref={setNodeRef} data-lane={id} data-flow="day" className={cx('min-w-0 border-b border-r border-line p-1', mark ? 'bg-brand-soft' : !open ? 'bg-surface-sunken' : '', out && 'opacity-50')}>
      <button type="button" data-tour="field.month.day" data-day={dayKey(day)} title="Open this day" onClick={() => onDay(day)} className="mb-1 flex w-full items-center justify-between rounded px-1 text-left text-13 hover:bg-surface-sunken"><span className={cx('grid h-6 min-w-[24px] place-items-center rounded-full font-medium', today ? 'bg-brand px-1 text-white' : 'text-ink')}>{new Date(day).getDate()}</span>{list.length > 0 && <span className="text-xs text-ink-gray">{list.length}</span>}</button>
      {list.slice(0, list.length > FIT + 1 ? FIT : FIT + 1).map((v) => <Chip key={v.id} v={v} d={d} on={picked === v.id} onPress={() => onPick(v.id)} />)}
      {list.length > FIT + 1 && <button type="button" onClick={() => onDay(day)} className="h-5 px-1 text-xs font-medium text-ink-gray hover:underline">+{list.length - FIT} more</button>}
    </div>
  );
}
function Chip({ v, d, on, onPress }: { v: Visit; d: FieldData; on: boolean; onPress: () => void }) {
  const color = d.user(v.userIds[0])?.avatarColor ?? '#667085', what: What = { kind: 'visit', id: v.id, minutes: between(v.start, v.end) }, { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id: v.id, data: what, disabled: !movable(v) }), who = nameOf(d.customer(v.jobId));
  return <div ref={setNodeRef} {...attributes} {...listeners} role="button" tabIndex={0} data-id={v.id} data-block={v.id} data-tour="field.visit" title={`${who}\n${v.title}`} aria-label={`${who}, ${v.title}, ${v.anytime ? 'any time' : clock(v.start)}`} onClick={(e) => { e.stopPropagation(); onPress(); }} onKeyDown={(e) => { if (e.key === 'Enter') onPress(); }} className={cx('mb-0.5 flex h-5 touch-manipulation select-none items-center gap-1.5 overflow-hidden rounded px-1 text-xs text-ink outline-none hover:bg-surface-sunken', over(v) && 'opacity-60', on && 'ring-2 ring-[#2970ff]', isDragging && 'opacity-30')} style={{ background: `${color}1f`, WebkitTouchCallout: 'none' }}><i className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} /><span className="shrink-0 text-ink-muted">{v.anytime ? 'Any' : clock(v.start).replace(':00', '').replace(/ ([AP])M/, '$1').toLowerCase()}</span><span className="truncate font-medium">{d.customer(v.jobId)?.lastName || who}</span></div>;
}

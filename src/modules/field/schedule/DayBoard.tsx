import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { CalendarClock, MoreVertical, Truck } from 'lucide-react';
import type { ID, User } from '@/types';
import { dayKey, minuteOf } from '@/data/hours';
import { dayRoute } from '@/store/fieldMath';
import { cx } from '@/utils';
import { Face } from '../bits';
import type { FieldData } from '../useField';
import { clock, first, hours, many, nameOf, span } from '../words';
import { Block, CLOSED, Shadow, STRIPES } from './Block';
import type { LaneData, Target, What } from './drag';
import { between, hourName, hoursShown, laneId, shown, shutParts, stack, type Filters } from './lanes';
import { hourLong, PLAIN_GRID, type Grid } from './look';
import { useSlide } from './useSlide';

interface Props { d: FieldData; day: number; now: number; crew: User[]; filters: Filters; roads: boolean; picked?: ID; what: What | null; target: Target | null; onPick: (id: ID) => void; staffMenu: (u: User, button: (toggle: () => void) => React.ReactNode) => React.ReactNode; grid?: Grid; /** On the empty screen: how wide the names are, how long an hour, how high a row, and only from when to when. */ size?: { side: number; hour: number; row: number; from: number; to: number } }

/** The day: the staff down the side, the hours across. */
export function DayBoard(p: Props) {
  const { d, day, crew } = p, box = useRef<HTMLDivElement>(null), [wide, setWide] = useState(840), side = p.size?.side ?? 164;
  useLayoutEffect(() => { const el = box.current; if (!el) return; const look = () => setWide(el.clientWidth); look(); const w = new ResizeObserver(look); w.observe(el); return () => w.disconnect(); }, []);
  const [from, to] = p.size ? [p.size.from, p.size.to] : hoursShown(d, [day]), count = (to - from) / 60, hour = p.size?.hour ?? Math.max(hourLong(p.grid ?? PLAIN_GRID), Math.floor((wide - side) / count)), nobody = shown(d, day, null, p.filters), rows: (User | null)[] = [...crew, ...(nobody.length && !p.size ? [null] : [])];
  useSlide(box, `day${dayKey(day)}`, d.visits);
  useLayoutEffect(() => { // opens where the day is
    const el = box.current; if (!el) return; const starts = Math.min(1440, ...d.visits.filter((v) => dayKey(v.start) === dayKey(day)).map((v) => minuteOf(+new Date(v.start)))) - 30, m = dayKey(p.now) === dayKey(day) ? Math.max(starts, minuteOf(p.now) - 90) : starts; el.scrollLeft = m < 1400 ? Math.max(0, ((m - from) / 60) * hour) : 0;
  }, [day, wide > 0]); // eslint-disable-line react-hooks/exhaustive-deps
  const isToday = dayKey(p.now) === dayKey(day), at = minuteOf(p.now);

  return (
    <div ref={box} className="relative min-h-0 flex-1 overflow-auto" data-tour="field.dayBoard">
      <div className="flex min-h-full flex-col" style={{ width: side + hour * count }}>
        <div className="sticky top-0 z-30 flex h-[37px] shrink-0 border-b border-[#d5deee] bg-[#f0f4fc] text-sm">
          <div className="sticky left-0 z-10 flex shrink-0 items-center border-r border-[#d5deee] bg-[#f0f4fc] px-3 font-medium text-ink-strong" style={{ width: side }}>Staff</div>
          <div className="relative flex-1">{Array.from({ length: count }, (_, i) => i > 0 && <span key={i} className="absolute top-2 -translate-x-1/2 whitespace-nowrap font-medium text-ink-gray" style={{ left: i * hour }}>{hourName(from + i * 60)}</span>)}</div>
        </div>
        {rows.map((u) => <Row key={u?.id ?? 'nobody'} {...p} u={u} from={from} to={to} hour={hour} side={side} />)}
        {isToday && at > from && at < to && <div className="pointer-events-none absolute bottom-0 top-[37px] z-20 w-0 border-l-2 border-[#d92d20]" style={{ left: side + ((at - from) / 60) * hour }} data-tour="field.now"><i className="absolute -left-[5px] -top-1 h-2 w-2 rounded-full bg-[#d92d20]" /></div>}
      </div>
    </div>
  );
}

function Row({ d, day, u, from, to, hour, side, filters, roads, picked, target, what, onPick, staffMenu, grid = PLAIN_GRID, size }: Props & { u: User | null; from: number; to: number; hour: number; side: number }) {
  const id = laneId(day, u?.id ?? null), lane: LaneData = { day, userId: u?.id ?? null, from, to, flow: 'x' }, open = !!d.account.hours[new Date(day).getDay()], off = !!u?.daysOff?.includes(dayKey(day)), { setNodeRef } = useDroppable({ id, data: lane, disabled: !open || off });
  const list = shown(d, day, u?.id ?? null, filters), timed = stack(list.filter((v) => !v.anytime)), any = list.filter((v) => v.anytime), x = (m: number) => ((m - from) / 60) * hour, mark = target?.lane === id ? target : null;
  const other = u ? d.appointments.filter((a) => a.userId === u.id && a.status !== 'cancelled' && !d.visits.some((v) => v.start === a.startTime && v.userIds.includes(u.id)) /* the same thing, once */ && dayKey(a.startTime) === dayKey(day)) : [], route = u && roads ? dayRoute(d, u, day).stops : [], deep = Math.max(1, ...timed.map((t) => t.of)), step = size?.row ?? 48, low = 8 + deep * step;
  return (
    <div className="flex flex-1 border-b border-line last:border-b-0" style={{ minHeight: size ? low + (any.length ? 34 : 0) : Math.max(104, low + (any.length ? 34 : 0) + 8) }}>
      <div className="sticky left-0 z-10 shrink-0 border-r border-[#d5deee] bg-surface p-2.5" style={{ width: side }} data-id={u?.id}>
        {u && size ? <span className="flex h-full flex-col items-center justify-center gap-1"><Face user={u} size={34} /><span className="max-w-full truncate text-ink">{first(u)}</span></span> : u ? staffMenu(u, (toggle) => (
          <button type="button" onClick={toggle} data-tour="field.staffMenu" aria-label={`${u.name}, more`} className="flex w-full items-start gap-2 rounded-md p-1 text-left hover:bg-surface-sunken">
            <Face user={u} /><span className="min-w-0 flex-1"><span className="block truncate text-sm leading-6 text-ink">{u.name}</span><span className="block text-xs text-ink-gray">{off ? 'Off that day' : many(list.length, 'visit')}</span></span><MoreVertical size={14} className="mt-1 shrink-0 text-ink-gray" />
          </button>)) : <span className="block p-1 text-sm text-warn">Unassigned<span className="block text-xs text-ink-gray">{many(list.length, 'visit')}</span></span>}
      </div>
      <div ref={setNodeRef} data-lane={id} data-flow="x" className={cx('relative flex-1', mark && 'bg-brand-soft/60')}>
        {Array.from({ length: (to - from) / 60 }, (_, i) => i > 0 && <i key={i} className="absolute inset-y-0 border-l border-line" style={{ left: i * hour }} />)}
        {!size && between(from, to, grid.minutes).map((m) => <i key={`h${m}`} className="absolute inset-y-0 border-l border-[#f2f4f7]" style={{ left: x(m) }} />)}
        {grid.gray && shutParts(d, day, from, to, u?.id).map(([a, b]) => <i key={a} className="absolute inset-y-0" style={{ left: x(a), width: x(b) - x(a), background: CLOSED }} />)}
        {off && <span className="absolute left-3 top-3 rounded bg-surface px-2 py-1 text-sm font-medium text-ink-gray shadow-xs">{first(u!)} is off</span>}
        {other.map((a) => <div key={a.id} data-id={a.id} data-other className="absolute flex h-11 flex-col overflow-hidden rounded border border-line-strong px-2 py-1 text-xs leading-4 text-ink-muted" style={{ left: x(minuteOf(+new Date(a.startTime))) + 1, width: x(minuteOf(+new Date(a.endTime))) - x(minuteOf(+new Date(a.startTime))) - 2, top: 6, background: STRIPES }}><span className="flex items-center gap-1 font-semibold text-ink"><span className="min-w-0 flex-1 truncate">{size ? 'Busy' : a.title}</span><CalendarClock size={12} /></span><span className="truncate" title={a.notes}>{size ? clock(a.startTime) : hours(a.startTime, a.endTime)}{a.blocked && a.notes ? `, ${a.notes}` : ''}</span></div>)}
        {route.filter((s) => s.driveBefore > 0 && !s.visit.anytime).map((s) => { const w = (s.driveBefore / 60) * hour, m = minuteOf(s.start); return <span key={s.visit.id} title={`${span(s.driveBefore)} drive, leave at ${clock(s.leave)}`} className="absolute flex h-11 items-center justify-end" style={{ left: x(m) - w, width: w, top: 6 }}><i className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[#d5d9e0]" />{w > 26 && <span className="relative mx-auto grid h-5 place-items-center rounded-full bg-surface px-1 text-10 text-ink-gray">{w > 40 ? span(s.driveBefore) : <Truck size={11} />}</span>}</span>; })}
        {timed.map(({ x: v, lane: n }) => { const m = minuteOf(+new Date(v.start)), w = ((+new Date(v.end) - +new Date(v.start)) / 36e5) * hour, c = d.customer(v.jobId), name = c?.lastName || nameOf(c), bare = !!size && w < name.length * 9.4 + 16, top = 6 + n * step; return <Fragment key={v.id}><Block v={v} d={d} color={d.user(v.userIds[0])?.avatarColor ?? '#667085'} on={picked === v.id} short={!!size} bare={bare} onPress={() => onPick(v.id)} style={{ left: x(m) + 1, width: Math.max(28, w - 2), top, height: step - 4 }} />{bare && <span data-beside className="pointer-events-none absolute whitespace-nowrap text-[15px] leading-5 text-ink-muted" style={{ left: x(m) + Math.max(28, w - 2) + 7, top: top + 8 }}><b className="block text-[17px] font-semibold text-ink">{name}</b>{clock(v.start)}</span>}</Fragment>; })}
        {any.length > 0 && <div className="absolute left-2 flex gap-2" style={{ top: low }}>{any.map((v) => <button key={v.id} type="button" data-id={v.id} onClick={(e) => { e.stopPropagation(); onPick(v.id); }} className="h-7 rounded border border-dashed px-2 text-xs font-medium text-ink" style={{ borderColor: u?.avatarColor }}>Any time: {nameOf(d.customer(v.jobId))}</button>)}</div>}
        {mark && what && <Shadow words={hours(mark.start, mark.start + what.minutes * 60_000)} style={{ left: x(minuteOf(mark.start)), width: Math.max(70, (what.minutes / 60) * hour), top: size ? 6 : 54, height: step - 4 }} />}
      </div>
    </div>
  );
}

import { useLayoutEffect, useRef, useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { ID, User } from '@/types';
import { dayKey, minuteOf } from '@/data/hours';
import { cx } from '@/utils';
import type { FieldData } from '../useField';
import { clock, first, gmt, hours, nameOf, shortDay } from '../words';
import { Block, CLOSED, Shadow, STRIPES } from './Block';
import type { LaneData, Target, What } from './drag';
import { between, hourName, hoursShown, laneId, shown, shutParts, stack, type Filters } from './lanes';
import { hourHigh, PLAIN_GRID, type Grid } from './look';
import { useSlide } from './useSlide';

const BESIDE = 74, SHUT = 54;
interface Props { d: FieldData; days: number[]; now: number; crew: User[]; filters: Filters; picked?: ID; what: What | null; target: Target | null; onPick: (id: ID) => void; onDay: (day: number) => void; grid?: Grid; /** On the empty screen: how high an hour is, how wide the hours beside it, and only from when to when. */ size?: { hour: number; side: number; from: number; to: number } }

/** The week: the days across, and in each day a column for every worker. */
export function WeekBoard(p: Props) {
  const { d, days, crew } = p, HOUR = p.size?.hour ?? hourHigh(p.grid ?? PLAIN_GRID), SIDE = p.size?.side ?? BESIDE, box = useRef<HTMLDivElement>(null), [wide, setWide] = useState(1000), isOpen = (x: number) => !!d.account.hours[new Date(x).getDay()] || d.visits.some((v) => dayKey(v.start) === dayKey(x));
  useLayoutEffect(() => { const el = box.current; if (!el) return; const look = () => setWide(el.clientWidth); look(); const w = new ResizeObserver(look); w.observe(el); return () => w.disconnect(); }, []);
  const lost = !p.size && days.some((x) => shown(d, x, null, p.filters).length), cols: (User | null)[] = [...crew, ...(lost ? [null] : [])], open = days.filter(isOpen).length, col = Math.max(104, Math.floor((wide - SIDE - SHUT * (days.length - open)) / Math.max(1, open * cols.length)));
  const [from, to] = p.size ? [p.size.from, p.size.to] : hoursShown(d, days), y = (m: number) => ((m - from) / 60) * HOUR, width = (x: number) => (isOpen(x) ? col * Math.max(1, cols.length) : SHUT), today = dayKey(p.now), at = minuteOf(p.now);
  useSlide(box, `week${dayKey(days[0])}`, d.visits);
  useLayoutEffect(() => { const el = box.current, i = days.findIndex((x) => dayKey(x) === today); if (el) el.scrollLeft = i > 0 ? days.slice(0, i).reduce((t, x) => t + width(x), 0) : 0; }, [days[0], crew.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const any = days.some((x) => cols.some((u) => shown(d, x, u?.id ?? null, p.filters).some((v) => v.anytime)));

  return (
    <div ref={box} className="relative min-h-0 flex-1 overflow-auto" data-tour="field.weekBoard">
      <div style={{ width: SIDE + days.reduce((t, x) => t + width(x), 0) }}>
        <div className="sticky top-0 z-30 flex bg-[#f0f4fc] text-13">
          <div className="sticky left-0 z-10 grid shrink-0 place-items-center border-b border-r border-[#d5deee] bg-[#f0f4fc] text-xs text-ink-gray" style={{ width: SIDE }}>{gmt()}</div>
          {days.map((x) => (
            <div key={x} className="shrink-0 border-b border-r border-[#d5deee]" style={{ width: width(x) }}>
              <button type="button" onClick={() => p.onDay(x)} title="Open this day" className={cx('block h-7 w-full truncate border-b border-[#d5deee] px-1 font-medium hover:underline', dayKey(x) === today ? 'text-brand' : 'text-ink-gray')}>{isOpen(x) ? shortDay(x) : shortDay(x).split(',')[0]}</button>
              <div className="flex h-7">{isOpen(x) ? cols.map((u) => <span key={u?.id ?? 'nobody'} className="truncate border-r border-line px-1 text-center font-semibold leading-7 text-ink last:border-r-0" style={{ width: col }}>{u ? (col > 130 ? u.name : first(u)) : 'Unassigned'}</span>) : <span className="w-full text-center text-xs leading-7 text-ink-gray">Closed</span>}</div>
            </div>
          ))}
        </div>
        {any && <div className="flex border-b border-line"><div className="sticky left-0 z-10 shrink-0 border-r border-line bg-surface px-2 py-1.5 text-xs text-ink-gray" style={{ width: SIDE }}>Any time</div>
          {days.map((x) => <div key={x} className="flex shrink-0" style={{ width: width(x) }}>{isOpen(x) && cols.map((u) => <div key={u?.id ?? 'nobody'} className="space-y-1 border-r border-line p-1" style={{ width: col }}>{shown(d, x, u?.id ?? null, p.filters).filter((v) => v.anytime).map((v) => <button key={v.id} type="button" data-id={v.id} onClick={(e) => { e.stopPropagation(); p.onPick(v.id); }} className="block w-full truncate rounded border border-dashed px-1.5 py-0.5 text-left text-xs font-medium text-ink" style={{ borderColor: u?.avatarColor }}>{nameOf(d.customer(v.jobId))}</button>)}</div>)}</div>)}</div>}
        <div className="relative flex" style={{ height: y(to) }}>
          <div className="sticky left-0 z-20 shrink-0 border-r border-line bg-surface" style={{ width: SIDE }}>{Array.from({ length: (to - from) / 60 }, (_, i) => i > 0 && <span key={i} className="absolute right-2 -translate-y-1/2 text-xs text-ink-gray" style={{ top: i * HOUR }}>{hourName(from + i * 60)}</span>)}</div>
          {days.map((x) => (isOpen(x) ? cols.map((u) => <Lane key={`${x}${u?.id}`} {...p} day={x} u={u} from={from} to={to} col={col} />) : <div key={x} className="shrink-0 border-r border-line bg-surface-sunken" style={{ width: SHUT, backgroundImage: CLOSED }} />))}
          {days.some((x) => dayKey(x) === today) && at > from && at < to && <div className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-[#d92d20]" style={{ top: y(at) }}><i className="absolute -top-[5px] h-2 w-2 rounded-full bg-[#d92d20]" style={{ left: SIDE - 4 }} /></div>}
        </div>
      </div>
    </div>
  );
}

function Lane({ d, day, u, from, to, col, filters, picked, what, target, onPick, size, grid = PLAIN_GRID }: Props & { day: number; u: User | null; from: number; to: number; col: number }) {
  const HOUR = size?.hour ?? hourHigh(grid), id = laneId(day, u?.id ?? null), lane: LaneData = { day, userId: u?.id ?? null, from, to, flow: 'y' }, off = !!u?.daysOff?.includes(dayKey(day)), { setNodeRef } = useDroppable({ id, data: lane, disabled: off || !d.account.hours[new Date(day).getDay()] });
  const y = (m: number) => ((m - from) / 60) * HOUR, mark = target?.lane === id ? target : null, other = u ? d.appointments.filter((a) => a.userId === u.id && a.status !== 'cancelled' && !d.visits.some((v) => v.start === a.startTime && v.userIds.includes(u.id)) /* the same thing, once */ && dayKey(a.startTime) === dayKey(day)) : [];
  return (
    <div ref={setNodeRef} data-lane={id} data-flow="y" className={cx('relative shrink-0 border-r border-line', mark && 'bg-brand-soft/60')} style={{ width: col }}>
      {Array.from({ length: (to - from) / 60 }, (_, i) => i > 0 && <i key={i} className="absolute inset-x-0 border-t border-line" style={{ top: i * HOUR }} />)}
      {!size && between(from, to, grid.minutes).map((m) => <i key={`h${m}`} className="absolute inset-x-0 border-t border-[#f2f4f7]" style={{ top: y(m) }} />)}
      {grid.gray && shutParts(d, day, from, to, u?.id).map(([a, b]) => <i key={a} className="absolute inset-x-0" style={{ top: y(a), height: y(b) - y(a), background: CLOSED }} />)}
      {off && <span className="absolute inset-x-1 top-2 rounded bg-surface py-1 text-center text-xs font-medium text-ink-gray shadow-xs">Off</span>}
      {other.map((a) => <div key={a.id} data-id={a.id} className="absolute inset-x-0.5 overflow-hidden rounded border border-line-strong px-1.5 py-1 text-xs leading-4 text-ink-muted" style={{ top: y(minuteOf(+new Date(a.startTime))), height: Math.max(20, y(minuteOf(+new Date(a.endTime))) - y(minuteOf(+new Date(a.startTime))) - 2), background: STRIPES }}><b className="block truncate font-semibold text-ink">{a.title}</b>{clock(a.startTime)}{a.blocked && a.notes && <span className="block">{a.notes}</span>}</div>)}
      {stack(shown(d, day, u?.id ?? null, filters).filter((v) => !v.anytime)).map(({ x: v, lane: n, of }) => <Block key={v.id} tall v={v} d={d} color={d.user(v.userIds[0])?.avatarColor ?? '#667085'} on={picked === v.id} onPress={() => onPick(v.id)} style={{ top: y(minuteOf(+new Date(v.start))) + 1, height: Math.max(size ? 40 : 36, ((+new Date(v.end) - +new Date(v.start)) / 36e5) * HOUR - 2), left: `calc(${(n / of) * 100}% + 2px)`, width: `calc(${100 / of}% - 4px)` }} />)}
      {mark && what && <Shadow words={hours(mark.start, mark.start + what.minutes * 60_000)} style={{ top: y(minuteOf(mark.start)), height: Math.max(24, (what.minutes / 60) * HOUR), left: 2, right: 2 }} />}
    </div>
  );
}

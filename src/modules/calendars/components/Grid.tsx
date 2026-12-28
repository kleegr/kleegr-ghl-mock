/**
 * Day and week: 73 for an hour, a dotted line at the half. In the week a column
 * is a day, in the day view it's a person. An appointment can be pulled to
 * another time and stretched at both ends, by mouse and by finger (hold for a
 * moment). A press on an empty place starts a new one, a pull says how long.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ID, User } from '@/types';
import { useStore } from '@/store/useStore';
import { isThere, rests } from '@/store/calendars';
import { useShell } from '@/components/shell/useShell';
import { useLit } from '@/people/lit';
import { cx } from '@/utils';
import { useGrab } from '../grab';
import { titled, type Block, HOUR, MIN, PER_MIN, at, clockWords, hourWords, lanes, minuteOf, midnight, rangeWords, shortRange, sameDay } from '../time';

interface Pull { how: 'move' | 'top' | 'bottom' | 'new'; a?: Block; col: number; /** A new one starts at this minute. */ minute: number; w: number; dx: number; dy: number }
/** What was pulled: where it stood, for the way back. */
export interface Pulled { id: ID; visit?: boolean; was: { startTime: string; endTime: string; userId?: ID } }
export interface Column { id: string; day: Date; user?: User; head: string }

export function Grid({ columns, list, onOpen, onNew, onPulled, wide }: { columns: Column[]; list: Block[]; onOpen: (id: ID) => void; onNew: (day: Date, minute: number, userId?: ID, minutes?: number) => void; onPulled?: (x: Pulled) => void; wide?: boolean }) {
  const calendars = useStore((s) => s.calendars), contacts = useStore((s) => s.contacts);
  const box = useRef<HTMLDivElement>(null);
  /* On a tall screen the hours get higher instead of showing the empty night: from 7 AM to 9 PM fills it. */
  const [fits, setHour] = useState(HOUR), offered = useLit((x) => x.hours), here = offered.filter((t) => columns.some((c) => sameDay(c.day, t))), mins = here.map(minuteOf);
  // two hours he's offered far apart, ten and four: the day gets as tight as it has to, so both are there
  const hour = mins.length > 1 && box.current ? Math.max(36, Math.min(fits, (box.current.clientHeight - 76 - 190) / ((Math.max(...mins) - Math.min(...mins) + 75) / 60))) : fits, perMin = hour / 60;
  useLayoutEffect(() => { const b = box.current; if (!b) return; const fit = () => setHour(Math.min(240, Math.max(HOUR, Math.floor((b.clientHeight - 76) / 14)))); fit(); const o = new ResizeObserver(fit); o.observe(b); return () => o.disconnect(); }, []);
  const [now, setNow] = useState(() => Date.now()), slim = useShell((x) => x.slim) && columns.length > 3;
  const [pull, setPull] = useState<Pull | null>(null);
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 30_000); return () => window.clearInterval(t); }, []);
  useEffect(() => { const first = list.length ? Math.min(...list.map((a) => minuteOf(a.startTime))) : 480; box.current?.scrollTo({ top: Math.max(0, (hour > HOUR ? 420 : Math.min(first, Math.max(480, minuteOf(Date.now()) - 180))) * perMin - (hour > HOUR ? 10 : 24)) }); }, [hour, columns[0]?.day.getTime()]); // eslint-disable-line react-hooks/exhaustive-deps

  // somebody is on the phone: the hours he's offered, then the one he took
  const lit = useLit(), first = (mins.length ? here[mins.indexOf(Math.min(...mins))] : undefined) ?? list.find((a) => a.id === lit.visit)?.startTime, seen = first ? +new Date(first) : 0;
  useEffect(() => { const b = box.current, i = columns.findIndex((c) => sameDay(c.day, seen)); if (b && seen && i >= 0) b.scrollTo({ top: Math.max(0, minuteOf(seen) * perMin - (lit.hours.length > 1 && hour < fits ? 20 : Math.min(130, Math.max(12, (b.clientHeight - 90) * 0.3)) /* little room beside a call on a laptop: still in sight */)), left: Math.max(0, 74 + ((b.scrollWidth - 74) / columns.length) * (i + 0.5) - b.clientWidth / 2), behavior: 'smooth' }); }, [seen, columns[0]?.id, hour]); // eslint-disable-line react-hooks/exhaustive-deps
  const today = columns.some((c) => sameDay(c.day, now));
  const snap = (dy: number) => Math.round(dy / perMin / 15) * 15, long = (a: Block) => Math.round((+new Date(a.endTime) - +new Date(a.startTime)) / MIN);
  /** From when to when it would stand, in minutes of the day, and in which column. */
  const lands = (p: Pull): { col: number; from: number; to: number } => {
    const by = snap(p.dy); if (p.how === 'new') { const to = p.minute + 30 + by, l = to > p.minute ? [p.minute, Math.min(1440, Math.max(p.minute + 15, to))] : [Math.max(0, to - 30), p.minute + 30]; return { col: p.col, from: l[0], to: l[1] }; }
    const m = minuteOf(p.a!.startTime), n = long(p.a!); if (p.how === 'top') return { col: p.col, from: Math.max(0, Math.min(m + n - 15, m + by)), to: m + n }; if (p.how === 'bottom') return { col: p.col, from: m, to: Math.min(1440, Math.max(m + 15, m + n + by)) };
    const from = Math.max(0, Math.min(1440 - n, m + by)); return { col: Math.max(0, Math.min(columns.length - 1, p.col + Math.round(p.dx / p.w))), from, to: from + n };
  };
  const { grab, clicked } = useGrab<Omit<Pull, 'dx' | 'dy'>>({
    move: (p, dx, dy) => setPull({ ...p, dx, dy }), off: () => setPull(null),
    end: (p, dx, dy, moved) => {
      setPull(null); if (!moved) return; const x = lands({ ...p, dx, dy }), c = columns[x.col], from = at(c.day, x.from), to = at(c.day, x.to), s = useStore.getState(), a = p.a; if (p.how === 'new') return onNew(c.day, x.from, c.user?.id, x.to - x.from); if (!a) return;
      const other = c.user && !a.withIds?.length && c.user.id !== a.userId ? c.user.id : undefined, same = +from === +new Date(a.startTime) && +to === +new Date(a.endTime); if (same && !other) return;
      if (rests(+from, +to)) return s.pushToast({ title: 'Closed from Friday 1 PM until Sunday', description: 'It stays where it was.', variant: 'info' });
      const was = { startTime: a.startTime, endTime: a.endTime, userId: a.userId };
      if (a.visit) { if (p.how === 'move') s.moveVisit(a.id, { start: +from, userId: other }); else s.updateVisit(a.id, { start: from.toISOString(), end: to.toISOString() }); }
      else s.updateAppointment(a.id, { startTime: from.toISOString(), endTime: to.toISOString(), ...(other ? { userId: other } : {}) });
      s.pushToast({ title: p.how === 'move' ? `Moved to ${from.toLocaleDateString('en-US', { weekday: 'long' })}, ${clockWords(from)}` : `Now ${rangeWords({ startTime: from.toISOString(), endTime: to.toISOString() })}`, variant: 'success' }); onPulled?.({ id: a.id, visit: a.visit, was });
    },
  });
  const width = (el: Element) => el.closest('[data-col]')?.clientWidth || 1, ghost = pull && (pull.how === 'new' || pull.dx || pull.dy) ? lands(pull) : null;

  return (
    <div ref={box} data-tour="calendars.weekView" className="h-full overflow-auto">
      <div className={cx('relative', wide ? 'min-w-[860px]' : 'min-w-full')} style={columns.length > 7 ? { minWidth: columns.length * 150 } : undefined}>
        <div className="sticky top-0 z-20 flex border-b border-line bg-surface">
          <div className="sticky left-0 z-10 w-[74px] shrink-0 bg-surface text-center text-[10px] font-medium leading-[13px] text-[#607179]"><span className="flex h-[39px] flex-col justify-center">GMT<span>-05:00</span></span><span className="flex h-[43px] items-center justify-end border-t border-line pr-1.5 text-sm font-normal text-ink-gray">All day</span></div>
          {columns.map((c) => <div key={c.id} className="min-w-0 flex-1 border-l border-line"><p className={cx('h-[39px] truncate px-1 text-center text-13 font-semibold leading-[39px] sm:text-lg sm:leading-[39px]', c.user ? 'text-ink-gray' : sameDay(c.day, now) ? 'text-[#155eef]' : +c.day < +midnight(now) ? 'text-[#98a2b3]' : 'text-[#344054]')}>{c.head}</p><p className="h-[43px] border-t border-line" /></div>)}
        </div>
        <div className="relative flex" style={{ height: 24 * hour }}>
          <div className="sticky left-0 z-[6] w-[74px] shrink-0 bg-surface">{Array.from({ length: 24 }, (_, h) => <span key={h} className="absolute right-1.5 -translate-y-1/2 whitespace-nowrap bg-surface text-sm text-ink-gray" style={{ top: h * hour + (h ? 0 : 10) }}>{hourWords(h)}</span>)}</div>
          {columns.map((c, i) => (
            <div
              key={c.id} data-col={field(c.day)} className="relative min-w-0 flex-1 cursor-pointer border-l border-line"
              style={{ backgroundImage: `linear-gradient(to bottom, #e4e7ec 1px, transparent 1px), repeating-linear-gradient(to right, #eaecf0 0 3px, transparent 3px 6px)`, backgroundSize: `100% ${hour}px, 100% 1px`, backgroundRepeat: 'repeat, no-repeat' }}
              onPointerDown={(e) => { if (e.target !== e.currentTarget) return; const y = e.clientY - e.currentTarget.getBoundingClientRect().top; grab(e, { how: 'new', col: i, minute: Math.max(0, Math.floor(y / perMin / 30) * 30), w: width(e.currentTarget) }); }}
              onClick={(e) => { if (!clicked() || e.target !== e.currentTarget) return; const y = e.clientY - e.currentTarget.getBoundingClientRect().top; onNew(c.day, Math.floor(y / perMin / 30) * 30, c.user?.id); }}
            >
              {Array.from({ length: 24 }, (_, h) => <i key={h} className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[#eaecf0]" style={{ top: h * hour + hour / 2 }} />)}
              {lit.hours.filter((x) => sameDay(x, c.day) && (!c.user || !i)).map((x) => <span key={x} data-tour="calendars.offered" className={cx('kl-offer pointer-events-none absolute inset-x-0.5 z-[5] flex overflow-hidden rounded', hour < 44 ? 'gap-1' : 'flex-col', 'border-2 border-dashed border-[#155eef] bg-[#eff4ff] px-1.5 pt-1 text-xs font-semibold leading-[15px] text-[#155eef]')} style={{ top: minuteOf(x) * perMin + 1, height: 45 * perMin - 2 }}>{clockWords(new Date(x))}<span className="font-normal">free</span></span>)}
              {lanes(list.filter((a) => sameDay(a.startTime, c.day) && (!c.user || isThere(a, c.user.id)))).map(({ a, lane, of }) => {
                const held = pull?.a?.id === a.id && !!ghost, fixed = !!a.of /* a class keeps its hour: the settings say when it's held */, color = a.blocked ? '#98a2b3' : a.color ?? calendars.find((x) => x.id === a.calendarId)?.color ?? '#039be5';
                const high = Math.max(20, ((+new Date(a.endTime) - +new Date(a.startTime)) / MIN) * perMin - 2);
                return (
                  <button
                    key={a.id} data-id={a.id} data-tour="calendars.appointmentChip" title={`${a.title}, ${rangeWords(a)}`}
                    onPointerDown={(e) => { if (!fixed) grab(e, { how: 'move', a, col: i, minute: 0, w: width(e.currentTarget) }); }} onContextMenu={(e) => e.preventDefault()}
                    onClick={() => { if (clicked()) onOpen(a.id); }}
                    className={cx('absolute flex flex-col items-stretch justify-start overflow-hidden rounded border-l-[4.5px] px-1.5 pt-[3px] text-left text-xs leading-[14px] text-white', held ? 'opacity-40' : 'hover:brightness-95', 'group select-none', a.status === 'cancelled' && 'line-through opacity-60', lit.visit === a.id && 'kl-fill z-[8]')}
                    style={{ top: minuteOf(a.startTime) * perMin + 1, height: high, left: `calc(${(lane / of) * 100}% + 2px)`, width: `calc(${100 / of}% - 5px)`, backgroundColor: color, borderLeftColor: a.blocked ? '#667085' : '#8396c3', WebkitTouchCallout: 'none' }}
                  >
                    <span className="font-semibold" style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: Math.max(1, Math.floor((high - 20) / 14)), overflow: 'hidden' }}>{titled(a, contacts.find((c) => c.id === a.contactId))}</span>{high > 28 && <span className="block truncate">{slim || of > 1 ? shortRange(a) : rangeWords(a)}</span>}{a.blocked && a.notes && high > 44 && <span data-tour="calendars.blockNote" className="mt-0.5 block font-normal" style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: Math.max(1, Math.floor((high - 38) / 14)), overflow: 'hidden' }}>{a.notes}</span>}
                    {!fixed && (['top', 'bottom'] as const).map((how) => <i key={how} data-pull={how} title={how === 'top' ? 'Pull for another start' : 'Pull to make it longer or shorter'} onPointerDown={(e) => { e.stopPropagation(); grab(e, { how, a, col: i, minute: 0, w: width(e.currentTarget) }); }} className={cx('absolute inset-x-0 cursor-ns-resize', how === 'top' ? 'top-0 h-[6px]' : 'bottom-0', how === 'bottom' && (high > 40 ? 'h-3' : 'h-[6px]'))}>{how === 'bottom' && high > 40 && <b className="absolute bottom-[3px] left-1/2 h-[3px] w-6 -translate-x-1/2 rounded-full bg-white/70 opacity-0 group-hover:opacity-100" />}</i>)}
                  </button>
                );
              })}
              {ghost?.col === i && <span data-tour="calendars.ghost" className="pointer-events-none absolute inset-x-0.5 z-[9] overflow-hidden rounded border-2 border-dashed border-brand bg-brand/15 px-1.5 py-0.5 text-xs font-semibold text-brand-link shadow-pop" style={{ top: ghost.from * perMin + 1, height: Math.max(20, (ghost.to - ghost.from) * perMin - 2) }}>{clockWords(at(c.day, ghost.from))} – {clockWords(at(c.day, ghost.to))}{pull?.a && <span className="block truncate font-normal">{titled(pull.a, contacts.find((x) => x.id === pull.a!.contactId))}</span>}</span>}
            </div>
          ))}
          {today && <span className="pointer-events-none absolute left-0 right-0 z-[7] h-px bg-[#b42318]" style={{ top: minuteOf(now) * perMin, marginLeft: 74 }}><i className="absolute -left-[74px] -top-1 border-y-4 border-l-[6px] border-y-transparent border-l-[#d92d20]" /></span>}
        </div>
      </div>
    </div>
  );
}
const field = (d: Date) => d.toDateString();

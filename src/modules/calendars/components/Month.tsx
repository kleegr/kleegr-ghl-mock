/** The month: the day's number at the top right, full bars of color, and "+3 more" when a day has a lot. A bar can be pulled to another day, it keeps its hour. */
import { useState } from 'react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { rests } from '@/store/calendars';
import { cx } from '@/utils';
import { useGrab } from '../grab';
import type { Pulled } from './Grid';
import { at, clockWords, daysOf, minuteOf, midnight, rangeWords, sameDay, titled, type Block } from '../time';

export function Month({ anchor, list, onOpen, onDay, onNew, onPulled }: { onPulled?: (x: Pulled) => void; anchor: Date; list: Block[]; onOpen: (id: ID) => void; onDay: (d: Date) => void; onNew: (d: Date) => void }) {
  const calendars = useStore((s) => s.calendars), contacts = useStore((s) => s.contacts);
  const days = daysOf('month', anchor), today = midnight(Date.now());
  const [over, setOver] = useState<number | null>(null), [held, setHeld] = useState<ID>(), cell = (x: { i: number; w: number; h: number }, dx: number, dy: number) => { const c = Math.max(0, Math.min(6, (x.i % 7) + Math.round(dx / x.w))), r = Math.max(0, Math.min(Math.ceil(days.length / 7) - 1, Math.floor(x.i / 7) + Math.round(dy / x.h))); return r * 7 + c; };
  const { grab, clicked } = useGrab<{ a: Block; i: number; w: number; h: number }>({
    move: (x, dx, dy) => { setHeld(x.a.id); setOver(cell(x, dx, dy)); }, off: () => { setOver(null); setHeld(undefined); },
    end: (x, dx, dy, moved) => {
      setOver(null); setHeld(undefined); const to = cell(x, dx, dy); if (!moved || to === x.i) return; const s = useStore.getState(), a = x.a, from = at(days[to], minuteOf(a.startTime)), end = +from + (+new Date(a.endTime) - +new Date(a.startTime));
      if (rests(+from, end)) return s.pushToast({ title: 'Closed from Friday 1 PM until Sunday', description: 'It stays where it was.', variant: 'info' }); if (a.visit) s.moveVisit(a.id, { start: +from }); else s.updateAppointment(a.id, { startTime: from.toISOString(), endTime: new Date(end).toISOString() });
      s.pushToast({ title: `Moved to ${from.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}, ${clockWords(from)}`, variant: 'success' }); onPulled?.({ id: a.id, visit: a.visit, was: { startTime: a.startTime, endTime: a.endTime, userId: a.userId } });
    },
  });
  return (
    <div data-tour="calendars.monthGrid" className="h-full overflow-auto">
      <div className="flex h-full min-w-[720px] flex-col">
        <div className="sticky top-0 z-10 grid shrink-0 grid-cols-7 border-b border-line bg-surface">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <p key={d} className="flex h-[39px] items-center justify-center border-l border-line text-lg font-semibold text-ink-gray first:border-l-0">{d}</p>)}</div>
        <div className="grid flex-1 grid-cols-7">
          {days.map((d, i) => {
            const mine = list.filter((a) => sameDay(a.startTime, d)).sort((a, b) => a.startTime.localeCompare(b.startTime)), show = mine.length > 4 ? mine.slice(0, 3) : mine;
            return (
              <div key={i} onClick={(e) => { if (e.target === e.currentTarget) onNew(d); }} data-day={i} className={cx('min-h-[104px] cursor-pointer border-b border-l border-line pb-1 [&:nth-child(7n+1)]:border-l-0', over === i && 'bg-brand-soft')}>
                <button onClick={() => onDay(d)} aria-label={`Open ${d.toDateString()}`} className={cx('ml-auto block px-1.5 pt-1 text-15 hover:underline', d.getMonth() !== anchor.getMonth() ? 'text-[#d0d5dd]' : +d === +today ? 'text-[#155eef]' : +d < +today ? 'text-[#98a2b3]' : 'text-[#344054]')}>{d.getDate()}</button>
                {show.map((a) => <button key={a.id} data-id={a.id} title={`${a.title}, ${rangeWords(a)}`} onPointerDown={(e) => { if (a.of) return; const r = e.currentTarget.closest('[data-day]')!.getBoundingClientRect(); grab(e, { a, i, w: r.width || 1, h: r.height || 1 }); }} onClick={() => { if (clicked()) onOpen(a.id); }} className={cx(held === a.id && 'opacity-40', 'select-none', 'mx-0.5 mt-1 block h-5 w-[calc(100%-5px)] truncate rounded border-l-[4.5px] border-l-[#8396c3] px-1.5 text-left text-13 font-semibold leading-5', a.blocked ? 'bg-[#e0e0e0] text-ink-gray' : 'text-white', a.status === 'cancelled' && 'line-through opacity-60')} style={a.blocked ? undefined : { backgroundColor: a.color ?? calendars.find((c) => c.id === a.calendarId)?.color }}>{titled(a, contacts.find((c) => c.id === a.contactId))}{a.blocked && a.notes ? `: ${a.notes}` : ''}</button>)}
                {mine.length > show.length && <button onClick={() => onDay(d)} className="mt-0.5 px-2 text-13 font-medium text-ink-gray hover:text-brand">+{mine.length - show.length} more</button>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

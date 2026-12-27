/** "When are you free?", for a finger: three open hours, each with the small bar of its day. He presses one, somebody is booked in it, and it stands on that day. */
import { useState } from 'react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { minuteOf, startOfDay } from '@/data/hours';
import { minutesOf } from '@/store/calendars';
import { Avatar } from '@/components/ui/primitives';
import { cx, fullName } from '@/utils';
import { comes, MOVES } from './BigRun';
import { aboutHim, busyOn, dayNear, hourWords } from '../hours';

export function BigFree({ calendar, who, hours }: { calendar: ID; who: ID; hours: { start: number; userId?: ID }[] }) {
  const s = useStore(), c = s.calendars.find((x) => x.id === calendar), p = s.contacts.find((x) => x.id === who), [gone, setGone] = useState<number[]>([]); if (!c || !p) return null;
  const mine = s.appointments.find((a) => a.contactId === who && a.calendarId === calendar && a.status !== 'cancelled' && hours.some((h) => h.start === +new Date(a.startTime))), long = minutesOf(c), one = p.firstName || p.lastName;
  const take = (h: { start: number; userId?: ID }) => {
    if (mine) { if (+new Date(mine.startTime) !== h.start) s.updateAppointment(mine.id, { startTime: new Date(h.start).toISOString(), endTime: new Date(h.start + long * 60_000).toISOString(), ...(h.userId ? { userId: h.userId } : {}) }); return; }
    if (!s.bookOn({ calendarId: calendar, contactId: who, start: h.start, userId: h.userId, title: aboutHim(s, c, who) }) && !s.bookOn({ calendarId: calendar, contactId: who, start: h.start, title: aboutHim(s, c, who) })) setGone([...gone, h.start]);
  };
  return (
    <div data-big="hour.free" data-tour="calendars.bigFree" className="bg-surface p-5 text-ink"><style>{MOVES}</style>
      <header className="mb-3.5 flex h-11 items-center justify-between gap-3"><h2 className="text-[23px] font-semibold leading-8 tracking-tight">{hours.length > 1 && new Set(hours.map((h) => startOfDay(h.start))).size === 1 ? `Free ${dayNear(hours[0].start).replace(/^T/, 't').replace(/^(?=[A-Z])/, 'on ')}` : 'Free hours'}</h2><span className="flex min-w-0 items-center gap-2.5 text-[17px] font-medium text-ink-strong"><span className="truncate">for {one}</span><Avatar name={fullName(p)} size="lg" /></span></header>
      <div className="space-y-3">{hours.map((h) => { const on = !!mine && +new Date(mine.startTime) === h.start, day = startOfDay(h.start), [from, to] = s.account.hours[new Date(day).getDay()] ?? [540, 1080], at = (m: number) => `${(100 * (Math.max(from, Math.min(to, m)) - from)) / (to - from)}%`, busy = busyOn(s, day, on ? mine!.userId : h.userId, on ? mine!.id : undefined), taken = gone.includes(h.start), m = minuteOf(h.start); return (
        <button key={h.start} type="button" data-id={`hour_${h.start}`} disabled={taken} aria-pressed={on} aria-label={`${dayNear(h.start)}, ${hourWords(h.start)}${on ? `, ${fullName(p)}` : ''}`} onClick={() => take(h)} className={cx('block w-full rounded-2xl border-2 px-4 pb-3.5 pt-2.5 text-left transition-colors duration-500 active:scale-[.98] disabled:opacity-40', on ? 'border-[#12b76a] bg-good-soft' : 'border-brand-line bg-brand-soft')}>
          <span className="flex items-center justify-between gap-3"><span className="min-w-0"><span className="block text-[17px] leading-6 text-ink-muted">{dayNear(h.start)}</span>{on ? <b key="who" style={comes(150)} className="block truncate text-lg font-semibold leading-6 text-good">{fullName(p)}</b> : <span className="block text-lg font-medium leading-6 text-brand-link">{taken ? 'Just taken' : 'Free'}</span>}</span><b className="shrink-0 text-[24px] font-semibold tabular-nums">{hourWords(h.start)}</b></span>
          <span aria-hidden className="relative mt-2 block h-3.5 overflow-hidden rounded-full bg-surface ring-1 ring-line">{busy.map(([a, b], i) => <i key={i} className="absolute inset-y-0 border-r border-surface bg-line-strong" style={{ left: at(a), width: `calc(${at(b)} - ${at(a)})` }} />)}<i className={cx('absolute inset-y-0 rounded-sm transition-colors duration-700', on ? 'bg-[#12b76a]' : 'bg-brand/40')} style={{ left: at(m), width: `calc(${at(m + long)} - ${at(m)})` }} /></span>
        </button>); })}</div>
    </div>
  );
}

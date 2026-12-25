/** A whole day goes to another, for a finger: the ones who stand on it with their hours, and the days they could go to. He presses one, they walk there one after the other, and each customer gets the text. */
import { useEffect, useRef, useState } from 'react';
import { MessageSquareText } from 'lucide-react';
import type { Appointment, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { dayKey, minuteOf, startOfDay } from '@/data/hours';
import { cx, fullName } from '@/utils';
import { comes, Count, MOVES } from './BigRun';
import { dayToMove, hourWords, onDay } from '../hours';

const LINES = 4;
export function BigDay(first_: { day: number; ids: ID[]; to: number[] }) {
  const [{ day, ids, to }, setIt] = useState(first_), none = useStore((s) => !ids.some((id) => s.appointments.some((a) => a.id === id)));
  // what was put on that day for this was taken back with a step that didn't happen: then it's put there again
  useEffect(() => { if (none) setIt(dayToMove(useStore.getState, day)); }, [none]); // eslint-disable-line react-hooks/exhaustive-deps
  return none ? <div data-big="day.move" className="h-[416px] bg-surface" /> : <Lines key={ids.join()} day={day} ids={ids} to={to} />;
}
function Lines({ day, ids, to }: { day: number; ids: ID[]; to: number[] }) {
  const s = useStore(), first = useRef(new Map(s.appointments.filter((a) => ids.includes(a.id)).map((a) => [a.id, a.startTime]))), l = ids.map((id) => s.appointments.find((a) => a.id === id)).filter((a): a is Appointment => !!a && a.status !== 'cancelled').sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)), [sent, setSent] = useState(0), texts = useRef(s.messages.filter((m) => m.auto === 'Day moved').length);
  // the texts are counted where they really went: in the talks, by finger and by voice alike
  const moved = s.messages.filter((m) => m.auto === 'Day moved').length; useEffect(() => { if (moved !== texts.current) { setSent(moved - texts.current); texts.current = moved; } }, [moved]);
  const at = l.length ? dayKey(l[0].startTime) : dayKey(day), days = [day, startOfDay(+new Date(l[0]?.startTime ?? day)), ...to].filter((d, i, a) => a.findIndex((x) => dayKey(x) === dayKey(d)) === i).slice(0, 4).sort((a, b) => a - b), goes = l.some((a) => first.current.get(a.id) !== a.startTime), was = (a: Appointment) => minuteOf(+new Date(first.current.get(a.id) ?? a.startTime));
  return (
    <div data-big="day.move" data-tour="calendars.bigDay" className="bg-surface p-4 text-ink"><style>{MOVES}</style>
      <div role="group" aria-label="Which day" className="flex gap-2.5">{days.map((d) => { const on = dayKey(d) === at, x = new Date(d), n = onDay(s, d).length; return (
        <button key={d} type="button" data-id={`day_${x.getMonth() + 1}_${x.getDate()}`} aria-pressed={on} aria-label={`${x.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}, ${n} on it`} disabled={on} onClick={() => s.moveDay(l.map((a) => a.id), d)} className={cx('flex h-[88px] min-w-0 flex-1 flex-col items-center justify-center rounded-2xl border-2 transition-colors duration-500 active:scale-[.97]', on ? 'border-ink bg-ink text-white' : 'border-brand-line bg-brand-soft text-ink')}><span className={cx('text-base leading-5', on ? 'text-white/80' : 'text-brand-link')}>{x.toLocaleDateString('en-US', { weekday: 'short' })}</span><b className="text-[26px] font-semibold leading-8 tabular-nums">{x.getDate()}</b><span className={cx('text-sm leading-5 tabular-nums', on ? 'text-white/80' : 'text-ink-muted')}>{n ? <Count of={n} /> : 'Free'}</span></button>); })}</div>
      <ul className="mt-3 min-h-[232px]">{l.slice(0, LINES).map((a, i) => { const p = s.contacts.find((c) => c.id === a.contactId), other = goes && minuteOf(+new Date(a.startTime)) !== was(a); return (
        <li key={`${a.id}|${dayKey(a.startTime)}`} data-id={a.id} style={goes ? comes(120 + i * 240, 'big-walk', 600) : undefined} className="flex h-[58px] items-center gap-3 border-b border-line px-1 last:border-0"><span className={cx('w-[86px] shrink-0 text-[17px] font-semibold tabular-nums', other ? 'text-brand-link' : 'text-ink')}>{hourWords(a.startTime)}</span><span className="min-w-0 flex-1"><b className="block truncate text-[17px] font-semibold leading-6">{p ? fullName(p).trim() : 'Customer'}</b><span className="block truncate text-[15px] leading-5 text-ink-muted">{a.title}</span></span></li>); })}</ul>
      <p data-tour="calendars.dayTexts" className="flex h-14 items-center justify-center gap-2.5 border-t border-line text-lg font-semibold">{sent > 0 ? <span key={moved} style={comes(300 + l.length * 240)} className="flex items-center gap-2.5 text-good"><MessageSquareText size={23} />{sent === 1 ? 'A text went out' : `${sent} texts went out`}</span> : <span className="font-medium text-ink-muted">{l.length > LINES ? `And ${l.length - LINES} more. ` : ''}Which day instead?</span>}</p>
    </div>
  );
}

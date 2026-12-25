/** The month: the day's number at the top right, full bars of color, and "+3 more" when a day has a lot. */
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { daysOf, midnight, rangeWords, sameDay, titled, type Block } from '../time';

export function Month({ anchor, list, onOpen, onDay, onNew }: { anchor: Date; list: Block[]; onOpen: (id: ID) => void; onDay: (d: Date) => void; onNew: (d: Date) => void }) {
  const calendars = useStore((s) => s.calendars), contacts = useStore((s) => s.contacts);
  const days = daysOf('month', anchor), today = midnight(Date.now());
  return (
    <div data-tour="calendars.monthGrid" className="h-full overflow-auto">
      <div className="flex h-full min-w-[720px] flex-col">
        <div className="sticky top-0 z-10 grid shrink-0 grid-cols-7 border-b border-line bg-surface">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <p key={d} className="flex h-[39px] items-center justify-center border-l border-line text-lg font-semibold text-ink-gray first:border-l-0">{d}</p>)}</div>
        <div className="grid flex-1 grid-cols-7">
          {days.map((d, i) => {
            const mine = list.filter((a) => sameDay(a.startTime, d)).sort((a, b) => a.startTime.localeCompare(b.startTime)), show = mine.length > 4 ? mine.slice(0, 3) : mine;
            return (
              <div key={i} onClick={(e) => { if (e.target === e.currentTarget) onNew(d); }} className="min-h-[104px] cursor-pointer border-b border-l border-line pb-1 [&:nth-child(7n+1)]:border-l-0">
                <button onClick={() => onDay(d)} aria-label={`Open ${d.toDateString()}`} className={cx('ml-auto block px-1.5 pt-1 text-15 hover:underline', d.getMonth() !== anchor.getMonth() ? 'text-[#d0d5dd]' : +d === +today ? 'text-[#155eef]' : +d < +today ? 'text-[#98a2b3]' : 'text-[#344054]')}>{d.getDate()}</button>
                {show.map((a) => <button key={a.id} data-id={a.id} title={`${a.title}, ${rangeWords(a)}`} onClick={() => onOpen(a.id)} className={cx('mx-0.5 mt-1 block h-5 w-[calc(100%-5px)] truncate rounded border-l-[4.5px] border-l-[#8396c3] px-1.5 text-left text-13 font-semibold leading-5', a.blocked ? 'bg-[#e0e0e0] text-ink-gray' : 'text-white', a.status === 'cancelled' && 'line-through opacity-60')} style={a.blocked ? undefined : { backgroundColor: a.color ?? calendars.find((c) => c.id === a.calendarId)?.color }}>{titled(a, contacts.find((c) => c.id === a.contactId))}</button>)}
                {mine.length > show.length && <button onClick={() => onDay(d)} className="mt-0.5 px-2 text-13 font-medium text-ink-gray hover:text-brand">+{mine.length - show.length} more</button>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

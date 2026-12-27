import { useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarRange, Clock, Moon, Play, RotateCcw, Square } from 'lucide-react';
import { Avatar, Button } from '@/components/ui/primitives';
import { addDays, dayKey, startOfDay } from '@/data/hours';
import { useStore } from '@/store/useStore';
import { cx, fullName } from '@/utils';
import { Panel } from './shared';
import { count, endWeek, goOnWeek, startWeek, stopWeek, useWeek, type WeekLine } from './week';

const LOOK: Record<WeekLine['kind'], string> = { came: 'text-ink-muted', out: 'text-ink', team: 'text-ink', quiet: 'text-ink-gray' };
/** The two days it's quiet lie between the two moments. */
const restBetween = (a: number, b: number) => { for (let d = startOfDay(a); d <= b; d = addDays(d, 1)) if (new Date(d).getDay() === 6) return true; return false; };
const many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;

export function WeekPanel() {
  const week = useWeek((s) => s.week), contacts = useStore((s) => s.contacts), workflows = useStore((s) => s.workflows), conversations = useStore((s) => s.conversations), setFocus = useStore((s) => s.setFocus), navigate = useNavigate(), end = useRef<HTMLDivElement>(null);
  const length = week?.lines.length ?? 0;
  useEffect(() => { end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, [length, week?.state]);
  const days = useMemo(() => (week ? Array.from({ length: 8 }, (_, i) => addDays(startOfDay(week.from), i)).filter((d) => new Date(d).getDay() !== 6) : []), [week?.from]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!week) return null;
  const one = workflows.find((w) => w.id === week.workflowId), today = dayKey(week.now), now = new Date(week.now), n = count(week), rest = restBetween(week.lines[length - 1]?.at ?? week.from, week.now);
  const read = (l: WeekLine) => { const v = conversations.find((c) => c.contactId === l.who); if (!v) return; stopWeek(); setFocus('conversation', v.id); navigate('/conversations'); };

  return (
    <Panel title={one ? `A week of "${one.name}"` : 'A week goes by'} icon={<CalendarRange size={18} className="text-brand" />} onClose={endWeek} tour="automations.weekPanel"
      foot={
        <div className="flex items-center gap-2">
          {week.state === 'going' ? <Button variant="secondary" onClick={stopWeek}><Square size={13} />Stop</Button> : week.state === 'stopped' ? <Button variant="secondary" onClick={() => void goOnWeek()}><Play size={14} />Go on</Button> : <Button variant="secondary" onClick={() => void startWeek(week.workflowId)}><RotateCcw size={14} />Once more</Button>}
          <Button className="ml-auto" onClick={endWeek}>Back to today</Button>
        </div>
      }>
      <div className="sticky top-0 z-10 border-b border-line bg-surface px-4 pb-3 pt-3">
        <p className="flex items-baseline justify-between gap-2" aria-live="off"><span className="text-xl font-semibold text-ink">{now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span><span className="text-sm tabular-nums text-ink-muted">{now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span></p>
        <div className="mt-2.5 grid grid-cols-7 gap-1">
          {days.map((d) => { const k = dayKey(d), past = k < today; return <div key={k} className="text-center"><div className={cx('h-1.5 rounded-full', k === today ? 'bg-brand' : past ? 'bg-brand-line' : 'bg-line')} /><span className={cx('mt-1 block text-xs', k === today ? 'font-semibold text-brand-link' : 'text-ink-gray')}>{new Date(d).toLocaleDateString('en-US', { weekday: 'short' })}</span></div>; })}
        </div>
      </div>
      <div className="px-4 pb-4">
        {!length && <p className="py-10 text-center text-sm text-ink-gray">{week.state === 'over' ? 'Nothing came up in this week.' : 'The days go by. What goes out by itself shows up here.'}</p>}
        {week.lines.map((l, i) => {
          const before = week.lines[i - 1], fresh = !before || dayKey(before.at) !== dayKey(l.at), c = contacts.find((x) => x.id === l.who), sunday = fresh && restBetween(before?.at ?? week.from, l.at);
          return (
            <div key={l.id}>
              {sunday && <Quiet held={week.held} />}
              {fresh && <p className="pb-1 pt-4 text-[13px] font-semibold text-ink-strong">{new Date(l.at).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>}
              <button type="button" onClick={() => read(l)} data-id={l.id} className="animate-in flex w-full items-start gap-2.5 rounded-lg px-1.5 py-2 text-left hover:bg-surface-sunken">
                {l.kind === 'quiet' ? <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f5f2ff] text-[#5925dc]"><Clock size={15} /></span> : <Avatar name={c && fullName(c)} size="sm" />}
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2"><span className="min-w-0 flex-1 truncate text-[13px] font-medium text-ink">{c ? fullName(c) : 'Somebody'}</span><span className="shrink-0 text-xs tabular-nums text-ink-gray">{new Date(l.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span></span>
                  {l.kind === 'out' ? <span className="mt-1 block w-fit max-w-full rounded-xl rounded-tl-sm bg-brand-soft px-2.5 py-1.5 text-[13px] leading-[18px] text-ink">{l.text}</span> : <span className={cx('mt-0.5 block text-[13px] leading-[18px]', LOOK[l.kind])}>{l.text}</span>}
                  {l.by && !one && <span className="mt-1 block truncate text-xs text-ink-gray">{l.by}</span>}
                </span>
              </button>
            </div>
          );
        })}
        {week.state !== 'over' && rest && <Quiet held={week.held} />}
        {week.state === 'over' && length > 0 && (
          <div className="animate-in mt-4 rounded-lg border border-line bg-surface-sunken p-3 text-sm text-ink-muted">
            <p className="font-semibold text-ink">The week is over.</p>
            <p className="mt-1">{many(n.out, 'message', 'messages')} went out by {n.out === 1 ? 'itself' : 'themselves'}. {n.answered ? `${many(n.answered, 'customer', 'customers')} answered, and there it stopped. ` : ''}{n.team ? `${many(n.team, 'thing', 'things')} went to your people. ` : ''}{n.waited + week.held ? `${many(n.waited + week.held, 'message', 'messages')} waited until it was open again.` : ''}</p>
          </div>
        )}
        <div ref={end} />
      </div>
    </Panel>
  );
}
const Quiet = ({ held }: { held: number }) => <div className="animate-in mt-4 flex items-center gap-2 rounded-lg bg-[#f5f2ff] px-3 py-2.5 text-[13px] text-[#5925dc]"><Moon size={15} className="shrink-0" /><span>Friday 1:00 PM until Sunday: quiet, nothing goes out.{held ? ` ${held === 1 ? 'One message waits' : `${held} messages wait`} for Sunday morning.` : ''}</span></div>;

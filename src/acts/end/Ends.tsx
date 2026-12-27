/** What stands there at the end: his business, everything Kleegr does for it in one ring, and the three ways to go on. A finger picks, or he says it. */
import { CalendarDays, CalendarCheck, Bell, Inbox, KanbanSquare, Receipt, Star, Zap, type LucideIcon } from 'lucide-react';
import { useFrame } from '@/frame/parts';
import { Code } from '@/frame/Code';
import { byPress } from '@/frame/steady';
import { director } from '@/director/director';
import { CREDIT, LINK } from '@/modules/close/offer';
import { useStore } from '@/store/useStore';
import './end.css';

const n = (x: number, one: string, many: string) => `${x.toLocaleString('en-US')} ${x === 1 ? one : many}`;
function useParts(): [LucideIcon, string, string][] {
  const s = useStore();
  return [[Inbox, 'One inbox', n(s.conversations.length, 'talk', 'talks')], [CalendarDays, 'Calendar', n(s.calendars.length, 'calendar', 'calendars')], [KanbanSquare, s.pipelines[0]?.name ?? 'Jobs', n(s.opportunities.length, 'job', 'jobs')], [Zap, 'By itself', n(s.workflows.length, 'automation', 'automations')], [Receipt, 'Getting paid', n(s.invoices.length, 'invoice', 'invoices')], [Star, 'Reviews', n(s.reviews.length, 'review', 'reviews')]];
}
export function Ends() {
  const parts = useParts(), signs = useFrame((s) => s.signs), his = useStore((s) => s.account.name), name = director.knows.name || his; if (signs) return null;
  const pick = (w: string) => byPress(() => director.answer(w));
  return (
    <div className="en">
      <h2 data-long={name.length > 20 || undefined}>{name}</h2>
      <div className="en-parts">{parts.map(([I, a, b], i) => <span key={i} style={{ animationDelay: `${0.12 + i * 0.09}s` }}><i><I /></i><b>{a}</b><small>{b}</small></span>)}</div>
      <div className="en-ways">
        <div>
          <button type="button" className="en-demo" data-tour="end.demo" {...pick('A demo, right here')}><CalendarCheck /><span><b>Book a free demo</b><small>Right here. With your {CREDIT} credit.</small></span></button>
          <button type="button" data-tour="end.remind" {...pick('Remind me')}><Bell /><span><b>Remind me</b><small>Leave your number.</small></span></button>
        </div>
        <button type="button" className="en-code" data-tour="end.code" {...pick('The code')}><Code words={LINK} size={270} color="#26215c" /><small>Or scan me</small></button>
      </div>
    </div>);
}

/** How each kind of trigger and step looks and what it's called. The kinds themselves stand in src/data/rules.ts. */
import {
  BellRing, Bot, Cake, CalendarCheck2, CalendarClock, CalendarPlus, CalendarX2, CheckCheck, CircleSlash2, Clock, FileCheck2, FileSignature, FormInput, GitBranch, HandCoins, Hourglass, KanbanSquare,
  List, ListChecks, Mail, MessageCircle, MessageSquareText, MessagesSquare, Octagon, PenLine, PhoneMissed, Receipt, ReceiptText, Send, Star, StickyNote, Tag, Target, Ticket, Trophy, Truck, UserPlus, UserRoundCheck, Users, Wrench, type LucideIcon,
} from 'lucide-react';
import type { StepKind, TriggerKind } from '@/types';
import { cx } from '@/utils';
import { MORE_LOOK, startIcon } from './moreLook';

const BLUE = ['#eff4ff', '#155eef'], GREEN = ['#ecfdf3', '#067647'], LILAC = ['#f5f2ff', '#5925dc'], AMBER = ['#fffaeb', '#b54708'], GRAY = ['#f2f4f7', '#475467'];

export const STEP_LOOK: Record<StepKind, { icon: LucideIcon; color: string[]; about: string }> = {
  sms: { icon: MessageSquareText, color: GREEN, about: 'To the customer\'s phone' },
  email: { icon: Mail, color: GREEN, about: 'With your own words' },
  whatsapp: { icon: MessageCircle, color: GREEN, about: 'In the chat they already have' },
  book: { icon: CalendarPlus, color: BLUE, about: 'They pick a free time themselves' },
  review: { icon: Star, color: AMBER, about: 'With the link to write it' },
  invoice: { icon: Receipt, color: BLUE, about: 'With a button to pay' },
  estimate: { icon: ReceiptText, color: BLUE, about: 'The open one of this customer' },
  document: { icon: FileSignature, color: BLUE, about: 'Signed on the phone' },
  wait: { icon: Clock, color: LILAC, about: 'Minutes, hours, days or weeks' },
  'wait.reply': { icon: Hourglass, color: LILAC, about: 'Goes on when they write or the time is up' },
  if: { icon: GitBranch, color: BLUE, about: 'Two ways to go on' },
  stop: { icon: Octagon, color: GRAY, about: 'Nothing more for this customer' },
  notify: { icon: BellRing, color: AMBER, about: 'Somebody on your team hears about it' },
  task: { icon: ListChecks, color: AMBER, about: 'On somebody\'s list, with a day' },
  assign: { icon: UserRoundCheck, color: AMBER, about: 'The customer and the chat' },
  note: { icon: StickyNote, color: AMBER, about: 'The customer never sees it' },
  tag: { icon: Tag, color: GRAY, about: 'To find them again' },
  untag: { icon: CircleSlash2, color: GRAY, about: 'When it isn\'t true any more' },
  'deal.add': { icon: Target, color: BLUE, about: 'On the first step of the board' },
  'deal.move': { icon: KanbanSquare, color: BLUE, about: 'To another step of the board' },
  ticket: { icon: Ticket, color: AMBER, about: 'With a number' },
  ai: { icon: Bot, color: LILAC, about: 'You look at it and send it' },
  draft: { icon: PenLine, color: LILAC, about: 'It waits in the inbox until a person presses send' },
  appointment: { icon: CalendarPlus, color: BLUE, about: 'On the calendar, at the time they named or the next free one' },
  crowd: { icon: Users, color: BLUE, about: 'The first one who says yes has it' },
  list: { icon: List, color: GRAY, about: 'A line on one of your own lists' },
  ...MORE_LOOK,
};

/** The groups in "Add a step", in the order they're used. */
export const STEP_GROUPS: [string, StepKind[]][] = [
  ['To the customer', ['sms', 'email', 'whatsapp', 'book', 'review', 'invoice', 'estimate', 'document', 'crowd', 'ai', 'draft']],
  ['Time and conditions', ['wait', 'wait.reply', 'if', 'stop']],
  ['Your people', ['notify', 'task', 'assign', 'note']],
  ['Customer and deal', ['tag', 'untag', 'deal.add', 'deal.move', 'appointment', 'ticket', 'list']],
];
export const TALKS: StepKind[] = ['sms', 'email', 'whatsapp', 'book', 'review', 'invoice', 'estimate', 'document', 'crowd', 'draft'];

export const TRIGGER_ICON: Partial<Record<TriggerKind, LucideIcon>> = {
  'call.missed': PhoneMissed, 'appointment.noshow': CalendarX2, 'appointment.before': CalendarClock, 'appointment.cancelled': CalendarX2, 'appointment.done': CalendarCheck2, 'appointment.booked': CalendarPlus,
  'visit.status': Truck, 'job.status': Wrench, 'request.created': Wrench, 'invoice.overdue': HandCoins, 'invoice.paid': CheckCheck, 'invoice.sent': Send, 'estimate.accepted': FileCheck2, 'estimate.sent': ReceiptText, 'document.signed': FileSignature,
  'review.received': Star, 'form.submitted': FormInput, 'deal.still': Hourglass, 'deal.won': Trophy, 'deal.lost': CircleSlash2, 'deal.stage': KanbanSquare, 'deal.created': Target, birthday: Cake, 'list.date': CalendarClock,
  'ticket.created': Ticket, 'tag.added': Tag, 'message.in': MessagesSquare, 'contact.created': UserPlus,
};

/** The colored square in front of a trigger or a step. */
export function KindIcon({ step, trigger, size = 36, className }: { step?: StepKind; trigger?: TriggerKind; size?: number; className?: string }) {
  const look = step ? STEP_LOOK[step] : { icon: (trigger && (TRIGGER_ICON[trigger] ?? startIcon(trigger))) ?? UserPlus, color: BLUE }, Icon = look.icon;
  return (
    <span className={cx('grid shrink-0 place-items-center rounded-md', className)} style={{ width: size, height: size, background: look.color[0], color: look.color[1] }} aria-hidden>
      <Icon size={Math.round(size / 2)} strokeWidth={1.8} />
    </span>
  );
}

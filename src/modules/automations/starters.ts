/** Ready automations to start from. No trade stands in them: names, steps of the board and services come from the account. */
import { stepsFromWords, triggerFromWords } from '@/data/rules';
import type { DemoData, Step, Trigger, TriggerKind, Workflow } from '@/types';
import { useStore } from '@/store/useStore';

export interface Starter { id: string; group: string; name: string; about: string; trigger: Trigger; steps: Step[] }
type S = Pick<DemoData, 'users' | 'pipelines' | 'account' | 'forms' | 'lists'>;
const start = (kind: TriggerKind, words: string, rest: Partial<Trigger> = {}): Trigger => ({ ...triggerFromWords(words), kind, label: words, only: undefined, ...rest });

export function starters(s: S): Starter[] {
  const board = s.pipelines[0], n = board?.stages.length ?? 0, sent = board?.stages[Math.min(2, Math.max(0, n - 3))]?.name ?? '', office = s.users.find((u) => !u.field && !u.isCurrentUser)?.name.split(' ')[0] ?? s.users[0]?.name.split(' ')[0] ?? '', field = s.users.some((u) => u.field);
  const list = s.lists.find((l) => l.fields.some((f) => f.type === 'date') && l.fields.some((f) => f.type === 'customer')), dates = list?.fields.filter((f) => f.type === 'date') ?? [], date = dates.find((f) => /end|next|expir|until|due|pick/i.test(f.name)) ?? dates[0];
  const one = (id: string, group: string, name: string, about: string, trigger: Trigger, steps: string[]): Starter => ({ id, group, name, about, trigger, steps: stepsFromWords(steps) });
  return [
    one('missed', 'Calls and messages', 'Missed call, text back', 'Nobody picked up? The customer hears from you anyway.', start('call.missed', 'Somebody calls and nobody picks up'), ['Text: Sorry we missed you, this is {business}. What can we do for you?', 'Wait for an answer, 1 hour', "If they didn't answer, make a task: Call {first} back"]),
    one('form', 'Calls and messages', 'New from the website', 'An answer in the same minute, and somebody has it on the list.', start('form.submitted', 'Somebody fills in a form'), ["Text: Hi {first}, thanks for writing. We'll call you today.", `Make a task: Call {first}, new from the website`]),
    one('new', 'Calls and messages', 'Welcome a new customer', 'The first hello, and a second one if it stays quiet.', start('contact.created', 'A new customer is added'), ['Text: Hi {first}, this is {business}. Save this number, you can text us here any time.', 'Wait for an answer, 3 days', 'Text: Hi {first}, anything we can help you with?']),
    one('before', 'Calendar', 'Reminder the day before', 'Fewer empty hours on the calendar.', start('appointment.before', '1 day before an appointment', { minutes: 1440 }), ["Text: Hi {first}, see you {when}. If it doesn't work, just write back."]),
    one('booked', 'Calendar', 'Booked, thank you', 'Confirms the time right away.', start('appointment.booked', 'Somebody books an appointment'), ['Text: Hi {first}, you\'re in for {when}. See you then! {business}']),
    one('noshow', 'Calendar', "Didn't show up", 'Offers another time, and somebody calls if it stays quiet.', start('appointment.noshow', "Somebody doesn't show up"), ['Wait 1 hour', 'Text: Hi {first}, we missed you. Want another time?', 'Wait for an answer, 2 days', "If they didn't answer, make a task: Call {first}"]),
    one('cancelled', 'Calendar', 'Cancelled, offer another time', 'The link to pick a new time goes out by itself.', start('appointment.cancelled', 'Somebody cancels an appointment'), ['Wait 2 hours', 'Send the booking link: Hi {first}, no problem. Pick another time that\'s good for you.']),
    one('price', 'Deals', 'Price sent, no answer', 'Asks after two days, and once more after four.', start('deal.stage', `A deal moves to ${sent}`, { only: sent }), ['Wait for an answer, 2 days', 'Text: Hi {first}, did you get a chance to look at the price? Any question, just write.', 'Wait for an answer, 4 days', 'Make a task: Call {first} about the price']),
    one('still', 'Deals', 'Deal stands still', 'Nothing moved for a week: somebody hears about it.', start('deal.still', 'A deal stands still for 1 week', { minutes: 10080 }), [`Tell ${office}: Nothing happened here for a week`, 'Make a task: Call {first}']),
    one('overdue', 'Money', "Invoice isn't paid", 'A friendly reminder, and it stops when the money is in.', start('invoice.overdue', 'An invoice is late', { minutes: 0 }), ['Text: Hi {first}, the bill for {amount} is still open. You can pay right here: {pay}', 'Wait 5 days', "If it's paid, stop", "Text: Hi {first}, just a reminder about {amount}. If something isn't right, tell us."]),
    one('paid', 'Money', 'Paid, thank you', 'One line, and it feels like a real place.', start('invoice.paid', 'An invoice is paid'), ['Text: Hi {first}, {amount} came in. Thank you!']),
    one('yes', 'Money', 'Estimate accepted', 'Your people know, and the customer knows you know.', start('estimate.accepted', 'Somebody says yes to an estimate'), ["Text: Hi {first}, great! We'll call you to set the day.", `Tell ${office}: Said yes. Please set a day`]),
    one('review', 'Reviews', 'Thank you and a review', 'Two hours after, while it\'s still fresh.', start('appointment.done', 'After an appointment'), ['Wait 2 hours', 'Ask for a review: Hi {first}, how did we do? Two words from you help us a lot.']),
    ...(field ? [
      one('way', 'Field service', 'On the way', 'The customer knows who comes, and when.', start('visit.status', 'A worker is on the way', { only: 'onway' }), ['Text: Hi {first}, {worker} is on the way.']),
      one('done', 'Field service', 'Job done, ask for a review', 'When a job is closed.', start('job.status', 'A job is closed'), ['Wait 1 day', 'Ask for a review: Hi {first}, how did we do? Two words from you help us a lot.']),
    ] : []),
    one('bad', 'Reviews', 'Two stars, call right away', 'You hear about it before anybody else.', start('review.received', 'A review with 2 stars comes in', { only: '2' }), [`Tell ${office}: Two stars. Please call today`, 'Make a task: Call {first} today']),
    ...(list && date ? [one('date', 'Customers', `${date.name}, a month before`, `Looks at the dates in "${list.many}".`, start('list.date', `30 days before "${date.name}"`, { only: date.name, minutes: 43200 }), [`Text: Hi {first}, ${date.name.toLowerCase()} is on {when}. Should we set a time?`, 'Wait for an answer, 3 days', 'Make a task: Call {first}'])] : []),
    one('quiet', 'Customers', 'Quiet for a long time', 'Starts when you put the tag on.', start('tag.added', 'Tag "quiet" is added', { only: 'quiet' }), ["Text: Hi {first}, it's been a while! Can we do something for you?", 'Wait for an answer, 1 week', 'Take the tag off: quiet']),
    one('birthday', 'Customers', 'Birthday', 'When the birthday stands with the customer.', start('birthday', "It's a customer's birthday"), ['Text: Happy birthday, {first}! All the best from {business}.']),
  ];
}
/** The one that's there already for the same thing, if any. */
export const already = (x: Starter, l: Workflow[]) => l.find((w) => w.triggers?.some((t) => t.kind === x.trigger.kind && (t.only ?? '').toLowerCase() === (x.trigger.only ?? '').toLowerCase()));

/** Makes the automation out of a starter. Always a draft: he switches it on. */
export const makeStarter = (id: string): Workflow | undefined => { const s = useStore.getState(), x = starters(s).find((y) => y.id === id); if (!x) return undefined; const names = s.workflows.map((w) => w.name), name = names.includes(x.name) ? `${x.name}, new` : x.name; return s.addWorkflow({ name, triggers: [{ ...x.trigger, id: `trg_new_${Math.round(performance.now() * 10)}` }], steps: x.steps }); };

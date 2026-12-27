/** Which tickets he means (src/assistant/which.ts), and the help desk's own statuses and categories, kept with the account so that taking something back brings them back too. */
import { byDay, byUser, ruled, type Kind } from '@/assistant/which';
import { useStore, type StoreState } from '@/store/useStore';
import type { Ticket } from '@/types';
import { fullName } from '@/utils';
import { categoriesOf, isDone, isOver, no, setDesk, statusOf, useDesk, type Desk } from '../newdesk/look';

type S = StoreState;
export const whoOf = (s: S, t: Ticket) => { const p = s.contacts.find((x) => x.id === t.contactId); return p ? fullName(p).trim() : 'the team'; };
/** The customer paid: one bill of theirs at least, and none is open. */
export const paid = (s: S, t: Ticket) => { const l = s.invoices.filter((v) => v.contactId === t.contactId && v.status !== 'draft'); return !!t.contactId && l.length > 0 && l.every((v) => v.status === 'paid'); };
export const waits = (t: Ticket) => !isDone(t) && t.thread.length > 0 && t.thread[t.thread.length - 1].from === 'customer';
/** `done`: the settled ones count too when he says "all". */
export function kind(s: S, done = false): Kind<Ticket> {
  const live = s.tickets.filter((t) => !isDone(t)), desk = useDesk.getState(), users = s.users, cats = categoriesOf(s.tickets, desk.categories), has = (w: string) => new RegExp(`(?<!\\p{L})${w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'u'), last = (t: Ticket) => t.thread[t.thread.length - 1];
  return {
    one: 'ticket', many: 'tickets', pool: [...live, ...s.tickets.filter(isDone)], shown: done ? s.tickets : live, name: (t) => t.title, also: (t) => `${whoOf(s, t)} ${t.number} ${no(t)} ${t.topic ?? ''} ${(t.tags ?? []).join(' ')}`, whose: (t) => t.contactId ?? t.id, came: (t) => +new Date(t.createdAt), me: live.filter((t) => t.assigneeId === users.find((u) => u.isCurrentUser)?.id), hint: 'Say the customer, its number, or "late".',
    rule: (w) => {
      const n = w.match(/#?(\d{1,6})$/)?.[1], hit = n && !/\b(day|week|month)/.test(w) ? s.tickets.filter((t) => no(t) === `#${n}` || t.number.endsWith(n)) : []; if (hit.length === 1) return hit; if (w.length > 5 && s.tickets.some((t) => t.title.toLowerCase().includes(w.replace(/^the /, '')))) return undefined;
      return ruled<Ticket>(s.tickets, w, [
        [/\b(have |has |is |are |already |been )*paid( (already|up|in full|for))?\b/, () => (t) => paid(s, t)], [/\b(owes?|owe us|not paid|unpaid|open bills?)\b/, () => (t) => s.invoices.some((v) => v.contactId === t.contactId && (v.status === 'overdue' || v.status === 'sent'))],
        [/\b(over ?due|late|too late|breached)\b/, () => isOver], [/\b(waiting for (us|an answer)|nobody answered|not answered|unanswered|without an answer|still wait(ing)?|wait for (us|an answer))\b/, () => waits], [/\b(we answered|answered)\b/, () => (t) => last(t)?.from === 'us'], [/\b(unread|not read|new ones?)\b/, () => (t) => !!t.unread],
        ...desk.statuses.map((x): [RegExp, () => (t: Ticket) => boolean] => [new RegExp(`${/^(open|new)$/i.test(x.label) ? '(?<=in |status |that are )' : ''}${has(x.label).source}`, 'u'), () => (t) => statusOf(t, desk.statuses).id === x.id]), [/\b(done|settled|closed|resolved|finished|archived)\b/, () => isDone], [/\b(on hold|waiting on (the )?customers?)\b/, () => (t) => t.stage === 'hold'], [/\b(blocked|stuck)\b/, () => (t) => t.state === 'blocked'], [/\bopen\b/, () => (t) => !isDone(t)],
        [/\burgent\b/, () => (t) => t.priority === 'urgent'], [/\b(important|high)( priority)?\b/, () => (t) => t.priority === 'urgent' || t.priority === 'high'], [/\blow( priority)?\b/, () => (t) => t.priority === 'low'], [/\b(on |from |by |came by )?whats ?app\b/, () => (t) => t.channel === 'whatsapp'], [/\b(by |from |came by )?e-?mails?\b/, () => (t) => t.channel === 'email'],
        ...cats.map((x): [RegExp, () => (t: Ticket) => boolean] => [has(x.label), () => (t) => t.topic === x.label]), ...byUser<Ticket>(users, (t) => t.assigneeId), byDay<Ticket>((t) => t.createdAt, '(?:from |since |came )?'),
      ], (t) => `${t.title} ${whoOf(s, t)} ${(t.tags ?? []).join(' ')} ${t.thread.map((x) => x.body).join(' ')}`, { fits: (t) => !isDone(t), not: /\b(done|settled|closed|resolved|finished|archived)\b/ }, /^(tickets?|customers?|people|status|already|quiet)$/);
    },
  };
}

const KEY = 'desk.kept', OWN = ['statuses', 'categories', 'priorities'] as const; type Own = Pick<Desk, (typeof OWN)[number]>;
const FIRST: Own = { statuses: useDesk.getState().statuses, categories: useDesk.getState().categories, priorities: useDesk.getState().priorities };
/** Changes them the way "take that back" can undo. */
export function keepDesk(p: Partial<Own>) { const d = useDesk.getState(); useStore.getState().setPref(KEY, JSON.stringify({ statuses: d.statuses, categories: d.categories, priorities: d.priorities, ...p })); }
useStore.subscribe((s, was) => { if (s.prefs === was.prefs) return; const v = s.prefs.find((x) => x.id === KEY)?.value, old = was.prefs.find((x) => x.id === KEY)?.value; if (v === old) return; try { setDesk(typeof v === 'string' && v ? (JSON.parse(v) as Own) : FIRST); } catch { setDesk(FIRST); } });

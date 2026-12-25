/**
 * Direction A, "your day" (Chaim, Dec 25, 3:37 PM: "Everyone should strategize a different idea for how to fill up the bottom"). HIM and the clock: all the hours in which he can't answer. He's on a ladder and the phone rings,
 * he drives and a WhatsApp comes, then a text, then an email, and at night the phone again; every time somebody else, and everybody gets an answer that he'd have given himself. At supper all of them stand in one
 * inbox, one under the other. `say` is what he knows from his own day, `did` is what came of it in the Kleegr above. Short enough to be read while walking by. The words: tales.ts, trade by trade.
 * scripts/check-day.mjs plays all of them.
 */
import type { Args } from '@/assistant/types';
import { dueOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { Contact } from '@/types';
import type { Ring } from './rings';
import { ANY, TALES } from './tales';

export type Order = [name: string, args: Args];
export interface Hour {
  /** Minutes since midnight. */ at: number; say: string; did: string; path: string;
  /** What really happens, one after the other. A list in it: whichever works first. */ does: (Order | Order[])[];
  /** Said better once it's done, from what the orders answered. */ better?: (did: string[]) => string | undefined;
  /** Somebody who wanted him: whoever jumps to supper finds them all there. */ part?: boolean;
  /** What they said, and the words of the answer that show it understands. `ends`: the answer goes small and what came of it stands big. */ talk?: { who: string; asks: string; smart: string; ends?: boolean };
  /** They call. `after`: what's left of it besides the call itself. */ ring?: Ring; after?: () => void;
  /** What has to stand right before its orders, without a word. */ before?: () => void;
  /** Once more to the same hour: nothing happens twice, one only sees it again. */ again?: Order;
}

const S = useStore.getState, name = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : ''), first = (n = '') => n.split(' ')[0], at = (h: number, m = 0) => h * 60 + m, quoted = (x: string) => `\u201C${x}\u201D`;
const CHAT = '/conversations', FIELD = '/field-services/schedule';
export const outside = () => S().users.some((u) => u.field) && S().visits.length > 0;
const hour = (t: Date) => { const h = t.getHours() % 12 || 12, m = t.getMinutes(); return `${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`; };
/** "today", "tomorrow", "on Sunday": as it stands on his calendar now. */
const day = (t: Date) => { const n = Math.round((new Date(t).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5); return n < 1 ? 'today' : n === 1 ? 'tomorrow' : n < 7 ? `on ${t.toLocaleDateString('en-US', { weekday: 'long' })}` : `on ${t.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`; };
const cap = (x: string) => x[0].toUpperCase() + x.slice(1), usd = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

/** His whole day, as his Kleegr stands there now. The second hour is where it hurts, and where his day begins to run. */
export function hoursOf(kit = String(S().plan.kit ?? '')): Hour[] {
  const s = S(), t = TALES[kit || 'home-services'] ?? ANY, field = outside(), me = s.users.find((u) => u.isCurrentUser) ?? s.users[0], now = Date.now(), used = new Set<string>(), all = s.contacts.filter((c) => c.firstName && c.lastName && !c.dnd && c.firstName !== 'Naftuli' /* one name less, on purpose */ && s.contacts.filter((x) => name(x) === name(c)).length === 1), by = (id?: string) => all.find((c) => c.id === id && !used.has(first(name(c)))), take = <T extends Contact | undefined>(c: T): T => { if (c) used.add(first(name(c))); return c; };
  /** Somebody nothing is going on with. */ const busy = new Set(s.conversations.map((v) => v.contactId)), calm = () => take(all.find((c) => !busy.has(c.id) && !used.has(first(name(c)))) ?? all.find((c) => !used.has(first(name(c)))) ?? all[0]), office = s.users.find((u) => u.id !== me.id && !u.field) ?? me, men = s.users.filter((u) => u.field), T = office.id === me.id ? '' : first(office.name);
  // whose bill is open, the clearest one: one bill, not a big one
  const owes = s.invoices.filter((v) => (v.status === 'sent' || v.status === 'overdue') && dueOf(v) > 0 && s.invoices.filter((x) => x.contactId === v.contactId && x.status !== 'paid' && x.status !== 'draft').length === 1).map((v) => ({ due: dueOf(v), c: by(v.contactId) })).filter((x) => x.c).sort((a, b) => a.due - b.due), bill = owes.find((x) => x.due >= 100) ?? owes[0]; take(bill?.c);
  // who stands at that step of the board, with one of his people if there is one
  const b = s.pipelines[0], step = (id: string) => b?.stages.find((x) => x.id === id)?.name ?? '', cards = s.opportunities.filter((o) => o.pipelineId === b?.id && o.status === 'open' && by(o.contactId)), at_ = cards.filter((o) => t.mail[1].test(step(o.stageId))), card = at_.find((o) => o.ownerId && o.ownerId !== me.id) ?? at_[0] ?? cards.find((o) => o.ownerId !== me.id) ?? cards[0], fits = !!card && t.mail[1].test(step(card.stageId)), mailer = take(by(card?.contactId)) ?? calm(), hands = s.users.find((u) => u.id === card?.ownerId), holds = !hands || hands.id === me.id ? '' : first(hands.name);
  const mail = ((fits ? t : ANY).mail[2]).replace(/(?<=[.?!]) \{o\} has it\./, (x) => (holds ? x : '')).replace(/\{o\} (is|has)/, (_, x: string) => (holds ? `${holds} ${x}` : x === 'is' ? 'we\'re' : 'we have')).replace(/(^|[.?!] )we/g, '$1We');
  // when: out of the schedule, the calendar, or the hours on the door. At half past twelve nobody asks about eleven
  const later = (x: string) => { const d = new Date(x); return +d > now + 12e5 && (d.toDateString() !== new Date().toDateString() || d.getHours() * 60 + d.getMinutes() >= 795); };
  const visit = s.visits.filter((v) => v.status === 'pending' && later(v.start)).sort((x, y) => +new Date(x.start) - +new Date(y.start)).map((v) => ({ v, c: by(s.jobs.find((j) => j.id === v.jobId)?.contactId), man: s.users.find((u) => u.id === v.userIds[0]) })).find((x) => x.c), meets = s.appointments.filter((a) => a.status === 'confirmed' && !a.blocked && later(a.startTime)).sort((x, y) => +new Date(x.startTime) - +new Date(y.startTime)).map((a) => ({ a, c: by(a.contactId) })).find((x) => x.c), open = s.account.hours?.[0], door = (m: number) => hour(new Date(2026, 0, 4, 0, m));
  const [asker, when, says] = t.open && open ? [calm(), 'Are you open on Sunday?', `We are, from ${door(open[0])} to ${door(open[1])}.`] as const : field && visit ? [take(visit.c), 'What time are you coming?', `${men.length < 2 || !visit.man ? 'We\'re' : `${first(visit.man.name)} is`} with you ${day(new Date(visit.v.start))} at ${hour(new Date(visit.v.start))}.`] as const : meets ? [take(meets.c), 'What time did we say?', `${cap(day(new Date(meets.a.startTime)))} at ${hour(new Date(meets.a.startTime))}. See you then.`] as const : [calm(), 'Is anybody there on Sunday?', open ? `Of course, from ${door(open[0])} to ${door(open[1])}.` : 'Of course. What do you need?'] as const;
  const caller = calm(), late = calm(), debtor = bill?.c, owe = t.owe ?? 'How much do I still owe you?';

  const talk = (when_: number, place: string, way: string, channel: string, c: Contact | undefined, asks: string, smart: string, more: Partial<Hour> & { extra?: Order[][] } = {}): Hour[] => { if (!c) return []; const { extra = [], ...rest } = more; return [{ at: when_, say: `${place} ${way} from ${c.firstName}.`, did: quoted(smart), path: CHAT, does: [['message.talk', { who: name(c), channel, lines: `> ${asks}` }], ['message.talk', { who: name(c), channel, lines: smart }], ...extra], part: true, talk: { who: c.id, asks: quoted(asks), smart: quoted(smart) }, again: ['message.read', { who: name(c) }], ...rest }]; };
  const call = (when_: number, place: string, c: Contact, [asks, smart, reply]: readonly [string, string, string], end: string, back: () => void, list: string, part: boolean): Hour => ({ at: when_, say: `${place} The phone rings.`, did: quoted(smart), path: '/', does: [], part, talk: { who: c.id, asks: quoted(asks), smart: quoted(smart) }, ring: { id: c.id, about: `${c.firstName} called: ${asks}`, did: [list], lines: [{ who: 'caller', text: asks }, { who: 'us', text: smart }, { who: 'caller', text: reply }, { who: 'us', text: end }] }, after: back, again: ['message.read', { who: name(c) }] });
  const todo = (c: Contact, asks: string) => S().addTask({ title: `${name(c)}: ${asks.replace(/[.!]$/, '')}`, contactId: c.id, assigneeId: office.id, dueDate: new Date(now).toISOString(), priority: 'high' }), list = T ? `On ${T}'s list` : 'On your list';
  const four = [caller, asker, debtor, mailer].filter(Boolean).length;
  return [
    { at: at(7), say: 'Good morning.', did: field ? 'Everyone\'s day is set.' : 'You see where everything stands.', path: field ? FIELD : '/opportunities', does: [field ? ['field.day', { when: 'today' }] : ['board.open', { which: b.name }]] },
    call(at(10, 20), t.call[0], caller, [t.call[1], t.call[2], t.call[3]], 'Good. You\'ll get a text in a minute.', () => { todo(caller, t.call[1]); S().write(caller.id, `Hi ${caller.firstName}, thanks for calling. ${T || 'We'} will call you back today with everything.`, { channel: 'sms', auto: 'AI on the phone' }); }, list, true),
    ...talk(at(12, 30), 'You\'re driving.', 'A WhatsApp', 'whatsapp', asker, when, says),
    ...(bill ? talk(at(14, 45), t.there ?? 'You\'re with a customer.', 'A text', 'text', debtor, owe, `${usd(bill.due)}. You can pay right here.`, { extra: [[['invoice.paid', { who: name(debtor) }], ['invoice.open', { who: name(debtor) }]]], did: `${debtor!.firstName} just paid.`, talk: { who: debtor!.id, asks: quoted(owe), smart: quoted(`${usd(bill.due)}. You can pay right here.`), ends: true } }) : []),
    ...talk(at(17), 'You\'re in traffic.', 'An email', 'email', mailer, fits ? t.mail[0] : ANY.mail[0], mail),
    { at: at(18, 30), say: `You're home. ${cap(['no', 'one', 'two', 'three', 'four'][four])} people wanted you today.`, did: 'All of them have an answer.', path: CHAT, does: [['message.read', { who: name(mailer) }]], before: () => useStore.setState((x) => ({ conversations: x.conversations.map((v) => (v.unread ? { ...v, unread: false } : v)) })), again: ['message.read', { who: name(mailer) }] },
    call(at(23, 10), 'You sleep.', late, t.night, field && men.length > 1 ? `Good. I'm calling ${first(men[0].name)} right now.` : 'Good. You\'ll hear from us first thing in the morning.', () => { todo(late, t.night[0]); }, field && men.length > 1 ? `${first(men[0].name)} knows` : list, false)];
}

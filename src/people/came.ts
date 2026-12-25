/**
 * What came of a call: the hour in the calendar, the text that went out, the bill that got paid, the to-do. Out of what really stands
 * there now, never out of what was said. The piece shows it the moment he hangs up (BigCall.tsx), and the voice comes back with it and
 * with one good next thing (src/assistant/calls.ts).
 */
import type { ID } from '@/types';
import { spoken } from '@/store/base';
import { useStore } from '@/store/useStore';
import { noName } from '@/utils';
import type { LiveCall } from './call';

type Store = ReturnType<typeof useStore.getState>;
export type Kind = 'when' | 'yes' | 'paid' | 'price' | 'text' | 'todo' | 'card' | 'new' | 'paper';
export interface Came {
  key: string;
  kind: Kind;
  /** One line, big. */
  words: string;
  /** The piece where it stands, and whose. */
  piece?: string;
  args?: Record<string, unknown>;
}
const cap = (x: string) => (x ? x[0].toUpperCase() + x.slice(1) : x);
const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const two = (n: number) => String(n).padStart(2, '0');
const day = (t: string) => { const d = new Date(t); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };

/** The most important first. A moment after the call there can be more: he pays, he answers. */
export function cameOf(c: LiveCall & { callId?: ID }, s: Store): Came[] {
  const id = c.contactId, out: Came[] = [];
  const since = (x?: string) => !!x && +new Date(x) >= c.at - 400;
  const add = (x: Came) => { if (!out.some((y) => y.key === x.key)) out.push(x); };
  const who = s.contacts.find((x) => x.id === id);
  const talks = new Set(s.conversations.filter((x) => x.contactId === id).map((x) => x.id));

  const visit = c.booked ? s.appointments.find((x) => x.contactId === id && x.status !== 'cancelled' && +new Date(x.startTime) === c.booked) : undefined;
  if (visit) add({ key: 'when', kind: 'when', words: cap(spoken(visit.startTime)), piece: 'day', args: { who: id, when: day(visit.startTime) } });
  const drive = !visit && c.booked ? s.visits.find((x) => +new Date(x.start) === c.booked && s.jobs.some((j) => j.id === x.jobId && j.contactId === id)) : undefined; if (drive) add({ key: 'when', kind: 'when', words: cap(spoken(drive.start)), piece: 'day', args: { who: id, when: day(drive.start) } });
  const ask = s.calls.find((x) => x.id === c.callId)?.ask;
  if (ask) add({ key: 'yes', kind: 'yes', words: ask.words });
  for (const v of s.invoices) if (v.contactId === id && v.status === 'paid' && since(v.paidAt)) add({ key: `paid${v.id}`, kind: 'paid', words: `Paid, ${money(v.total)}`, piece: 'invoice.card', args: { who: id } });
  for (const e of s.estimates) if (e.contactId === id && (e.status === 'accepted' || e.status === 'invoiced') && since(e.acceptedAt)) add({ key: `price${e.id}`, kind: 'price', words: `Yes to ${money(e.total)}`, piece: 'estimate.card', args: { who: id } });

  const l = s.messages.filter((m) => talks.has(m.conversationId) && since(m.createdAt) && !m.event && !m.draft && m.channel !== 'call');
  const paper = l.find((m) => m.paper), text = [...l].reverse().find((m) => m.direction === 'outbound');
  const his = text ? l.slice(l.indexOf(text) + 1).find((m) => m.direction === 'inbound') : undefined;
  const at = (ch: string) => (ch === 'whatsapp' ? 'whatsapp' : ch === 'email' ? 'email' : 'talk');
  if (paper?.paper) add({ key: 'paper', kind: 'paper', words: `The new ${paper.paper.thing.toLowerCase()} came`, piece: 'talk', args: { who: id } });
  if (his) add({ key: 'text', kind: 'text', words: his.body.length < 23 ? `"${his.body}"` : `${who && !noName(who) ? who.firstName : 'The customer'} answered`, piece: at(his.channel), args: { who: id } });
  else if (text) add({ key: 'text', kind: 'text', words: 'The text is out', piece: at(text.channel), args: { who: id } });

  const t = s.tasks.find((x) => x.contactId === id && x.status === 'open' && since(x.createdAt));
  if (t) {
    const u = s.users.find((x) => x.id === t.assigneeId)?.name.split(' ')[0];
    const calls = c.did.some((d) => /call back|on top/i.test(d));
    add({ key: 'todo', kind: 'todo', words: calls && u ? `${u} calls back` : u ? `On ${u}'s list` : 'On the list', piece: 'tasks', args: u ? { who: u } : {} });
  }
  if (c.did.some((d) => /on the board/i.test(d)) && s.opportunities.some((x) => x.contactId === id)) add({ key: 'card', kind: 'card', words: 'On your board', piece: 'deal.card', args: { who: id } });
  if (who && !noName(who) && who.lastName && since(who.createdAt)) add({ key: 'new', kind: 'new', words: `${who.firstName} ${who.lastName}`, piece: 'contact.card', args: { who: id } });
  return out;
}

/** How the call went, in one word: that decides what she says when she comes back. */
export type How = 'nothing' | 'missed' | 'danger' | 'angry' | 'booked' | 'wants' | 'person' | 'cut' | 'said';
export function howOf(c: LiveCall): How {
  const side = c.way === 'in' ? 'caller' : 'us', his = c.lines.filter((l) => l.who === side).length;
  if (c.ended === 'nobody') return 'missed';
  if (c.desk?.said911) return 'danger';
  if (!c.lines.length || !his) return 'nothing';
  if (c.desk?.sorry) return 'angry';
  if (c.booked) return 'booked';
  if (c.desk?.ask) return 'wants';
  if (c.desk?.person || c.desk?.back) return 'person';
  return c.way === 'in' && c.by === 'ai' && c.desk && !c.desk.answered && his < 3 ? 'cut' : 'said';
}

type Last = LiveCall & { summary: string; callId?: ID };
/** What she asks next, one thing, and the command behind a yes. In the order of what fits best; what was asked once isn't asked again. */
const NEXT: Record<How, [ask: string, yes: string][]> = {
  nothing: [['Should a customer call instead, and he only listens?', 'call.comes-in answered ai']],
  missed: [['How many calls does he miss in a week, just about?', ''], ['Should she pick up instead, whenever nobody can?', 'phone.rules'], ['Does he want to hear the same call with her picking up?', 'call.again']],
  danger: [['Who has to know first by him when something like that comes in?', '']],
  angry: [['Is that how his people would handle it?', ''], ['Does he want to see what that customer reads now?', 'customer.phone']],
  booked: [['Who picks up by him when everybody is busy?', ''], ['Does he want to hear how she handles an angry one?', 'call.again how angry'], ['Should a reminder go out the day before, by itself?', 'automation'], ['What do his customers ask the most on the phone?', '']],
  wants: [['Should he say yes to that? One press, and the customer knows it.', '']],
  person: [['Who should get those calls by him?', 'phone.rules']],
  cut: [['Does he want to try it once more?', 'call.again plays himself'], ['Should a customer call instead, and he only listens?', 'call.comes-in answered ai']],
  said: [['What do his customers ask the most on the phone?', ''], ['Does he want to hear how she handles an angry one?', 'call.again how angry']],
};
const asked = { of: -1, l: new Set<string>() };
/** One good next thing. */
export function nextAfter(c: LiveCall, s: Store): [ask: string, yes: string] {
  if (asked.of !== s.visitor) { asked.of = s.visitor; asked.l.clear(); }
  const l = NEXT[howOf(c)].filter((x) => !(c.mood && /angry/.test(x[1])) && !(c.by === 'you' && /^Who picks up|angry one/.test(x[0]))), x = l.find((y) => !asked.l.has(y[0])) ?? l[l.length - 1] ?? NEXT.said[0]; asked.l.add(x[0]); return x;
}
/** He wrote as his own customer, and it's handled: what she says to it, once. */
export function wroteBack(c: LiveCall, channel: string, s: Store): string {
  const came = cameOf(c, s).filter((x) => x.kind !== 'text' && x.kind !== 'new').map((x) => (x.kind === 'when' ? `${x.words} is in the calendar` : x.words)), who = channel === 'sms' ? 'his AI answered' : 'his office answered', how = channel === 'sms' ? 'text' : channel === 'email' ? 'email' : 'WhatsApp';
  const l: [string, string][] = [['Who answers his texts when he\'s on a job?', ''], ['Does he want to try the same thing on the phone?', 'call.comes-in himself'], ['What do people write him the most?', '']]; if (asked.of !== s.visitor) { asked.of = s.visitor; asked.l.clear(); }
  const [ask] = l.find((x) => !asked.l.has(x[0])) ?? l[2]; asked.l.add(ask);
  return `He wrote as his own customer by ${how}, and ${who}. It's handled, and it stands on the screen${came.length ? `: ${came.join('; ')}` : ''}. He's himself again. Say in ONE short sentence what came of it, out of that and nothing else, the way one says "See? He's in your calendar already." Then ONE short question, in your own words: ${ask} Then wait. Don't read the texts to him.`;
}
/** She's herself again. `what` stands in her memory, `rule` is what she says first. */
export function comeBack(c: Last, s: Store): { what: string; rule: string } {
  const p = s.contacts.find((x) => x.id === c.contactId), name = p && !noName(p) ? `${p.firstName} ${p.lastName}`.trim() : 'the customer', her = c.by === 'ai';
  const part = c.guest ? 'He played his own customer and called his business, your phone AI picked up' : c.by === 'you' ? `He talked to ${name} himself` : `He listened to a call of ${name}`;
  const talk = c.lines.slice(-14).map((x) => `${x.who === 'us' ? (her ? 'phone AI' : c.by === 'you' ? 'he' : 'the office') : c.guest ? 'he, as the customer' : name}: "${x.text}"`).join(' ').slice(-900);
  const came = cameOf(c, s).map((x) => (x.kind === 'when' ? `${x.words} is in the calendar` : x.words)), stands = (came.length ? came.join('; ') : c.summary || 'nothing').replace(/\.$/, ''), how = howOf(c), what = `${part}. ${talk} On the screen now: ${stands}.`;
  if (c.out) return { what: `${what} Then he stopped being the customer and spoke to you.`, rule: `${part}. ${talk}\nIn the middle of it he stopped playing and said to you, not to the phone AI: "${c.out}". The call is over and you're yourself again, the helper at the screen. Answer exactly that now, in one or two short sentences, and when something has to happen on the screen for it, hand it over right away. Not a word about the call unless he asked about it.` };
  const [ask] = nextAfter(c, s);
  if (how === 'nothing') return { what: `${part}, and hung up before anything was said.`, rule: `${part}, and he hung up before anything was said. That's fine, no word about a mistake. You're yourself again. In one short friendly sentence ask: ${ask}` };
  return { what, rule: `${part}. ${talk}\nThe call is over. You're yourself again, the helper at the screen, not ${c.guest || her ? 'that phone AI' : 'somebody on the phone'}, and you know every word of it. What came of it stands on the screen right now: ${stands}.\nSay in ONE short sentence what ${c.by === 'you' ? 'was written down by itself' : 'she did for him while they talked'}, out of that and nothing else, the way one says "See? He's in your calendar, and the text is out." Then ONE short question, in your own words: ${ask} Then wait. Don't greet him, don't retell the call, no list.` };
}

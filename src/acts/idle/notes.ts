/** ACT 0: what flies, and what it is in the real Kleegr. Nobody real wrote or owes anything; the people are the demo's own. When the act is over nothing of it is left. */
import type { Appointment, Channel, Contact, Conversation, Invoice, Message } from '@/types';
import type { Row } from '@/modules/conversations/more/inbox';
import { useStore, type StoreState } from '@/store/useStore';

export interface Note { key: string; /** What the inbox calls it. */ ch: Channel; words: string; /** Seconds of a voice note. */ voice?: number; /** What Kleegr writes back. */ back: string }
/** One Tuesday morning in a store with four locations. In the order they come. */
export const NOTES: Note[] = [
  { key: 'n0', ch: 'sms', words: 'Where\u2019s my order?', back: 'On the truck. Thursday, 10 to 2.' }, { key: 'n1', ch: 'email', words: 'Do you have it in gray?', back: 'Yes, 4 left. Should I hold one?' }, { key: 'n2', ch: 'call', words: 'Missed call', back: 'Sorry I missed you. How can I help?' },
  { key: 'n3', ch: 'webchat', words: 'Are you open?', back: 'Yes, until 8 tonight.' }, { key: 'n4', ch: 'whatsapp', words: '0:42', voice: 42, back: 'Got it. I put it on your order.' }, { key: 'n5', ch: 'whatsapp', words: 'Can I pick up today?', back: 'Yes. It\u2019s ready at 4.' },
];
/** A construction company: what hangs on what. Each one a day after the other. */
export const TEXT = { key: 'text', words: 'Concrete comes Tuesday' }, DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
export const TRADES = [{ key: 't0', name: 'Concrete', at: 8, c: '#6d3df5' }, { key: 't1', name: 'Framing', at: 9, c: '#4f7cf7' }, { key: 't2', name: 'Plumber', at: 10, c: '#1597c9' }, { key: 't3', name: 'Inspection', at: 11, c: '#d4537e' }];
/** Finished jobs. One of them nobody billed. */
export const JOBS = ['Main Street', 'Oak Lane', 'Route 45', 'Hill Road', 'Elm Street', 'Lake Drive', 'Park Ave', 'Mill Road'], FORGOTTEN = 4, SUM = 18400;

const MARK = 'idle_', S = useStore.getState, mine = (x: { id: string }) => x.id.startsWith(MARK);
/** Who writes: customers nobody talks with yet, each one once. */
const people = (n: number): Contact[] => { const s = S(), talks = new Set(s.conversations.filter((c) => !mine(c)).map((c) => c.contactId)), named = s.contacts.filter((c) => c.firstName && c.lastName), l = named.filter((c) => !talks.has(c.id)); return (l.length >= n ? l : [...l, ...named.filter((c) => !l.includes(c))]).slice(0, n); };
export interface Letter { talk: Conversation; contact: Contact; message: Message; row: Row; back: string }
/** All of them as the inbox knows them, one second apart, the last one the newest. */
export function letters(round = 0): Letter[] {
  const who = people(NOTES.length), now = Date.now(); if (!who.length) return [];
  return NOTES.map((n, i) => {
    const contact = who[i % who.length], id = `${MARK}${round}_${i}`, at = new Date(now + (i - NOTES.length) * 1000).toISOString(), message: Message = { id: `${id}_m`, conversationId: id, direction: 'inbound', channel: n.ch, body: n.voice ? 'Voice note' : n.words, createdAt: at, ...(n.voice ? { voice: n.voice } : {}) };
    const talk: Conversation = { id, contactId: contact.id, channel: n.ch, unread: true, starred: false, lastMessageAt: at, assignedTo: contact.ownerId, messageIds: [message.id] }; return { talk, contact, message, back: n.back, row: { talk, contact, last: message, said: message, fresh: 1 } };
  });
}
/** What stood there before, to put it back exactly. Written in directly: no automation starts because of it, no bell rings, nothing goes on behind the scene. */
type Lists = 'conversations' | 'messages' | 'appointments' | 'invoices'; const was: Partial<Pick<StoreState, Lists>> = {};
const puts = (x: Partial<Pick<StoreState, Lists>>) => { const s = S(); (Object.keys(x) as Lists[]).forEach((k) => { if (!was[k]) Object.assign(was, { [k]: s[k] }); }); useStore.setState(x); };
/** The messages stand in the real Kleegr. */
export function lands(l: Letter[]): void { const s = S(), has = new Set(s.conversations.map((c) => c.id)), add = l.filter((x) => !has.has(x.talk.id)); if (add.length) puts({ conversations: [...add.map((x) => x.talk).reverse(), ...s.conversations], messages: [...s.messages, ...add.map((x) => x.message)] }); }
/** This one has its answer. */
export function answered(x: Letter): void { const s = S(), id = `${x.talk.id}_a`; if (!s.conversations.some((c) => c.id === x.talk.id) || s.messages.some((m) => m.id === id)) return; const m: Message = { id, conversationId: x.talk.id, direction: 'outbound', channel: x.talk.channel === 'call' ? 'sms' : x.talk.channel, body: x.back, createdAt: new Date().toISOString(), status: 'delivered', auto: s.chatAgents[0]?.name ?? 'AI' }; puts({ messages: [...s.messages, m], conversations: s.conversations.map((c) => (c.id === x.talk.id ? { ...c, unread: false, messageIds: [...c.messageIds, id] } : c)) }); }
/** Only the days of this one job on the calendar, each `late` days after where it began. Monday to Friday of the week the calendar opens with. */
export function week(late: number): void {
  const s = S(), cal = s.calendars, who = people(TRADES.length), d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); if (!cal.length || !who.length) return;
  puts({ appointments: TRADES.map((t, i): Appointment => { const a = new Date(d); a.setDate(a.getDate() + 1 + i + late); a.setHours(t.at); return { id: `${MARK}${t.key}`, calendarId: cal[i % cal.length].id, contactId: who[i % who.length].id, title: t.name, startTime: a.toISOString(), endTime: new Date(+a + 3 * 3_600_000).toISOString(), status: 'confirmed', userId: s.users[i % s.users.length]?.id }; }) });
}
export const BILL = `${MARK}bill`;
/** The bill nobody wrote, on top of all the others. */
export function bills(paid: boolean): void {
  const s = S(), who = people(1)[0], now = Date.now(), at = new Date(now).toISOString(); if (!who) return; const v: Invoice = { id: BILL, number: 'INV-1090', name: JOBS[FORGOTTEN], contactId: who.id, status: paid ? 'paid' : 'sent', issuedAt: at, sentAt: at, dueAt: new Date(now + 14 * 86_400_000).toISOString(), lineItems: [{ productId: '', name: JOBS[FORGOTTEN], qty: 1, unitPrice: SUM }], subtotal: SUM, tax: 0, total: SUM, ...(paid ? { paidAt: at, paidBy: 'card' as const, payments: [{ amount: SUM, how: 'card' as const, id: `${BILL}_p`, at }] } : {}) };
  puts({ invoices: [v, ...s.invoices.filter((x) => !mine(x))] });
}
/** Nothing of it was ever there. Whoever comes finds his Kleegr as it was, and what came in between stays. */
export function gone(): void {
  const s = S(), back: Partial<Record<Lists, unknown[]>> = {}; const keep = <T extends { id: string }>(k: Lists, now: T[], before: T[] | undefined, own: (x: T) => boolean) => { if (!before) return; const l = now.filter((x) => !own(x)); back[k] = l.length === before.length && l.every((x, i) => x === before[i]) ? before : l; };
  keep('conversations', s.conversations, was.conversations, mine); keep('messages', s.messages, was.messages, (m) => m.conversationId.startsWith(MARK)); keep('invoices', s.invoices, was.invoices, mine); if (was.appointments) back.appointments = was.appointments;
  if (Object.keys(back).length) useStore.setState(back as Partial<StoreState>); (Object.keys(was) as Lists[]).forEach((k) => delete was[k]);
}

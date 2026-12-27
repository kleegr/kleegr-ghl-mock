/** ACT 0: the messages that fly in. Nobody real wrote them; the people are the demo's own. They land in the real inbox, and when the act is over nothing of them is left. */
import type { Channel, Contact, Conversation, Message } from '@/types';
import type { Row } from '@/modules/conversations/more/inbox';
import { useStore } from '@/store/useStore';

export interface Note { /** What the inbox calls it. */ ch: Channel; words: string; /** Seconds of a voice note. */ voice?: number }
/** In the order they come. The last one is the one that stands open at the end. */
export const NOTES: Note[] = [
  { ch: 'whatsapp', words: 'Are you open?' }, { ch: 'sms', words: 'How much is it?' }, { ch: 'call', words: 'Missed call' }, { ch: 'email', words: 'Can I get a price?' }, { ch: 'webchat', words: 'Hello? Anybody there?' },
  { ch: 'whatsapp', words: '0:42', voice: 42 }, { ch: 'sms', words: 'Did you get my text?' }, { ch: 'email', words: 'Where\u2019s my order?' }, { ch: 'call', words: 'Missed call' }, { ch: 'whatsapp', words: 'Can you come Tuesday?' },
];
/** These come by themselves while the real Kleegr stands there. */
export const MORE: Note[] = [{ ch: 'sms', words: 'Are you still there?' }, { ch: 'whatsapp', words: 'I\u2019ll take two' }];
export const ALL = [...NOTES, ...MORE];

const MARK = 'idle_', S = useStore.getState;
/** Who writes: customers nobody talks with yet, each one once. */
const people = (): Contact[] => { const s = S(), talks = new Set(s.conversations.filter((c) => !c.id.startsWith(MARK)).map((c) => c.contactId)), l = s.contacts.filter((c) => c.firstName && c.lastName && !talks.has(c.id)); return l.length >= ALL.length ? l : [...l, ...s.contacts.filter((c) => c.firstName && c.lastName && !l.includes(c))]; };
export interface Letter { talk: Conversation; contact: Contact; message: Message; row: Row }
/** All of them as the inbox knows them, one second apart, the last one the newest. */
export function letters(round: number): Letter[] {
  const who = people(), now = Date.now(); if (!who.length) return [];
  return ALL.map((n, i) => {
    const contact = who[i % who.length], id = `${MARK}${round}_${i}`, at = new Date(now + (i - ALL.length) * 1000).toISOString(), message: Message = { id: `${id}_m`, conversationId: id, direction: 'inbound', channel: n.ch, body: n.voice ? 'Voice note' : n.words, createdAt: at, ...(n.voice ? { voice: n.voice } : {}) };
    const talk: Conversation = { id, contactId: contact.id, channel: n.ch, unread: true, starred: false, lastMessageAt: at, assignedTo: contact.ownerId, messageIds: [message.id] }; return { talk, contact, message, row: { talk, contact, last: message, said: message, fresh: 1 } };
  });
}
/** What stood there before, to put it back exactly. */
let was: { conversations: Conversation[]; messages: Message[] } | null = null;
/** They stand in the real Kleegr now. Written in directly: no automation answers them, no bell rings, nothing goes on behind the scene. */
export function lands(l: Letter[]): void { const s = S(), has = new Set(s.conversations.map((c) => c.id)), add = l.filter((x) => !has.has(x.talk.id)); if (!add.length) return; was ??= { conversations: s.conversations, messages: s.messages }; const at = new Date().toISOString(); useStore.setState({ conversations: [...add.map((x) => (l.length < 3 ? { ...x.talk, lastMessageAt: at } : x.talk)).reverse(), ...s.conversations], messages: [...s.messages, ...add.map((x) => (l.length < 3 ? { ...x.message, createdAt: at } : x.message))] }); }
/** Nothing of it was ever there. Whoever comes finds his Kleegr as it was. */
export function gone(): void {
  const s = S(); if (!s.conversations.some((c) => c.id.startsWith(MARK))) { was = null; return; } const mine = (id: string) => id.startsWith(MARK), conversations = s.conversations.filter((c) => !mine(c.id)), messages = s.messages.filter((m) => !mine(m.conversationId)), same = <T,>(a: T[], b?: T[]) => !!b && a.length === b.length && a.every((x, i) => x === b[i]);
  useStore.setState({ conversations: same(conversations, was?.conversations) ? was!.conversations : conversations, messages: same(messages, was?.messages) ? was!.messages : messages }); was = null;
}

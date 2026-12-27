/**
 * What one can do in the WhatsApp app and nowhere else: a face under a message, a star, passing on, a group.
 * The talks themselves are the ones of the inbox: a word written here stands in Conversations too, and the
 * other way round.
 */
import type { Channel, Conversation, ID, Message, WaNote } from '@/types';
import { newId, nowIso, replace, type Get, type Set } from './base';

export interface WaSlice {
  /** Writes in this very chat, a group too. */
  waSay: (conversationId: ID, words: string, o?: { voice?: number; replyTo?: ID; files?: string[]; forwarded?: boolean; ref?: Message['ref'] }) => Message | undefined;
  /** Somebody of a group writes. */
  waHear: (conversationId: ID, from: string, words: string, o?: { replyTo?: ID; voice?: number }) => Message | undefined;
  /** The chat with this customer, opened new when there is none. */
  waChatWith: (contactId: ID, /** Nothing said = WhatsApp. */ channel?: Channel) => ID;
  waGroup: (name: string, members: string[]) => ID;
  /** The same face twice takes it off again. */
  react: (messageId: ID, emoji: string, by?: string) => void;
  markMessage: (messageId: ID, patch: Pick<Partial<Message>, 'starred' | 'pinned' | 'tags'>) => void;
  editMessage: (messageId: ID, words: string) => void;
  /** all = taken back for everybody: it says so in its place. Otherwise it's only gone here. */
  dropMessages: (ids: ID[], all?: boolean) => void;
  markChat: (conversationId: ID, patch: Pick<Partial<Conversation>, 'pinned' | 'muted' | 'archived' | 'favorite' | 'unread' | 'group'>) => void;
  waClear: (conversationId: ID) => void;
  /** Passes messages on, to chats that are there and to people without one. Gives back how many chats got it. */
  passOn: (ids: ID[], to: { chats?: ID[]; people?: ID[] }, plain?: boolean) => number;

  addNote: (n: Omit<WaNote, 'id' | 'at'> & { at?: string }) => WaNote;
  changeNote: (id: ID, patch: Partial<WaNote>) => void;
}

export const waSlice = (set: Set, get: Get): WaSlice => {
  const post = (conversationId: ID, m: Omit<Message, 'id' | 'conversationId' | 'createdAt' | 'channel'>): Message | undefined => {
    if (!get().conversations.some((c) => c.id === conversationId)) return undefined;
    const msg: Message = { ...m, channel: 'whatsapp', id: newId('msg'), conversationId, createdAt: nowIso() };
    set((s) => ({ messages: [...s.messages, msg], conversations: s.conversations.map((c) => (c.id === conversationId ? { ...c, channel: 'whatsapp', messageIds: [...c.messageIds, msg.id], lastMessageAt: msg.createdAt, unread: m.direction === 'inbound', archived: undefined } : c)), contacts: s.contacts.map((c) => (c.id === s.conversations.find((x) => x.id === conversationId)?.contactId ? { ...c, lastActivityAt: msg.createdAt } : c)) }));
    return msg;
  };
  const me = () => get().users.find((u) => u.isCurrentUser)?.id;
  const change = (id: ID, f: (m: Message) => Partial<Message>) => set((s) => ({ messages: s.messages.map((m) => (m.id === id ? { ...m, ...f(m) } : m)) }));
  const open = (c: Pick<Conversation, 'contactId' | 'group'> & { channel?: Channel }): ID => { const id = newId('conv'); set((s) => ({ conversations: [{ id, channel: 'whatsapp', unread: false, lastMessageAt: nowIso(), assignedTo: me(), messageIds: [], ...c }, ...s.conversations] })); return id; };
  return {
    waSay: (id, words, o = {}) => (words.trim() || o.files?.length ? post(id, { direction: 'outbound', body: words.trim(), status: 'delivered', by: me(), voice: o.voice, replyTo: o.replyTo, attachments: o.files?.length ? o.files : undefined, forwarded: o.forwarded || undefined, ref: o.ref }) : undefined),
    waHear: (id, from, words, o = {}) => post(id, { direction: 'inbound', body: words, from, replyTo: o.replyTo, voice: o.voice }),
    waChatWith: (contactId, channel) => { const l = get().conversations.filter((c) => c.contactId === contactId && !c.group), wa = (c: Conversation) => (c.channel === 'whatsapp' ? 1 : 0); return l.sort((a, b) => wa(b) - wa(a) || +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0]?.id ?? open({ contactId, ...(channel ? { channel } : {}) }); },
    waGroup: (name, members) => open({ contactId: newId('group'), group: { name: name.trim() || 'New group', members } }),
    react: (id, emoji, by = 'me') => change(id, (m) => { const l = m.reactions ?? [], was = l.find((r) => r.by === by), rest = l.filter((r) => r.by !== by); return { reactions: was?.emoji === emoji ? rest : [...rest, { emoji, by }] }; }),
    markMessage: (id, patch) => change(id, () => patch),
    editMessage: (id, words) => { if (words.trim()) change(id, () => ({ body: words.trim(), edited: true })); },
    dropMessages: (ids, all) => set((s) => (all
      ? { messages: s.messages.map((m) => (ids.includes(m.id) ? { ...m, deleted: true, body: 'This message was deleted', voice: undefined, attachments: undefined, reactions: undefined, starred: undefined, pinned: undefined, replyTo: undefined, tags: undefined, ref: undefined } : m)) }
      : { messages: s.messages.filter((m) => !ids.includes(m.id)), conversations: s.conversations.map((c) => (c.messageIds.some((x) => ids.includes(x)) ? { ...c, messageIds: c.messageIds.filter((x) => !ids.includes(x)) } : c)) })),
    markChat: (id, patch) => set((s) => ({ conversations: replace(s.conversations, id, patch) })),
    waClear: (id) => set((s) => { const gone = (m: Message) => m.conversationId === id && m.channel === 'whatsapp'; return { messages: s.messages.filter((m) => !gone(m)), conversations: s.conversations.map((c) => (c.id === id ? { ...c, messageIds: c.messageIds.filter((x) => !s.messages.some((m) => m.id === x && gone(m))) } : c)) }; }),
    passOn: (ids, to, plain) => {
      const l = ids.map((id) => get().messages.find((m) => m.id === id)).filter((m): m is Message => !!m && !m.deleted), chats = Array.from(new Set([...(to.chats ?? []), ...(to.people ?? []).map((p) => get().waChatWith(p))]));
      for (const c of chats) for (const m of l) post(c, { direction: 'outbound', body: m.body, status: 'delivered', by: me(), voice: m.voice, attachments: m.attachments, forwarded: plain ? undefined : true }); return l.length ? chats.length : 0;
    },
    addNote: (n) => { const x: WaNote = { at: nowIso(), ...n, id: newId('wn') }; set((s) => ({ waNotes: [...s.waNotes, x] })); return x; },
    changeNote: (id, patch) => set((s) => ({ waNotes: replace(s.waNotes, id, patch) })),
  };
};

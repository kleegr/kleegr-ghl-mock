/** The chats as WhatsApp shows them: only what was written there, the newest on top. */
import { useMemo } from 'react';
import type { Call, Contact, Conversation, ID, Message, User } from '@/types';
import { useStore } from '@/store/useStore';
import { fullName } from '@/utils';
import { isPhoto } from '@/channels/isPhoto';

export interface Row { c: Conversation; who?: Contact; name: string; last?: Message; at: string; unread: number }
type Talks = { conversations: Conversation[]; messages: Message[]; contacts: Contact[]; calls: Call[] };

/** What stands in a WhatsApp chat: its messages, and the calls that came through WhatsApp. */
export const shown = (m: Message, calls: Map<ID, Call>) => !m.draft && !m.event && (m.channel === 'whatsapp' || (m.channel === 'call' && !!m.callId && !!calls.get(m.callId)?.wa));
export const nameOfChat = (c: Conversation, who?: Contact) => c.group?.name ?? (who ? fullName(who).trim() || who.phone : 'Somebody');

export function rowsOf(s: Talks): Row[] {
  const people = new Map(s.contacts.map((c) => [c.id, c])), calls = new Map(s.calls.map((c) => [c.id, c])), by = new Map<ID, Message[]>(), later = new Map<ID, string>();
  for (const m of s.messages) { if (shown(m, calls)) { const l = by.get(m.conversationId); if (l) l.push(m); else by.set(m.conversationId, [m]); } else if (!m.draft && !m.event) { if ((later.get(m.conversationId) ?? '') < m.createdAt) later.set(m.conversationId, m.createdAt); } }
  return s.conversations.flatMap((c) => {
    const l = by.get(c.id) ?? []; if (!l.some((m) => m.channel === 'whatsapp') && c.channel !== 'whatsapp') return [];
    const last = l.reduce<Message | undefined>((a, m) => (!a || m.createdAt >= a.createdAt ? m : a), undefined), who = people.get(c.contactId); if (!who && !c.group) return [];
    // unread here means: the last word is his, on WhatsApp, and nobody has opened it
    let unread = 0; if (c.unread && last?.direction === 'inbound' && (later.get(c.id) ?? '') <= last.createdAt) for (let i = l.length - 1; i >= 0 && l[i].direction === 'inbound'; i--) unread++;
    return [{ c, who, name: nameOfChat(c, who), last, at: last?.createdAt ?? c.lastMessageAt, unread }];
  }).sort((a, b) => Number(!!b.c.pinned) - Number(!!a.c.pinned) || +new Date(b.at) - +new Date(a.at));
}
export function useRows(): Row[] {
  const conversations = useStore((s) => s.conversations), messages = useStore((s) => s.messages), contacts = useStore((s) => s.contacts), calls = useStore((s) => s.calls);
  return useMemo(() => rowsOf({ conversations, messages, contacts, calls }), [conversations, messages, contacts, calls]);
}
export function useChat(id: ID | null): Message[] {
  const messages = useStore((s) => s.messages), calls = useStore((s) => s.calls);
  return useMemo(() => { const by = new Map(calls.map((c) => [c.id, c])); return id ? messages.filter((m) => m.conversationId === id && shown(m, by)).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)) : []; }, [messages, calls, id]);
}
/** Who of the team wrote it. What went out by itself says by what. */
export const writer = (m: Message, users: User[]) => (m.direction !== 'outbound' ? '' : m.auto ? m.auto : users.find((u) => u.id === m.by)?.name ?? '');
/** One line about a message, for the list, the quote and the search. */
export function lineOf(m: Message, calls?: Call[]): string {
  if (m.deleted) return m.direction === 'outbound' ? 'You deleted this message' : 'This message was deleted';
  if (m.channel === 'call') { const c = calls?.find((x) => x.id === m.callId); return c?.direction === 'missed' ? 'Missed voice call' : 'Voice call'; }
  return m.body || (isPhoto(m.attachments?.[0]) ? 'Photo' : m.attachments?.[0]) || '';
}

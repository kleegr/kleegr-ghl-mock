/** What comes in from his WhatsApp number, and the official business line beside it. What doesn't come in stays on the phone. */
import type { Conversation } from '@/types';
import { useStore } from '@/store/useStore';

export type Mode = 'all' | 'one' | 'groups' | 'none';
export const MODES: { id: Mode; name: string; short: string; line: string }[] = [
  { id: 'all', name: 'Everything', short: 'Full (two-way)', line: 'The chats with one person, and the groups' },
  { id: 'one', name: 'Only chats with one person', short: '1:1 only', line: 'The groups stay on the phone' },
  { id: 'groups', name: 'Only the groups', short: 'Groups only', line: 'The chats with one person stay on the phone' },
  { id: 'none', name: 'Nothing, only sending', short: 'Send only', line: 'You write from here, and what comes back stays on the phone' },
];
type S = ReturnType<typeof useStore.getState>;
const val = (s: S, id: string) => s.prefs.find((p) => p.id === id)?.value;
/** The chats that stay on the phone now. */
export const asideOf = (s: S): Conversation[] => { try { return JSON.parse(String(val(s, 'whatsapp.aside') ?? '[]')) as Conversation[]; } catch { return []; } };
export const modeOf = (s: S): Mode => { const one = val(s, 'whatsapp.ones') !== false, g = val(s, 'whatsapp.groups') !== false; return one ? (g ? 'all' : 'one') : g ? 'groups' : 'none'; };
/** Chats with one person that hold nothing but WhatsApp. Where they text or mail too, the chat stays. */
const ones = (s: S) => s.conversations.filter((c) => c.channel === 'whatsapp' && !c.group && !s.messages.some((m) => m.conversationId === c.id && m.channel !== 'whatsapp' && !m.event));
export const counts = (s: S) => ({ ones: s.conversations.filter((c) => c.channel === 'whatsapp' && !c.group).length, groups: s.conversations.filter((c) => c.group).length, aside: asideOf(s).length });
export function setMode(m: Mode): void {
  const s = useStore.getState(), one = m === 'all' || m === 'one', away = asideOf(s);
  s.setPref('whatsapp.groups', m === 'all' || m === 'groups'); s.setPref('whatsapp.ones', one);
  if (one && away.length) { const have = new Set(s.conversations.map((c) => c.id)); useStore.setState({ conversations: [...s.conversations, ...away.filter((c) => !have.has(c.id))] }); s.setPref('whatsapp.aside', '[]'); }
  if (!one) { const l = ones(s); if (l.length) { const off = new Set(l.map((c) => c.id)); useStore.setState({ conversations: s.conversations.filter((c) => !off.has(c.id)) }); s.setPref('whatsapp.aside', JSON.stringify([...away.filter((c) => !off.has(c.id)), ...l])); } }
}
export const modeIn = (w: string): Mode | undefined => (/nothing|none|only send|send only|just send/i.test(w) ? 'none' : /only (the )?groups?|groups? only/i.test(w) ? 'groups' : /one person|one to one|1 ?: ?1|single|only (the )?(chats|people|customers)|no groups?|without (the )?groups?/i.test(w) ? 'one' : /every|all|both|full/i.test(w) ? 'all' : undefined);

/* ── the official line ── */
export interface Official { name: string; number: string; /** Each message stands there once: the scanned number leaves out what comes over the official line. */ once: boolean; /** Which one an answer goes out from. */ from: 'scanned' | 'official' }
export const officialOf = (s: S): Official | null => { try { const v = val(s, 'whatsapp.official'); return v ? (JSON.parse(String(v)) as Official) : null; } catch { return null; } };
export const setOfficial = (x: Official | null) => useStore.getState().setPref('whatsapp.official', x ? JSON.stringify(x) : '');
export const freshOfficial = (s: S): Official => ({ name: s.account.name, number: s.phoneNumbers.find((x) => /whats/i.test(x.label))?.number ?? s.phoneNumbers[0]?.number ?? s.account.phone ?? '', once: true, from: 'scanned' });
/** Texts that may go out when a customer hasn't written for a day. */
export const APPROVED = (biz: string): [string, string][] => [['Your visit', `Hi {name}, this is ${biz}. A reminder of your appointment tomorrow. Reply 1 if it is good.`], ['Your bill', `Hi {name}, your bill from ${biz} is ready. Here is the link.`], ['We called', `Hi {name}, this is ${biz}. We tried to reach you. When is a good time?`]];

/** Two things that are on or off for one customer: whether the AI answers, and whether we may call on WhatsApp. */
import type { Contact, ID } from '@/types';
import { useStore, type StoreState } from '@/store/useStore';

/** The AI answers everybody, unless somebody took it out of this talk. */
export const aiOn = (s: Pick<StoreState, 'conversations' | 'contacts'>, id: ID) => s.contacts.find((c) => c.id === id)?.customFields.ai_off !== true && !s.conversations.some((v) => v.contactId === id && v.aiOff);
export function aiFor(ids: ID[], on: boolean): void { const who = new Set(ids); useStore.setState((s) => ({ contacts: s.contacts.map((c) => { if (!who.has(c.id)) return c; const { ai_off: _, ...rest } = c.customFields; void _; return { ...c, customFields: on ? rest : { ...rest, ai_off: true } }; }), conversations: s.conversations.map((v) => (who.has(v.contactId) && !v.group ? { ...v, aiOff: on ? undefined : true } : v)) })); }
/** WhatsApp lets a business call only somebody who said yes to it once. */
export const waYes = (c: Pick<Contact, 'customFields'>): '' | 'asked' | 'yes' | 'no' => { const v = String(c.customFields.wa_calls ?? ''); return v === 'yes' || v === 'asked' || v === 'no' ? v : ''; };
export const setWa = (ids: ID[], to: 'asked' | 'yes' | 'no') => { const who = new Set(ids); useStore.setState((s) => ({ contacts: s.contacts.map((c) => (who.has(c.id) ? { ...c, customFields: { ...c.customFields, wa_calls: to } } : c)) })); };
export function askWa(ids: ID[]): void { const s = useStore.getState(); for (const id of ids) { const c = s.contacts.find((x) => x.id === id); if (c && !c.dnd && c.phone) s.write(id, `Hi ${c.firstName || c.lastName}, may we call you here on WhatsApp when something can't wait? Just answer yes.`, { channel: 'whatsapp' }); } setWa(ids, 'asked'); }
/** He answers the question with a yes or a no: it stands on him. */
useStore.subscribe((s, was) => {
  if (s.messages === was.messages || s.messages.length <= was.messages.length || !s.contacts.some((c) => c.customFields.wa_calls === 'asked')) return; const m = s.messages[s.messages.length - 1]; if (!m || m.direction !== 'inbound' || m.channel !== 'whatsapp') return;
  const id = s.conversations.find((v) => v.id === m.conversationId)?.contactId, c = s.contacts.find((x) => x.id === id); if (c?.customFields.wa_calls !== 'asked') return; if (/^\W*(yes|sure|ok|okay|yeah|of course|no problem|fine)\b/i.test(m.body)) setWa([c.id], 'yes'); else if (/^\W*(no|please don'?t|don'?t)\b/i.test(m.body)) setWa([c.id], 'no');
});

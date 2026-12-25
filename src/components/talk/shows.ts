/** What of a talk can be shown alone: the menu behind the two balloons. */
import type { ID, Message } from '@/types';

export interface Show { id: string; label: string; /** Something that happened, not something that was said. */ act?: boolean; /** Only in the menu where the talk has one. */ extra?: boolean }
export const SHOWS: Show[] = [
  { id: 'sms', label: 'SMS' }, { id: 'call', label: 'Call' }, { id: 'whatsapp', label: 'WhatsApp' }, { id: 'email', label: 'Email' }, { id: 'webchat', label: 'Live Chat', extra: true }, { id: 'facebook', label: 'Facebook', extra: true }, { id: 'instagram', label: 'Instagram', extra: true }, { id: 'telegram', label: 'Telegram', extra: true }, { id: 'comment', label: 'Internal Comment' },
  { id: 'contacts', label: 'Contacts', act: true }, { id: 'appointments', label: 'Appointments', act: true }, { id: 'opportunities', label: 'Opportunities', act: true }, { id: 'payments', label: 'Payments', act: true }, { id: 'invoice', label: 'Invoice', act: true }, { id: 'ai', label: 'AI Action Logs', act: true }, { id: 'sla', label: 'SLA', act: true },
];
const EVENT: Record<NonNullable<Message['event']>, string> = { appointment: 'appointments', job: 'appointments', deal: 'opportunities', invoice: 'invoice', estimate: 'invoice', document: 'invoice', review: 'contacts', ticket: 'contacts', form: 'contacts' };

/** What the customer wrote and nobody answered yet: the time for an answer runs on these. */
let kept: { all: Message[]; ids: Set<ID> } | null = null;
const open = (all: Message[]) => {
  if (kept?.all === all) return kept.ids; const ids = new Set<ID>(), l = all.filter((m) => !m.event && !m.draft).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  for (const m of l) { if (m.direction === 'outbound') break; ids.add(m.id); } kept = { all, ids }; return ids;
};
export function showing(m: Message, only: string[], all: Message[], byAi: boolean): boolean {
  if (!only.length) return true; if (byAi && only.includes('ai')) return true; if (only.includes('sla') && open(all).has(m.id)) return true;
  if (m.event) return only.includes(EVENT[m.event]) || (m.event === 'invoice' && only.includes('payments') && /paid|payment/i.test(m.body));
  return only.includes(m.callId ? 'call' : m.channel);
}

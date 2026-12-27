/** What a customer agreed to, when and where: the box on the booking page, the form he filled in, or that he wrote first himself. */
import type { Appointment, Contact } from '@/types';
import type { StoreState } from '@/store/useStore';

export interface Consent { words: string; at: string; where: string; texts: boolean; emails: boolean; /** He took it back since. */ off: string[] }
type S = Pick<StoreState, 'forms' | 'contacts' | 'conversations' | 'messages' | 'account' | 'calendars'>;
export const usualWords = (name: string) => `I agree to get texts and emails about my appointment from ${name}.`;
export function consentOf(s: S, a: Appointment): Consent | undefined {
  const c: Contact | undefined = s.contacts.find((x) => x.id === a.contactId); if (!c || a.blocked) return undefined; const off = [...(c.dnd || c.customFields['dnd Text messages'] === true ? ['texts'] : []), ...(c.dnd || c.customFields['dnd Email'] === true ? ['emails'] : [])], start = +new Date(a.startTime);
  if (a.agreed) return { words: a.agreed.words, at: a.agreed.at, where: `The booking page, ${s.calendars.find((x) => x.id === a.calendarId)?.name ?? 'online'}`, texts: !!c.phone, emails: !!c.email, off };
  const row = s.forms.flatMap((f) => f.rows.filter((r) => r.contactId === c.id && +new Date(r.at) <= Math.max(start, Date.now())).map((r) => ({ f, r }))).sort((x, y) => +new Date(y.r.at) - +new Date(x.r.at))[0];
  if (row) { const box = row.f.fields.find((q) => q.look === 'terms'), has = (re: RegExp) => row.f.fields.some((q) => re.test(q.name) && !!row.r.values[q.id]); return { words: box?.name || usualWords(s.account.name), at: row.r.at, where: `The form "${row.f.name}" on the website`, texts: has(/phone|number/i) || !!c.phone, emails: has(/mail/i) || !!c.email, off }; }
  if (c.source === 'Website') return { words: usualWords(s.account.name), at: a.createdAt && +new Date(a.createdAt) < start ? a.createdAt : c.createdAt, where: 'The form on the website', texts: !!c.phone, emails: !!c.email, off };
  const mine = new Set(s.conversations.filter((x) => x.contactId === c.id && !x.group).map((x) => x.id)), first = s.messages.filter((m) => mine.has(m.conversationId) && !m.event && m.channel !== 'call').sort((x, y) => +new Date(x.createdAt) - +new Date(y.createdAt))[0];
  return first?.direction === 'inbound' && !first.paper ? { words: `Wrote to us first: "${first.body.length > 90 ? `${first.body.slice(0, 86)}...` : first.body}"`, at: first.createdAt, where: first.channel === 'email' ? 'Email' : first.channel === 'whatsapp' ? 'WhatsApp' : first.channel === 'webchat' ? 'The chat on the website' : 'Text message', texts: first.channel !== 'email', emails: first.channel === 'email', off } : undefined;
}

/** The same person twice: one card stays, and everything of the other goes into it. Both numbers stay. */
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';

export function mergeContacts(keep: ID, goes: ID): void {
  const s = useStore.getState(), p = s.contacts.find((c) => c.id === keep), q = s.contacts.find((c) => c.id === goes); if (!p || !q || p === q) return;
  const to = <T extends { contactId?: string }>(l: T[]) => l.map((x) => (x.contactId === goes ? { ...x, contactId: keep } : x)), more = (a: string, b: string, had: unknown) => [...new Set([...String(had ?? '').split(', '), a && b && a !== b ? b : ''].filter(Boolean))].join(', ');
  const phones = more(p.phone, q.phone, p.customFields.second_phone), mails = more(p.email, q.email, p.customFields.second_email);
  useStore.setState({
    appointments: to(s.appointments), opportunities: to(s.opportunities), conversations: to(s.conversations), invoices: to(s.invoices), calls: to(s.calls), tasks: to(s.tasks), estimates: to(s.estimates), papers: to(s.papers), sessions: to(s.sessions),
    companies: s.companies.map((c) => (c.contactIds.includes(goes) ? { ...c, contactIds: [...new Set(c.contactIds.map((x) => (x === goes ? keep : x)))] } : c)),
    contacts: s.contacts.filter((x) => x.id !== goes).map((x) => (x.id === keep ? { ...x, tags: [...new Set([...x.tags, ...q.tags.filter((t) => t !== 'new')])], notes: [...(x.notes ?? []), ...(q.notes ?? [])], phone: x.phone || q.phone, email: x.email || q.email, companyId: x.companyId ?? q.companyId, customFields: { ...q.customFields, ...x.customFields, ...(phones ? { second_phone: phones } : {}), ...(mails ? { second_email: mails } : {}) } } : x)),
  });
}

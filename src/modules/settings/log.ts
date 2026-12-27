/** Who did what and when, read out of the records themselves. So it's always true, also a second after something happened. */
import type { ID } from '@/types';
import type { StoreState } from '@/store/useStore';
import { fullName } from '@/utils';

export interface Entry { id: string; name: string; module: string; action: 'Created' | 'Updated' | 'Sent' | 'Paid' | 'Signed'; /** A user's id, or what did it by itself. */ by: string; at: string; open: [path: string, kind: string, id: ID] }
export const MODULES = ['Contact', 'Opportunity', 'Appointment', 'Invoice', 'Estimate', 'Document', 'Task', 'Ticket', 'Automation', 'Campaign', 'Job', 'List', 'Page part'];
/** Things made during the visit carry their time in the id. */
const madeAt = (id: string) => { const t = Number(id.match(/_new_(\d{12,})_/)?.[1]); return t ? new Date(t).toISOString() : ''; };

export function entries(s: StoreState): Entry[] {
  const out: Entry[] = [], me = s.users.find((u) => u.isCurrentUser)?.id ?? 'System', now = Date.now(), who = (id?: ID) => { const c = s.contacts.find((x) => x.id === id); return c ? fullName(c) : ''; }, person = (w?: string) => s.users.find((u) => u.id === w || u.name === w)?.id ?? (w || 'System');
  const add = (id: string, module: string, name: string, action: Entry['action'], by: string, at: string | undefined, open: Entry['open']) => { if (at && +new Date(at) <= now) out.push({ id: `${module}|${id}|${action}`, name, module, action, by, at, open }); };
  s.contacts.forEach((c) => add(c.id, 'Contact', fullName(c), 'Created', /website|google|facebook|form/i.test(c.source) ? 'System' : c.ownerId || me, c.createdAt, ['/contacts', 'contact', c.id]));
  s.opportunities.forEach((o) => { const open: Entry['open'] = ['/opportunities', 'opportunity', o.id]; add(o.id, 'Opportunity', o.name, 'Created', person(o.createdBy), o.createdAt, open); if (o.updatedAt !== o.createdAt) add(o.id, 'Opportunity', o.name, 'Updated', o.ownerId || me, o.updatedAt, open); });
  s.appointments.forEach((a) => { if (!a.blocked) add(a.id, 'Appointment', `${a.title}${who(a.contactId) ? `, ${who(a.contactId)}` : ''}`, 'Created', a.userId ?? 'System', a.createdAt || madeAt(a.id), ['/calendars', 'appointment', a.id]); });
  s.invoices.forEach((i) => { const open: Entry['open'] = ['/payments?tab=invoices', 'invoice', i.id], n = `${i.number}, ${who(i.contactId)}`; add(i.id, 'Invoice', n, 'Created', me, i.issuedAt, open); add(i.id, 'Invoice', n, 'Sent', me, i.sentAt, open); add(i.id, 'Invoice', n, 'Paid', who(i.contactId) || 'System', i.paidAt, open); });
  s.estimates.forEach((i) => { const open: Entry['open'] = ['/payments?tab=estimates', 'estimate', i.id], n = `${i.number}, ${who(i.contactId)}`; add(i.id, 'Estimate', n, 'Created', me, i.issuedAt, open); add(i.id, 'Estimate', n, 'Updated', who(i.contactId) || 'System', i.acceptedAt, open); });
  s.papers.forEach((p) => { const open: Entry['open'] = ['/payments?tab=documents', 'document', p.id]; add(p.id, 'Document', p.title, 'Created', me, p.createdAt, open); add(p.id, 'Document', p.title, 'Signed', who(p.contactId) || 'System', p.signedAt, open); });
  s.tasks.forEach((t) => add(t.id, 'Task', t.title, 'Created', me, t.createdAt || madeAt(t.id), ['/productivity', 'task', t.id]));
  s.tickets.forEach((t) => add(t.id, 'Ticket', `${t.number} ${t.title}`, 'Created', who(t.contactId) || me, t.createdAt, ['/tickets', 'ticket', t.id]));
  s.workflows.forEach((w) => { add(w.id, 'Automation', w.name, 'Created', me, w.createdAt || madeAt(w.id), ['/automations', 'workflow', w.id]); if (w.lastUpdatedAt !== w.createdAt) add(w.id, 'Automation', w.name, 'Updated', me, w.lastUpdatedAt, ['/automations', 'workflow', w.id]); });
  s.campaigns.forEach((c) => add(c.id, 'Campaign', c.name, 'Sent', me, c.sentAt, ['/marketing/email?tab=emails', 'campaign', c.id]));
  s.jobs.forEach((j) => add(j.id, 'Job', `${j.number}, ${j.title}`, 'Created', j.createdBy ?? me, j.createdAt, ['/field-services/jobs', 'job', j.id]));
  s.lists.forEach((l) => l.rows.forEach((r) => { if (madeAt(r.id)) add(r.id, 'List', `${l.one} in ${l.many}`, 'Created', me, r.createdAt, [`/lists/${l.id}?row=${r.id}`, 'row', r.id]); }));
  s.made.forEach((m) => add(m.id, 'Page part', m.name, 'Created', me, madeAt(m.id), [m.place === 'dashboard' ? '/' : '/settings/objects', 'page', m.id]));
  return out.sort((a, b) => +new Date(b.at) - +new Date(a.at));
}

/** Customers, companies, talks, tags, his own people. */
import type { Company, Contact, Conversation, User } from '@/types';
import type { Ctx } from '@/assistant/types';
import { single } from '@/parts/words';
import { hisWords } from '@/store/parts';
import { fullName } from '@/utils';
import type { Thing } from '../types';
import { out, put } from './put';

const DAY = 864e5, his = (c: Ctx) => (hisWords(c.store()).Contacts ?? 'customers').toLowerCase().replace(/^contacts$|.* and .*/, 'customers'), nameOf = (c: Ctx, id?: string) => { const p = c.store().contacts.find((x) => x.id === id); return p ? fullName(p) : ''; };
const person: Thing = {
  key: 'person', says: /\b(customers?|contacts?|clients?|people|persons?|every(?:body|one)|names?|families|family|patients?|tenants?|guests?|members?|students?|workers?|leads?)\b/, one: (c) => single(his(c)), many: his, page: '/contacts',
  rows: (c) => c.store().contacts, title: (p: Contact) => fullName(p), who: (p) => p.id, worker: (p) => p.ownerId, when: (p) => p.createdAt,
  text: (p: Contact, c) => `${p.town ?? ''} ${p.source} ${p.tags.join(' ')} ${p.phone} ${p.email} ${c.store().companies.find((x) => x.id === p.companyId)?.name ?? ''} ${Object.values(p.customFields).join(' ')}`,
  amount: (p: Contact, c) => { const s = c.store(); return Math.max(s.opportunities.reduce((n, o) => n + (o.contactId === p.id && o.status !== 'lost' ? o.monetaryValue : 0), 0), s.invoices.reduce((n, v) => n + (v.contactId === p.id && v.status !== 'draft' ? v.total : 0), 0)); }, owes: (p: Contact, c) => c.store().invoices.reduce((n, v) => n + (v.contactId === p.id && (v.status === 'sent' || v.status === 'overdue') ? v.total - (v.payments ?? []).reduce((m, x) => m + x.amount, 0) : 0), 0),
  states: [
    [/who owes?(?: me| us)?(?: money)?|that owes?|owing|didn'?t pay|haven'?t paid|not paid/, (p, c) => c.store().invoices.some((v) => v.contactId === p.id && (v.status === 'sent' || v.status === 'overdue'))],
    [/waiting|unread|who wrote|unanswered/, (p, c) => c.store().conversations.some((x) => x.contactId === p.id && x.unread)],
    [/(?:didn'?t|haven'?t|never) (?:answer(?:ed)?|come|called|wrote|written|heard from)(?: back)?|quiet|gone cold|cold/, (p) => Date.now() - +new Date(p.lastActivityAt) > 30 * DAY],
    [/(?:without|no|missing) (?:an? )?(?:e-?mail|email address)/, (p) => !p.email], [/(?:without|no|missing) (?:an? )?(?:phone|number)/, (p) => !p.phone], [/blocked|do not disturb/, (p) => p.dnd],
    [/new(?: ones)?|recent/, (p) => p.tags.includes('new') || Date.now() - +new Date(p.createdAt) < 7 * DAY],
  ],
  fields: [
    { name: 'phone', says: /\b(phone|number|cell)\b/, kind: 'words', get: (p) => p.phone, set: (p, v, c) => c.store().updateContact(p.id, { phone: String(v) }) },
    { name: 'email', says: /\be-?mail\b/, kind: 'words', get: (p) => p.email, set: (p, v, c) => c.store().updateContact(p.id, { email: String(v) }) },
    { name: 'town', says: /\b(town|city|address)\b/, kind: 'words', get: (p) => p.town, set: (p, v, c) => c.store().updateContact(p.id, { town: String(v) }) },
    { name: 'source', says: /\b(source|came from|from where|where (?:he|she|they) came from)\b/, kind: 'words', get: (p) => p.source, set: (p, v, c) => c.store().updateContact(p.id, { source: String(v) }) },
    { name: 'owner', says: /\b(owner|worker|person|salesman|assigned|with|who has (?:him|her|them)|who (?:takes|gets) (?:it|them|him|her))\b/, kind: 'worker', get: (p) => p.ownerId, set: (p, v, c) => c.store().updateContact(p.id, { ownerId: String(v) }) },
    { name: 'date of birth', says: /\b(birthday|birth|born|dob)\b/, kind: 'words', get: (p) => p.customFields.dob, set: (p, v, c) => c.store().updateContact(p.id, { customFields: { ...p.customFields, dob: String(v) } }) },
    { name: 'street', says: /\b(street|house number)\b/, kind: 'words', get: (p) => p.street, set: (p, v, c) => c.store().updateContact(p.id, { street: String(v) }) },
    { name: 'tag', says: /\btags?\b/, kind: 'tags', get: (p) => p.tags, picks: (c) => [...new Set(c.store().contacts.flatMap((p) => p.tags))].map((t) => ({ id: t, name: t })) },
  ],
  copy: (p: Contact, name, c) => { const w = name.split(' '); return c.store().addContact({ firstName: name ? w.slice(0, -1).join(' ') : p.firstName, lastName: name ? w[w.length - 1] : `${p.lastName} (copy)`, email: p.email, phone: p.phone, source: p.source, tags: p.tags }); },
  remove: (l, c) => c.store().removeContacts(l.map((p) => p.id)),
};
const company: Thing = {
  key: 'company', says: /\b(compan(?:y|ies)|business(?:es)?|firms?)\b/, one: 'company', many: 'companies', page: '/contacts?tab=companies', rows: (c) => c.store().companies, title: (x: Company) => x.name,
  fields: [{ name: 'name', says: /\bname\b/, kind: 'words', get: (x) => x.name, set: (x, v, c) => put(c, 'companies', x.id, { name: String(v) }) }, ...(['phone', 'email', 'website', 'industry', 'street', 'town', 'country', 'domain'] as const).map((k) => ({ name: k, says: { phone: /\b(phone|number)\b/, email: /\be-?mail\b/, website: /\b(web ?site|web page|site)\b/, industry: /\b(industry|trade|what they do)\b/, street: /\b(street|address)\b/, town: /\b(town|city)\b/, country: /\bcountry\b/, domain: /\bdomain\b/ }[k], kind: 'words' as const, get: (x: Company) => x[k], set: (x: Company, v: unknown, c: Ctx) => c.store().updateCompany(x.id, { [k]: String(v) }) }))], remove: (l, c) => c.store().removeCompanies(l.map((x) => x.id)),
};
const talk: Thing = {
  key: 'talk', says: /\b(conversations?|chats?|talks?|threads?|messages?|texts?|whatsapps?|inbox)\b/, one: 'conversation', many: 'conversations', page: '/conversations', rows: (c) => c.store().conversations.filter((x) => !x.archived), more: (c) => c.store().conversations,
  title: (x: Conversation, c) => x.group?.name ?? nameOf(c, x.contactId), who: (x) => x.contactId, worker: (x) => x.assignedTo, when: (x) => x.lastMessageAt, text: (x: Conversation) => x.channel,
  states: [[/unread|waiting(?: for an? answer)?|unanswered|not answered|new/, (x) => x.unread && !x.archived], [/read|answered|replied/, (x) => !x.unread], [/starred|marked/, (x) => !!x.starred], [/archived|put away|closed/, (x) => !!x.archived], [/junk|spam/, (x, c) => !!c.store().contacts.find((p) => p.id === x.contactId)?.tags.some((t) => /spam|junk/i.test(t))]],
  fields: [{ name: 'star', says: /\b(starred|star|favou?rite|marked)\b/, kind: 'yes', get: (x) => !!x.starred, set: (x, v, c) => put(c, 'conversations', x.id, { starred: !!v }) }, { name: 'read', says: /\b(read|unread|seen)\b/, kind: 'yes', get: (x) => !x.unread, set: (x, v, c) => c.store().setConversationUnread(x.id, !v) }, { name: 'worker', says: /\b(worker|who has it|assigned)\b/, kind: 'worker', get: (x) => x.assignedTo, set: (x, v, c) => put(c, 'conversations', x.id, { assignedTo: v }) }, { name: 'state', says: /\b(state|status|archived?|open|closed)\b/, kind: 'pick', get: (x) => (x.archived ? 'archived' : 'open'), set: (x, v, c) => put(c, 'conversations', x.id, { archived: v === 'archived' }), picks: () => [{ id: 'open', name: 'open' }, { id: 'archived', name: 'archived' }, { id: 'archived', name: 'closed' }, { id: 'archived', name: 'put away' }] }, { name: 'star', says: /\b(star(?:red)?|urgent|important|priority)\b/, kind: 'yes', get: (x) => !!x.starred, set: (x, v, c) => put(c, 'conversations', x.id, { starred: v }) }, { name: 'read', says: /\bread\b/, kind: 'yes', get: (x) => !x.unread, set: (x, v, c) => put(c, 'conversations', x.id, { unread: !v }) }],
  remove: (l, c) => l.forEach((x) => c.store().removeConversation(x.id)),
};
/** A tag stands on people and on cards: it's as good as its name. */
const tag: Thing = {
  key: 'tag', says: /\b(tags?|labels?)\b/, one: 'tag', many: 'tags', page: '/contacts', rows: (c) => { const s = c.store(), n = new Map<string, number>(); [...s.contacts, ...s.opportunities].forEach((x) => x.tags.forEach((t) => n.set(t, (n.get(t) ?? 0) + 1))); return [...n].map(([name, on]) => ({ id: name, name, on })); }, title: (x) => x.name, amount: (x) => x.on,
  fields: [{ name: 'name', says: /\bname\b/, kind: 'words', get: (x) => x.name, set: (x, v, c) => { const s = c.store(), to = <T extends { tags: string[] }>(l: T[]) => l.map((y) => (y.tags.includes(x.name) ? { ...y, tags: [...new Set(y.tags.map((t) => (t === x.name ? String(v) : t)))] } : y)); c.patch({ contacts: to(s.contacts), opportunities: to(s.opportunities) }); } }],
  remove: (l, c) => { const s = c.store(), k = new Set(l.map((x) => x.name)), off = <T extends { tags: string[] }>(m: T[]) => m.map((y) => (y.tags.some((t) => k.has(t)) ? { ...y, tags: y.tags.filter((t) => !k.has(t)) } : y)); c.patch({ contacts: off(s.contacts), opportunities: off(s.opportunities) }); },
};
const staff: Thing = {
  key: 'staff', says: /\b(staff|team|workers?|employees?|users?|guys|crew|drivers?|my people)\b/, one: 'person of yours', many: 'of your people', page: '/settings/staff', rows: (c) => c.store().users, title: (u: User) => u.name, text: (u: User) => `${u.title ?? ''} ${u.role}`,
  states: [[/off|not in/, (u) => u.status === 'disabled'], [/in the field|outside|who go out/, (u) => !!u.field]],
  fields: [{ name: 'name', says: /\bname\b/, kind: 'words', get: (u) => u.name, set: (u, v, c) => put(c, 'users', u.id, { name: String(v) }) }, { name: 'title', says: /\b(title|job|does)\b/, kind: 'words', get: (u) => u.title, set: (u, v, c) => put(c, 'users', u.id, { title: String(v) }) }],
  remove: (l, c) => out(c, 'users', l.filter((u) => !u.isCurrentUser).map((u) => u.id)),
};
export const things: Thing[] = [person, company, talk, tag, staff];

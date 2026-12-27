/**
 * One way to look at any list of the system: his own ones and ours (customers, deals,
 * invoices, jobs...). Every made part reads its records through here, so what it shows is
 * always what stands in the store, and a change in one place shows in all of them.
 */
import type { StoreState } from '@/store/useStore';
import type { FieldType, ID, ListField } from '@/types';
import { valueOf } from '@/data/sums';
import { fullName } from '@/utils';
import { hisWords } from '@/store/parts';
import { whose as whoseRow } from '@/store/whose';
import { single } from './words';

export type Value = string | number | boolean;
export interface Rec { id: ID; get: (field: string) => Value; contactId?: ID }
export interface Source {
  id: string;
  one: string;
  many: string;
  icon: string;
  fields: ListField[];
  rows: Rec[];
  /** His own list: its fields and lines can be changed by hand. */
  own?: boolean;
  /** The page it stands on. */
  path: string;
  /** Opens one of them: what to focus. */
  focus?: import('@/types').FocusKind;
  set?: (rowId: ID, field: string, value: Value) => void;
}
type S = StoreState;
const F = (id: string, name: string, type: FieldType = 'text', options?: string[], of?: string): ListField => ({ id, name, type, options, of });
const big = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace('_', ' ');

interface Ours { one: string; many: string; icon: string; path: string; focus: Source['focus']; words: RegExp; fields: ListField[]; rows: (s: S) => { id: ID; contactId?: ID; v: Record<string, Value> }[]; set?: (s: S, id: ID, field: string, v: Value) => void }
const OURS: Record<string, Ours> = {
  customers: { one: 'Contact', many: 'Contacts', icon: 'users', path: '/contacts', focus: 'contact', words: /customer|contact|client|patient|tenant|people|lead/, fields: [F('name', 'Name'), F('phone', 'Phone'), F('email', 'Email'), F('town', 'Town'), F('source', 'Source', 'choice'), F('tags', 'Tags'), F('since', 'Customer since', 'date'), F('last', 'Last activity', 'date')],
    rows: (s) => s.contacts.map((c) => ({ id: c.id, contactId: c.id, v: { name: fullName(c), phone: c.phone, email: c.email, town: c.town ?? '', source: c.source, tags: c.tags.join(', '), since: c.createdAt, last: c.lastActivityAt } })) },
  deals: { one: 'Opportunity', many: 'Opportunities', icon: 'target', path: '/opportunities', focus: 'opportunity', words: /deal|opportunit|lead|board/, fields: [F('name', 'Name'), F('customer', 'Customer', 'customer'), F('value', 'Value', 'money'), F('step', 'Step', 'choice'), F('status', 'Status', 'choice', ['Open', 'Won', 'Lost']), F('owner', 'Owner', 'link', undefined, 'staff'), F('last', 'Last activity', 'date'), F('made', 'Created', 'date')],
    rows: (s) => s.opportunities.map((o) => ({ id: o.id, contactId: o.contactId, v: { name: o.name, customer: o.contactId, value: o.monetaryValue, step: s.pipelines.find((p) => p.id === o.pipelineId)?.stages.find((x) => x.id === o.stageId)?.name ?? '', status: big(o.status), owner: o.ownerId, last: o.lastActivityAt, made: o.createdAt } })),
    set: (s, id, f, v) => { if (f === 'step') { const o = s.opportunities.find((x) => x.id === id), st = s.pipelines.find((p) => p.id === o?.pipelineId)?.stages.find((x) => x.name === v); if (st) s.moveOpportunity(id, st.id); } } },
  appointments: { one: 'Appointment', many: 'Appointments', icon: 'calendar', path: '/calendars', focus: 'appointment', words: /appointment|booking|meeting|calendar/, fields: [F('title', 'What'), F('customer', 'Customer', 'customer'), F('day', 'When', 'date'), F('calendar', 'Calendar', 'choice'), F('status', 'Status', 'choice', ['Confirmed', 'Showed', 'No show', 'Cancelled']), F('who', 'With', 'link', undefined, 'staff')],
    rows: (s) => s.appointments.filter((a) => !a.blocked).map((a) => ({ id: a.id, contactId: a.contactId, v: { title: a.title, customer: a.contactId, day: a.startTime, calendar: s.calendars.find((c) => c.id === a.calendarId)?.name ?? '', status: big(a.status), who: a.userId ?? '' } })) },
  invoices: { one: 'Invoice', many: 'Invoices', icon: 'receipt', path: '/payments?tab=invoices', focus: 'invoice', words: /invoice|bill|owe|owing|unpaid|money/, fields: [F('number', 'Number'), F('customer', 'Customer', 'customer'), F('name', 'For'), F('total', 'Amount', 'money'), F('status', 'Status', 'choice', ['Draft', 'Sent', 'Overdue', 'Paid']), F('sent', 'Date', 'date'), F('due', 'Due', 'date'), F('paid', 'Paid on', 'date')],
    rows: (s) => s.invoices.map((i) => ({ id: i.id, contactId: i.contactId, v: { number: i.number, customer: i.contactId, name: i.name ?? i.lineItems[0]?.name ?? '', total: i.total, status: big(i.status), sent: i.issuedAt, due: i.dueAt, paid: i.paidAt ?? '' } })) },
  estimates: { one: 'Estimate', many: 'Estimates', icon: 'file', path: '/payments?tab=invoices', focus: 'estimate', words: /estimate|quote|proposal/, fields: [F('number', 'Number'), F('customer', 'Customer', 'customer'), F('name', 'For'), F('total', 'Amount', 'money'), F('status', 'Status', 'choice', ['Draft', 'Sent', 'Accepted', 'Declined', 'Invoiced']), F('sent', 'Date', 'date'), F('until', 'Good until', 'date')],
    rows: (s) => s.estimates.map((i) => ({ id: i.id, contactId: i.contactId, v: { number: i.number, customer: i.contactId, name: i.name, total: i.total, status: big(i.status), sent: i.issuedAt, until: i.validUntil } })) },
  papers: { one: 'Document', many: 'Documents', icon: 'file', path: '/payments?tab=documents', focus: 'document', words: /document|contract|agreement|paper|signature/, fields: [F('title', 'Title'), F('customer', 'Customer', 'customer'), F('status', 'Status', 'choice', ['Draft', 'Waiting', 'Completed', 'Archived']), F('value', 'Value', 'money'), F('made', 'Created', 'date'), F('signed', 'Signed', 'date')],
    rows: (s) => s.papers.map((d) => ({ id: d.id, contactId: d.contactId, v: { title: d.title, customer: d.contactId, status: big(d.status), value: d.value ?? '', made: d.createdAt, signed: d.signedAt ?? '' } })) },
  jobs: { one: 'Job', many: 'Jobs', icon: 'hammer', path: '/field-services/jobs', focus: 'job', words: /job|work ?order|project/, fields: [F('number', 'Number'), F('title', 'Job'), F('customer', 'Customer', 'customer'), F('total', 'Total', 'money'), F('status', 'Status', 'choice', ['Open', 'Closed', 'Cancelled']), F('next', 'Next visit', 'date'), F('made', 'Created', 'date')],
    rows: (s) => s.jobs.filter((j) => !j.siteOf).map((j) => ({ id: j.id, contactId: j.contactId, v: { number: j.number, title: j.title, customer: j.contactId, total: j.lines.reduce((n, l) => n + l.qty * l.rate, 0), status: j.cancelled ? 'Cancelled' : j.closed ? 'Closed' : 'Open', next: s.visits.filter((v) => v.jobId === j.id && +new Date(v.start) > Date.now()).map((v) => v.start).sort()[0] ?? '', made: j.createdAt } })) },
  tasks: { one: 'Task', many: 'Tasks', icon: 'check', path: '/productivity', focus: 'task', words: /task|to.?do/, fields: [F('title', 'Task'), F('due', 'Due', 'date'), F('who', 'Who', 'link', undefined, 'staff'), F('customer', 'Customer', 'customer'), F('done', 'Done', 'yesno'), F('priority', 'Priority', 'choice', ['High', 'Medium', 'Low'])],
    rows: (s) => s.tasks.map((t) => ({ id: t.id, contactId: t.contactId, v: { title: t.title, due: t.dueDate, who: t.assigneeId, customer: t.contactId ?? '', done: t.status === 'completed', priority: big(t.priority) } })), set: (s, id, f) => { if (f === 'done') s.toggleTask(id); } },
  tickets: { one: 'Ticket', many: 'Tickets', icon: 'ticket', path: '/tickets', focus: 'ticket', words: /ticket|complain/, fields: [F('number', 'Number'), F('title', 'About'), F('customer', 'Customer', 'customer'), F('stage', 'Status', 'choice', ['Open', 'Progress', 'Hold', 'Resolved']), F('priority', 'Priority', 'choice', ['Urgent', 'High', 'Medium', 'Low']), F('due', 'Due', 'date'), F('made', 'Created', 'date')],
    rows: (s) => s.tickets.map((t) => ({ id: t.id, contactId: t.contactId, v: { number: t.number, title: t.title, customer: t.contactId ?? '', stage: big(t.stage), priority: big(t.priority), due: t.dueAt ?? '', made: t.createdAt } })), set: (s, id, f, v) => { if (f === 'stage') s.updateTicket(id, { stage: String(v).toLowerCase() as 'open' }); } },
  calls: { one: 'Call', many: 'Calls', icon: 'phone', path: '/phone', focus: 'call', words: /call|phone/, fields: [F('customer', 'Customer', 'customer'), F('kind', 'Call', 'choice', ['Inbound', 'Outbound', 'Missed']), F('at', 'When', 'date'), F('minutes', 'Minutes', 'number'), F('about', 'About')],
    rows: (s) => s.calls.map((c) => ({ id: c.id, contactId: c.contactId, v: { customer: c.contactId, kind: big(c.direction), at: c.createdAt, minutes: Math.round(c.durationSec / 60), about: c.summary ?? '' } })) },
  reviews: { one: 'Review', many: 'Reviews', icon: 'star', path: '/reputation?tab=reviews', focus: 'review', words: /review|star/, fields: [F('author', 'From'), F('stars', 'Stars', 'number'), F('text', 'Words'), F('at', 'When', 'date'), F('answered', 'Answered', 'yesno'), F('source', 'Where', 'choice', ['Google', 'Facebook'])],
    rows: (s) => s.reviews.map((r) => ({ id: r.id, contactId: r.contactId, v: { author: r.author, stars: r.rating, text: r.text, at: r.createdAt, answered: r.replied, source: big(r.source) } })) },
  services: { one: 'Service', many: 'Services', icon: 'tag', path: '/payments?tab=products', focus: 'product', words: /service|product|price/, fields: [F('name', 'Name'), F('price', 'Price', 'money'), F('minutes', 'Minutes', 'number'), F('group', 'Group', 'choice')],
    rows: (s) => s.products.map((p) => ({ id: p.id, v: { name: p.name, price: p.price, minutes: p.minutes ?? '', group: p.category ?? '' } })) },
  staff: { one: 'Team member', many: 'Team', icon: 'worker', path: '/settings/staff', focus: 'staff', words: /staff|team|worker|employee|crew|driver|technician/, fields: [F('name', 'Name'), F('title', 'Does'), F('phone', 'Phone'), F('out', 'Goes out', 'yesno')],
    rows: (s) => s.users.map((u) => ({ id: u.id, v: { name: u.name, title: u.title ?? '', phone: u.phone ?? '', out: !!u.field } })) },
};
export const OUR_LISTS = Object.keys(OURS);

export function source(s: S, id: string): Source | undefined {
  const l = s.lists.find((x) => x.id === id);
  if (l) return {
    id, one: l.one, many: l.many, icon: l.icon, fields: l.fields, own: true, path: `/lists/${l.id}`, focus: 'row',
    rows: l.rows.map((r) => ({ id: r.id, contactId: whoseRow(s, l, r), get: (f) => { const x = l.fields.find((y) => y.id === f); return x ? valueOf(l, r, x) : ''; } })),
    set: (rowId, field, value) => s.updateRow(l.id, rowId, { [field]: value }),
  };
  const o = OURS[id]; if (!o) return undefined; const set = o.set;
  const whose = o.fields.some((f) => f.type === 'customer'), fields = [...o.fields.map((f) => (f.type === 'choice' && !f.options ? { ...f, options: undefined } : f)), ...(whose ? [F('town', 'Town')] : [])], rows = o.rows(s).map((r) => ({ id: r.id, contactId: r.contactId, get: (f: string) => r.v[f] ?? (f === 'town' && whose ? s.contacts.find((c) => c.id === r.contactId)?.town ?? '' : '') }));
  return { id, one: o.one, many: o.many, icon: o.icon, path: o.path, focus: o.focus, fields, rows, set: set ? (rowId, f, v) => set(s, rowId, f, v) : undefined };
}
/** Which list does he mean? His own ones first, by name. */
export function sourceByWords(s: S, words: string): string | undefined {
  const w = words.toLowerCase().replace(/^(the|my|our|all|every|each)\s+/, '').trim(), one = single(w); if (!w) return undefined;
  const mine = [...s.lists].reverse().find((l) => l.many.toLowerCase() === w) ?? s.lists.find((l) => [l.many, l.one].some((n) => n.toLowerCase() === w || single(n.toLowerCase()) === one)) ?? s.lists.find((l) => w.includes(l.one.toLowerCase()) || w.includes(l.many.toLowerCase())); if (mine) return mine.id;
  const his = Object.entries(hisWords(s)).find(([, n]) => single(n.toLowerCase()) === one); if (his) { const id = OUR_LISTS.find((x) => OURS[x].many === his[0]); if (id) return id; }
  if (single(s.account.work.many.toLowerCase()) === one) return s.jobs.length ? 'jobs' : 'deals';
  return OUR_LISTS.find((id) => id === w || OURS[id].one.toLowerCase() === one) ?? OUR_LISTS.find((id) => OURS[id].words.test(w));
}
/** "On the job": in a trade whose own page is about jobs (the houses of a builder), it's one of those and not a card on the board. */
export function recordByWords(s: S, words: string): string | undefined {
  const w = single(words.toLowerCase().replace(/^(the|my|our|all|every|each|a|an)\s+/, '').trim());
  // "on the customer" is his page, also where one of the lists has a line for every customer
  if (/^(customer|contact|client|person)$/.test(w)) return 'customers'; const of = s.lists.find((l) => l.fields[0]?.type === 'text' && l.fields[0].name.toLowerCase() === w && l.many.toLowerCase() !== w && l.one.toLowerCase() !== w && l === s.lists[0]);
  return of?.id ?? sourceByWords(s, words);
}
/** What a value says to a person. */
export function show(s: S, f: ListField, v: Value): string {
  if (v === '' || v === undefined || v === null) return '';
  switch (f.type) {
    case 'customer': { const c = s.contacts.find((x) => x.id === v); return c ? fullName(c) : String(v); }
    case 'link': return nameOf(s, f.of ?? '', String(v)) || String(v);
    case 'date': { const d = new Date(String(v)); return Number.isNaN(+d) ? String(v) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(d.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) }); }
    case 'money': return Number.isFinite(Number(v)) ? Number(v).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: Number(v) % 1 ? 2 : 0 }) : String(v);
    case 'yesno': return v === true || v === 'true' || /^y/i.test(String(v)) ? 'Yes' : 'No';
    // hours times a rate is money too
    case 'sum': return show(s, { ...f, type: s.lists.some((l) => l.fields.some((x) => x.id === f.id) && l.fields.some((x) => x.type === 'money' && f.sum?.includes(`[${x.name}]`))) ? 'money' : 'number' }, v);
    case 'number': return /\b(?:year|since|built|born|model|from)\b/i.test(f.name) && /^(?:1[89]|2[01])\d\d$/.test(String(v)) /* a year, not two thousand of something */ ? String(v) : Number.isFinite(Number(v)) ? Number(v).toLocaleString('en-US') : String(v);
    default: return String(v);
  }
}
/** The name of one record in any list. */
export function nameOf(s: S, list: string, id: ID): string {
  if (list === 'customers') { const c = s.contacts.find((x) => x.id === id); return c ? fullName(c) : ''; } if (list === 'staff') return s.users.find((u) => u.id === id)?.name ?? '';
  const src = source(s, list), r = src?.rows.find((x) => x.id === id); return src && r ? titleOf(s, src, r) : '';
}
/** The field that names a record: the first one with words in it. */
export const titleField = (src: Pick<Source, 'fields'>) => src.fields.find((f) => f.type === 'text') ?? src.fields.find((f) => f.type === 'customer' || f.type === 'link') ?? src.fields[0];
export const titleOf = (s: S, src: Source, r: Rec) => { const f = titleField(src); return f ? show(s, f, r.get(f.id)) : ''; };
/** The fields of a list that point at another one: a customer, a link, or in a ready trade the same words ("Order" on a shift holds the order's own number). */
export function pointing(s: S, src: { id: string; fields: ListField[] }, on: string): ListField[] {
  if (src.id === on) return []; if (on === 'customers') return src.fields.filter((f) => f.type === 'customer');
  const links = src.fields.filter((f) => f.type === 'link' && f.of === on); if (links.length) return links;
  const l = s.lists.find((x) => x.id === on), title = l && titleField(l); if (!l || title?.type !== 'text') return []; const names = l.rows.map((r) => r.values[title.id]); if (!names.length || new Set(names).size < names.length) return [];
  return src.fields.filter((f) => f.type === 'text' && [title.name, l.one].some((n) => n.toLowerCase() === f.name.toLowerCase())).slice(0, 1);
}
/** What stands in such a field when it means this record. */
export const pointer = (s: S, f: ListField, on: string, id: ID): Value => { if (f.type !== 'text') return id; const l = s.lists.find((x) => x.id === on), t = l && titleField(l); return (t && l!.rows.find((r) => r.id === id)?.values[t.id]) ?? id; };
/** The choices of a field: the ones it says, or whatever stands in it. */
export const choices = (src: Source, f: ListField): string[] => (f.options?.length ? f.options : [...new Set(src.rows.map((r) => String(r.get(f.id))).filter(Boolean))].slice(0, 9));

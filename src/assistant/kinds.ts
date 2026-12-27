/**
 * What there is to pick from: jobs, customers, chats, visits, bills... Each says once what "all" means, what stands on it, and the words for how it stands.
 * In a command: `const l = these<Task>('tasks', a.which, c);` gives the ones he means, one, some or all (src/assistant/which.ts), or says what isn't there.
 * The owner of a module adds his own kind with `kind('coupons', {...})` in his commands.ts. The board has its own, richer one: modules/opportunities/those.ts.
 */
import type { Appointment, Contact, Conversation, Estimate, Invoice, Opportunity, Paper, Product, Review, Task, Ticket, User, Visit, Workflow } from '@/types';
import { fullName } from './people';
import { rule, type About } from './rules';
import { which, type Kind } from './which';
import type { Ctx, Store } from './types';

export interface Spec<T extends { id: string }> extends About<T> {
  /** What "all" means: the open ones, the coming ones. */ all: (s: Store) => T[];
  /** Those too, when he names them or how they stand: the paid bills, the lost jobs. */ every?: (s: Store) => T[];
  /** What stands on it. */ name: (x: T, s: Store) => string;
  /** One customer has two of them and he named only the customer: this one goes first. */ first?: (a: T, b: T) => number;
}
const kinds = new Map<string, Spec<never>>();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const kind = <T extends { id: string }>(name: string, k: Spec<T>) => { kinds.set(name, k as any); };
/** For which(): a kind as it stands in the store now. */
export function of<T extends { id: string }>(name: string, s: Store): Kind<T> {
  const k = kinds.get(name) as unknown as Spec<T>, open = k.all(s), every = k.every?.(s) ?? open, his = (x: T) => (k.who ? s.contacts.find((p) => p.id === k.who!(x, s)) : undefined);
  return { one: k.one, many: k.many, nouns: k.also, pool: every, shown: open, name: (x) => k.name(x, s) || (his(x) ? fullName(his(x)!) : ''), also: (x) => { const p = his(x); return p ? `${fullName(p)} ${p.town ?? ''}` : ''; }, whose: (x) => k.who?.(x, s) ?? x.id, first: k.first, rule: (w) => rule(k, w, open, every, s), size: k.money, came: (x) => +new Date(k.made?.(x) ?? k.day?.(x) ?? 0) };
}
export const these = <T extends { id: string }>(name: string, words: unknown, c: Ctx | Store): T[] => which(of<T>(name, 'store' in c && typeof c.store === 'function' ? c.store() : c as Store), words);

const DAY = 864e5, who = (s: Store, id?: string) => { const c = s.contacts.find((x) => x.id === id); return c ? fullName(c) : ''; };
const soon = (t: string) => +new Date(t) > Date.now(), latest = <T,>(f: (x: T) => string) => (a: T, b: T) => +new Date(f(b)) - +new Date(f(a)), next = <T,>(f: (x: T) => string) => (a: T, b: T) => +new Date(f(a)) - +new Date(f(b));
/** The board he looks at; a card he names may lie on another one. */
const boardOf = (s: Store) => s.pipelines.find((p) => p.id === s.boardView?.[0]?.pipeline)?.id ?? s.pipelines[0]?.id;
const lastOf = (s: Store, x: Conversation) => { const l = s.messages.filter((m) => m.conversationId === x.id && !m.draft && !m.event); return l[l.length - 1]; };
const owing = (v: Invoice) => v.status === 'sent' || v.status === 'overdue', late = (v: Invoice) => owing(v) && +new Date(v.dueAt) < Date.now();
const debts = new WeakMap<object, Set<string>>(), owes = (s: Store) => { let l = debts.get(s.invoices); if (!l) { l = new Set(s.invoices.filter(owing).map((v) => v.contactId)); debts.set(s.invoices, l); } return l; };
const talks = new WeakMap<object, Map<string, { inbound: boolean; at: string }>>();
/** The last word with each customer: who had it, and when. */
const lastWord = (s: Store) => { let m = talks.get(s.messages); if (!m) { const of = new Map(s.conversations.map((c) => [c.id, c.contactId])); m = new Map(); for (const x of s.messages) { if (x.draft || x.event || x.channel === 'call') continue; const id = of.get(x.conversationId), was = id && m.get(id); if (id && (!was || was.at < x.createdAt)) m.set(id, { inbound: x.direction === 'inbound', at: x.createdAt }); } talks.set(s.messages, m); } return m; };

kind<Opportunity>('deals', { one: 'job', many: 'jobs', also: 'card|cards|deal|deals|lead|leads|opportunity|opportunities|order|orders|quote|quotes|case|cases|sale|sales',
  all: (s) => { const b = boardOf(s); return s.opportunities.filter((o) => o.status === 'open' && o.pipelineId === b); }, every: (s) => s.opportunities,
  name: (o) => o.name, who: (o) => o.contactId, money: (o) => o.monetaryValue, made: (o) => o.createdAt, touched: (o) => o.stepAt ?? o.updatedAt, by: (o) => [o.ownerId],
  says: (o, s) => [s.pipelines.find((p) => p.id === o.pipelineId)?.stages.find((x) => x.id === o.stageId)?.name ?? '', ...o.tags],
  is: { 'won': (o) => o.status === 'won', 'lost|gone': (o) => o.status === 'lost', 'open': (o) => o.status === 'open' }, first: latest((o) => o.updatedAt) });
kind<Contact>('customers', { one: 'customer', many: 'customers', also: 'contact|contacts|people|client|clients|patient|patients|tenant|tenants|name|names|person',
  all: (s) => s.contacts, name: (c) => fullName(c), made: (c) => c.createdAt, touched: (c, s) => lastWord(s).get(c.id)?.at ?? c.lastActivityAt, by: (c) => [c.ownerId], 
  is: { 'owes?( me| us)?( money)?|didn\'?t pay|haven\'?t paid|hasn\'?t paid|late with paying': (c, s) => owes(s).has(c.id), 'didn\'?t answer( me| us)?|haven\'?t answered|no answer|hasn\'?t answered|never answered|quiet ones': (c, s) => lastWord(s).get(c.id)?.inbound === false, 'wait(s|ing)?( for)?( an)?( answer)?|wrote( me| us)?|unanswered': (c, s) => lastWord(s).get(c.id)?.inbound === true, 'no phone( number)?|without a phone( number)?': (c) => !c.phone, 'no email|without an email': (c) => !c.email, 'new( ones)?': (c) => Date.now() - +new Date(c.createdAt) < 14 * DAY, 'wants? no messages|not to be written to|do not disturb': (c) => c.dnd } });
kind<Conversation>('talks', { one: 'chat', many: 'chats', also: 'conversation|conversations|talk|talks|message|messages|text|texts|inbox',
  all: (s) => s.conversations.filter((x) => !x.archived), every: (s) => s.conversations, name: (x) => x.group?.name ?? '', who: (x) => x.contactId, made: (x) => x.lastMessageAt, touched: (x) => x.lastMessageAt, by: (x) => [x.assignedTo],
  says: (x) => [{ sms: 'text', email: 'email', whatsapp: 'whatsapp', instagram: 'instagram', facebook: 'facebook', webchat: 'website chat', telegram: 'telegram', call: 'call' }[x.channel]],
  is: { 'unread|not read|new': (x) => x.unread, 'read': (x) => !x.unread, 'archived': (x) => !!x.archived, 'starred': (x) => !!x.starred, 'pinned': (x) => !!x.pinned, 'groups?': (x) => !!x.group, 'unanswered|not answered|wait(s|ing)?( for an answer)?': (x, s) => lastOf(s, x)?.direction === 'inbound' }, first: latest((x) => x.lastMessageAt) });
kind<Appointment>('appointments', { one: 'appointment', many: 'appointments', also: 'visit|visits|meeting|meetings|booking|bookings|slot|slots|calendar|calendars',
  all: (s) => s.appointments.filter((x) => x.status !== 'cancelled' && !x.blocked && soon(x.endTime)), every: (s) => s.appointments.filter((x) => !x.blocked), name: (x) => x.title, who: (x) => x.contactId, day: (x) => x.startTime, made: (x) => x.createdAt, by: (x) => [x.userId, ...(x.withIds ?? [])],
  says: (x, s) => [s.calendars.find((y) => y.id === x.calendarId)?.name ?? ''], is: { 'cancell?ed': (x) => x.status === 'cancelled', 'didn\'?t come|didn\'?t show( up)?|no shows?': (x) => x.status === 'no_show', 'came|showed( up)?': (x) => x.status === 'showed', 'past|over|old': (x) => !soon(x.endTime) },
  first: next((x) => x.startTime) });
kind<Task>('tasks', { one: 'to do', many: 'to dos', also: 'todo|todos|to-do|to-dos|task|tasks|thing to do|things to do',
  all: (s) => s.tasks.filter((x) => x.status === 'open'), every: (s) => s.tasks, name: (x) => x.title, who: (x) => x.contactId, day: (x) => x.dueDate, made: (x) => x.createdAt, by: (x) => [x.assigneeId], says: (x, s) => [...(x.tags ?? []), s.projects?.find((p) => p.id === x.projectId)?.name ?? ''],
  is: { 'late|overdue|behind': (x) => x.status === 'open' && +new Date(x.dueDate) < Date.now() - DAY / 2, 'done|finished|completed|ticked( off)?|closed': (x) => x.status === 'completed', 'open|not done': (x) => x.status === 'open', 'urgent|important': (x) => x.priority === 'urgent' || x.priority === 'high' }, first: next((x) => x.dueDate) });
kind<Invoice>('bills', { one: 'bill', many: 'bills', also: 'invoice|invoices|payment|payments',
  all: (s) => s.invoices.filter(owing), every: (s) => s.invoices, name: (v, s) => `${who(s, v.contactId)}, ${v.name ?? v.number}`, who: (v) => v.contactId, money: (v) => v.total, day: (v) => v.dueAt, made: (v) => v.issuedAt, says: (v) => [v.number],
  is: { 'late|overdue|past due': late, 'paid': (v) => v.status === 'paid', 'open|unpaid|not paid|sent|still out': owing, 'drafts?|not sent': (v) => v.status === 'draft' }, first: next((v) => v.dueAt) });
kind<Estimate>('estimates', { one: 'estimate', many: 'estimates', also: 'price|prices|quote|quotes|proposal|proposals|offer|offers',
  all: (s) => s.estimates.filter((v) => v.status === 'draft' || v.status === 'sent'), every: (s) => s.estimates, name: (v, s) => `${who(s, v.contactId)}, ${v.name}`, who: (v) => v.contactId, money: (v) => v.total, day: (v) => v.validUntil, made: (v) => v.issuedAt, says: (v) => [v.number],
  is: { 'accepted|said yes|yes': (v) => v.status === 'accepted' || v.status === 'invoiced', 'declined|said no': (v) => v.status === 'declined', 'drafts?|not sent': (v) => v.status === 'draft', 'sent|out|still out|open|wait(s|ing)?': (v) => v.status === 'sent' }, first: latest((v) => v.issuedAt) });
kind<Paper>('papers', { one: 'paper', many: 'papers', also: 'document|documents|contract|contracts|agreement|agreements',
  all: (s) => s.papers.filter((v) => v.status === 'draft' || v.status === 'waiting'), every: (s) => s.papers, name: (v, s) => `${who(s, v.contactId)}, ${v.title}`, who: (v) => v.contactId, money: (v) => v.value ?? 0, made: (v) => v.createdAt, touched: (v) => v.updatedAt,
  is: { 'signed|done|completed': (v) => v.status === 'completed', 'not signed|unsigned|open|wait(s|ing)?': (v) => v.status === 'waiting', 'drafts?|not sent': (v) => v.status === 'draft', 'archived': (v) => v.status === 'archived' }, first: latest((v) => v.updatedAt) });
kind<Product>('prices', { one: 'price', many: 'prices', also: 'service|services|product|products|item|items|price list|goods', all: (s) => s.products, name: (x) => x.name, money: (x) => x.price, made: (x) => x.createdAt, says: (x) => [x.category ?? ''] });
kind<Workflow>('rules', { one: 'automation', many: 'automations', also: 'rule|rules|workflow|workflows', all: (s) => s.workflows, name: (x) => x.name, made: (x) => x.createdAt, says: (x) => [x.category ?? ''], is: { 'on|running|active|live|published': (x) => x.status === 'published', 'off|sleeping|not running|drafts?': (x) => x.status !== 'published' } });
kind<Ticket>('tickets', { one: 'ticket', many: 'tickets', also: 'complaint|complaints|request|requests|issue|issues|case|cases', all: (s) => s.tickets.filter((x) => x.stage !== 'resolved' && x.stage !== 'archived'), every: (s) => s.tickets, name: (x) => `${x.number} ${x.title}`, who: (x) => x.contactId, day: (x) => x.dueAt, made: (x) => x.createdAt, by: (x) => [x.assigneeId], says: (x) => [...(x.tags ?? []), x.topic ?? ''],
  is: { 'urgent|important': (x) => x.priority === 'urgent' || x.priority === 'high', 'late|overdue': (x) => !!x.dueAt && +new Date(x.dueAt) < Date.now() && x.stage !== 'resolved' && x.stage !== 'archived', 'on hold|waiting': (x) => x.stage === 'hold', 'in progress': (x) => x.stage === 'progress', 'closed|resolved|solved|done': (x) => x.stage === 'resolved' || x.stage === 'archived', 'open|new': (x) => x.stage === 'open', 'unread': (x) => !!x.unread }, first: latest((x) => x.createdAt) });
kind<Review>('reviews', { one: 'review', many: 'reviews', also: 'rating|ratings|star|stars', all: (s) => s.reviews, name: (x) => x.author, who: (x) => x.contactId, made: (x) => x.createdAt, says: (x) => [x.source],
  is: { 'not answered|unanswered|without an answer|no answer|open': (x) => !x.replied, 'answered': (x) => x.replied, 'bad|angry|unhappy|low': (x) => x.rating <= 3, 'good|happy|high': (x) => x.rating >= 4, '(5|five)[ -]?stars?': (x) => x.rating === 5, '(1|one)[ -]?stars?': (x) => x.rating === 1 } });
kind<Visit>('visits', { one: 'visit', many: 'visits', also: 'job|jobs|stop|stops|work|appointment|appointments', all: (s) => (s.visits ?? []).filter((x) => soon(x.end)), every: (s) => s.visits ?? [], name: (x) => x.title, who: (x, s) => s.jobs.find((j) => j.id === x.jobId)?.contactId, day: (x) => x.start, by: (x) => x.userIds, is: { 'past|old': (x) => !soon(x.end) }, first: next((x) => x.start) });
kind<User>('staff', { one: 'worker', many: 'workers', also: 'worker|workers|employee|employees|guy|guys|man|men|crew|team|people|staff', all: (s) => s.users.filter((u) => u.status !== 'disabled'), every: (s) => s.users, name: (u) => u.name, says: (u) => [u.title ?? ''], is: { 'gone|not here any ?more|left': (u) => u.status === 'disabled', 'invited': (u) => u.status === 'invited' } });

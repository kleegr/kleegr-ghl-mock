/**
 * What sets off the rest of the starts (src/data/starts.ts). It watches the lists themselves, so it doesn't matter who changed something: a person, the talking AI or another automation.
 * The everyday ones (a call nobody picked up, an invoice paid) are told by whoever does them, right where it happens. What falls due by the clock stands in automations.ts, `clocked`.
 */
import type { Contact, FocusKind, ID, Step, TriggerKind } from '@/types';
import { allSteps } from '@/data/rules';
import { isMore } from '@/data/starts';
import { usd } from './base';
import type { Happening } from './automations';
import type { StoreState } from './useStore';

/** On while things are put back the way they were: that isn't something that happens. */
export const hush = { on: false };
const CARD: (keyof Contact)[] = ['firstName', 'lastName', 'email', 'phone', 'street', 'town', 'zip', 'companyId'], QUIET = new Set(['leadScore', 'Followers', 'Points', 'type']);
/** "everybody who owes me money", "all customers", "customers who never booked": who that is right now. */
export function folks(s: StoreState, words: string): Contact[] {
  const w = words.toLowerCase(), l = s.audience(words).filter((c) => !c.dnd), no = /n't\b|\bnot\b|\bnever\b/.test(w), has = (list: { contactId: ID }[]) => { const ids = new Set(list.map((x) => x.contactId)); return l.filter((c) => ids.has(c.id) !== no); };
  if (/\bowes?\b|unpaid|open (bill|invoice)|\blate\b/.test(w)) { const ids = new Set(s.invoices.filter((v) => v.status === 'overdue' || v.status === 'sent').map((v) => v.contactId)); return l.filter((c) => ids.has(c.id)); }
  if (/\bconfirm/.test(w)) { const now = Date.now(), ids = new Set(s.appointments.filter((a) => a.status === 'unconfirmed' && !a.blocked && +new Date(a.startTime) > now).map((a) => a.contactId)); return l.filter((c) => ids.has(c.id)); }
  if (/\bpaid\b/.test(w)) return has(s.invoices.filter((v) => v.status === 'paid')); if (/book|appointment|come|was here/.test(w)) return has(s.appointments.filter((a) => a.status !== 'cancelled')); if (/review/.test(w)) return has(s.reviews.filter((r): r is typeof r & { contactId: ID } => !!r.contactId));
  if (/estimate|quote|price/.test(w)) return has(s.estimates); if (/answer|repl|wrote|write/.test(w)) { const v = new Map(s.conversations.map((x) => [x.id, x.contactId])); return has(s.messages.filter((m) => m.direction === 'inbound' && m.channel !== 'call' && v.has(m.conversationId)).map((m) => ({ contactId: v.get(m.conversationId)! }))); }
  const tag = [...new Set(l.flatMap((c) => c.tags))].find((t) => w.includes(t.toLowerCase())); return tag ? l.filter((c) => c.tags.includes(tag)) : l;
}
/** The records of a list that are new, and the ones that were there and changed. */
function* moved<T extends { id: ID }>(now: T[], was: T[]): Generator<{ x: T; old?: T }> { if (now === was) return; const old = new Map(was.map((y) => [y.id, y])); for (const x of now) { const o = old.get(x.id); if (o !== x) yield { x, old: o }; } }

export function watchStarts(s: StoreState, was: StoreState): void {
  if (hush.on || s.plan !== was.plan || s.demoRevision !== was.demoRevision || s.clock !== was.clock) return;
  // nobody waits for any of these: nothing to compare
  const wants = new Set<TriggerKind>(); for (const w of s.workflows) if (w.status === 'published') w.triggers?.forEach((t) => isMore(t.kind) && wants.add(t.kind)); for (const r of s.runs) if (!r.endedAt) allSteps(r.left).forEach((x: Step) => x.kind === 'goal' && x.what && wants.add(x.what as TriggerKind)); if (!wants.size) return;
  const say = (kind: TriggerKind, contactId: ID | undefined, o: Omit<Happening, 'contactId'> & { of?: [FocusKind, ID] } = {}) => { const { of, ...rest } = o; if (contactId && wants.has(kind) && isMore(kind)) s.emit(kind, { contactId, ...rest, ...(of ? { ref: { kind: of[0], id: of[1] } } : {}) }); };

  for (const { x, old } of moved(s.contacts, was.contacts)) {
    // "Number validation": looked at when it comes in or changes
    if (x.phone && x.phone !== old?.phone && !/^1?\d{10}$/.test(x.phone.replace(/\D/g, ''))) say('number.bad', x.id);
    if (!old) continue; const own = (c: Contact) => Object.entries(c.customFields).filter(([k]) => !QUIET.has(k)).map(([k, v]) => `${k}=${v}`).join('|');
    if (CARD.some((k) => x[k] !== old[k]) || own(x) !== own(old)) say('contact.changed', x.id);
    if (x.dnd !== old.dnd) say('contact.dnd', x.id, { only: x.dnd ? 'on' : 'off' });
    for (const t of old.tags) if (!x.tags.includes(t)) say('tag.removed', x.id, { only: t });
    const had = new Map((old.notes ?? []).map((n) => [n.id, n.body])); for (const n of x.notes ?? []) if (!had.has(n.id)) say('note.added', x.id, { vars: { said: n.body } }); else if (had.get(n.id) !== n.body) say('note.changed', x.id, { vars: { said: n.body } });
    const a = Number(old.customFields.leadScore ?? 0), b = Number(x.customFields.leadScore ?? 0); if (a !== b) say('score', x.id, { vars: { from: String(a), to: String(b) } });
  }
  for (const { x, old } of moved(s.tasks, was.tasks)) if (!old) say('task.added', x.contactId, { vars: { service: x.title }, of: ['task', x.id] }); else if (x.status !== old.status && x.status === 'completed') say('task.done', x.contactId, { vars: { service: x.title }, of: ['task', x.id] });
  for (const { x, old } of moved(s.calls, was.calls)) if (!old && x.direction !== 'missed') say('call.done', x.contactId, { only: x.ai ? 'ai' : x.direction, of: ['call', x.id], vars: { said: x.lines?.filter((l) => l.who === 'caller').map((l) => l.text).join(' ') ?? '' } });
  for (const { x, old } of moved(s.calls, was.calls)) if (x.lines?.length && !old?.lines?.length) say('transcript', x.contactId, { of: ['call', x.id] });
  for (const { x, old } of moved(s.messages, was.messages)) {
    if (x.event || x.draft) continue; const who = s.conversations.find((v) => v.id === x.conversationId)?.contactId;
    if ((!old || old.draft) && x.direction === 'outbound' && !x.auto && x.channel !== 'call') say('message.out', who, { only: x.channel, of: ['conversation', x.conversationId] });
    if (x.status === 'failed' && old?.status !== 'failed') say(x.channel === 'email' ? 'email.opened' : 'text.failed', who, x.channel === 'email' ? { only: 'bounced' } : {});
    if (x.status === 'read' && old && old.status !== 'read' && x.channel === 'email' && x.direction === 'outbound') say('email.opened', who);
  }
  if (wants.has('list.changed') && s.lists !== was.lists) for (const l of s.lists) { const b = was.lists.find((y) => y.id === l.id); if (!b || b.rows === l.rows) continue; const who = l.fields.find((f) => f.type === 'customer'); for (const { x, old } of moved(l.rows, b.rows)) { const id = who && String(x.values[who.id] ?? ''), c = s.contacts.find((y) => y.id === id) ?? s.contacts.find((y) => y.lastName && Object.values(x.values).some((v) => typeof v === 'string' && v.includes(y.lastName))); if (!c) continue; for (const f of l.fields) if (x.values[f.id] !== old?.values[f.id] && typeof x.values[f.id] === 'string') say('list.changed', c.id, { only: `${l.many}: ${x.values[f.id]}`, of: ['row', x.id], vars: { service: String(x.values[l.fields[0]?.id] ?? ''), said: String(x.values[f.id]) } }); if (old) say('list.changed', c.id, { only: l.many, of: ['row', x.id] }); } }
  for (const { x, old } of moved(s.appointments, was.appointments)) if (!old && !x.blocked) { say('booking.service', x.contactId, { of: ['appointment', x.id] }); if (/\brent/i.test(`${x.title} ${s.calendars.find((c) => c.id === x.calendarId)?.name ?? ''}`)) say('booking.rental', x.contactId, { of: ['appointment', x.id] }); }
  for (const { x, old } of moved(s.rented, was.rented)) if (!old) say('booking.rental', x.contactId);
  for (const { x, old } of moved(s.opportunities, was.opportunities)) if (old && (x.monetaryValue !== old.monetaryValue || x.name !== old.name || x.ownerId !== old.ownerId || x.source !== old.source || x.tags !== old.tags)) say('deal.changed', x.contactId, { of: ['opportunity', x.id], vars: { amount: usd(x.monetaryValue) } });
  for (const { x, old } of moved(s.estimates, was.estimates)) if (old && x.status === 'declined' && old.status !== 'declined') say('estimate.declined', x.contactId, { of: ['estimate', x.id], vars: { amount: usd(x.total) } });
  for (const { x, old } of moved(s.invoices, was.invoices)) {
    const o = { of: ['invoice', x.id] as [FocusKind, ID], vars: { amount: usd(x.total) } };
    if (!old && x.order) say('order.paid', x.contactId, o); if (x.order?.done && !old?.order?.done) say('order.sent', x.contactId, o);
    if (x.recurring && !old?.recurring && !s.invoices.some((v) => v.id !== x.id && v.contactId === x.contactId && v.recurring && v.name?.split(',')[0] === x.name?.split(',')[0])) say('subscription', x.contactId, { ...o, only: 'new' });
    if (x.recurring && old && x.status === 'paid' && old.status !== 'paid') say('subscription', x.contactId, { ...o, only: 'paid' }); if (x.stoppedAt && !old?.stoppedAt) say('subscription', x.contactId, { ...o, only: 'ended' }); if (x.fail && !old?.fail) say('subscription', x.contactId, { ...o, only: 'failed' });
    if (x.coupon && x.coupon !== old?.coupon) say('coupon.used', x.contactId, o);
  }
  for (const { x, old } of moved(s.productReviews, was.productReviews)) if (!old) say('product.review', x.contactId, { only: String(x.rating), vars: { said: x.body } });
  for (const { x, old } of moved(s.checkouts, was.checkouts)) if (!old) { say('cart.left', x.contactId); say('cart.added', x.contactId); }
  for (const { x, old } of moved(s.tickets, was.tickets)) if (old) { const of: [FocusKind, ID] = ['ticket', x.id]; if (x.stage !== old.stage) say('ticket.changed', x.contactId, { of, only: x.stage === 'resolved' ? 'solved' : x.stage === 'hold' ? 'waiting' : x.stage }); else if (x.priority !== old.priority) say('ticket.changed', x.contactId, { of, only: x.priority }); if (x.thread.length > old.thread.length && x.thread[x.thread.length - 1].from === 'customer') say('ticket.wrote', x.contactId, { of, vars: { said: x.thread[x.thread.length - 1].body } }); }
  for (const { x, old } of moved(s.forms, was.forms)) if (old && x.rows.length > old.rows.length) for (const r of x.rows) if (!old.rows.some((y) => y.id === r.id)) say(/quiz/i.test(x.name) ? 'quiz.done' : /order/i.test(x.name) ? 'order.form' : 'survey.done', r.contactId, { only: x.name });
  for (const { x, old } of moved(s.links, was.links)) if (old) x.clicks.slice(0, Math.max(0, x.clicks.length - old.clicks.length)).forEach((c) => say('link.clicked', c.contactId, { only: x.name }));
  for (const { x, old } of moved(s.clips, was.clips)) if (x.status === 'came' && old?.status !== 'came') say('video.review', x.contactId);
  for (const { x, old } of moved(s.courses, was.courses)) for (const y of x.students) { const o = old?.students.find((z) => z.contactId === y.contactId); if (!o) { say('course.joined', y.contactId, { only: x.name }); say('course.access', y.contactId, { only: x.name }); } else if (y.done.length > o.done.length) { if (!o.done.length) say('course.started', y.contactId, { only: x.name }); say('lesson.done', y.contactId, { only: x.name }); if (y.done.length >= x.lessons.length) say('course.done', y.contactId, { only: x.name }); } }
  for (const { x, old } of moved(s.courses, was.courses)) old?.students.forEach((y) => { if (!x.students.some((z) => z.contactId === y.contactId)) say('course.off', y.contactId, { only: x.name }); });
  for (const { x, old } of moved(s.groups, was.groups)) { x.members.forEach((id) => { if (old && !old.members.includes(id)) say('group.joined', id, { only: x.name }); }); old?.members.forEach((id) => { if (!x.members.includes(id)) say('group.left', id, { only: x.name }); }); if (old && x.posts.length > old.posts.length) x.posts.forEach((p) => { if (!old.posts.some((q) => q.id === p.id)) say('group.post', p.by, { only: x.name }); }); }
  for (const { x, old } of moved(s.events, was.events)) if (old && x.guests.length > old.guests.length) x.guests.forEach((y) => { if (!old.guests.some((z) => z.contactId === y.contactId)) say('event.joined', y.contactId, { only: x.name }); });
  for (const { x, old } of moved(s.certificates, was.certificates)) if (old && x.given.length > old.given.length) x.given.forEach((y) => { if (!old.given.some((z) => z.contactId === y.contactId && z.at === y.at)) say('certificate', y.contactId, { only: x.name }); });
  for (const { x, old } of moved(s.portal, was.portal)) if (x.lastAt && x.lastAt !== old?.lastAt) say(old?.lastAt ? 'portal.login' : 'portal.signup', x.contactId);
  for (const { x, old } of moved(s.rowTies, was.rowTies)) if (!old) for (const id of [x.a, x.b]) if (s.contacts.some((c) => c.id === id)) say('link.made', id);
  for (const { x, old } of moved(s.files, was.files)) if (!old && x.contactId) say('portal.file', x.contactId, { only: x.name });
}

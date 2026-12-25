/**
 * The cards one can choose from in "Edit dashboard", by the groups and the names they have in Kleegr.
 * Each one is only a question to the records: how many, how much by what, how it went day by day.
 * `name` and `line` stand in the list, `of` counts it, for the chosen days.
 */
import type { StoreState } from '@/store/useStore';
import type { ID, OwnList } from '@/types';
import { roll } from '@/data/rand';
import { traffic } from '../sites/traffic';
import type { MetricsCtx } from './metrics';

export type Shown =
  | { n: number; as?: 'money' | 'percent' | 'time' | 'stars' }
  | { parts: [string, number][]; as?: 'money'; lying?: boolean }
  | { line: [string, number][]; as?: 'money' }
  | { heads: string[]; rows: string[][] };
export type Draw = 'number' | 'ring' | 'curve' | 'bars' | 'table';
export interface Metric { id: string; name: string; line: string; draw: Draw; of: (x: X) => Shown }
export interface Group { name: string; list: Metric[] }
export interface X { s: StoreState; c: MetricsCtx }

const DAY = 864e5, sum = (l: number[]) => l.reduce((a, b) => a + b, 0), cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).replace(/_/g, ' ');
const start = (x: X) => x.c.range.since ?? Date.now() - 365 * DAY, end = (x: X) => x.c.range.until ?? Date.now() + DAY;
const inDays = <T,>(x: X, l: T[], at: (t: T) => string | undefined) => l.filter((t) => { const v = at(t); if (!v) return false; const n = +new Date(v); return n >= start(x) && n < end(x); });
const num = (l: unknown[]): Shown => ({ n: l.length });
/** So many of each, the most first. What has no word is "None". */
export const by = <T,>(l: T[], key: (t: T) => string | undefined, much: (t: T) => number = () => 1, most = 8): [string, number][] => { const m = new Map<string, number>(); l.forEach((t) => { const k = key(t) || 'None'; m.set(k, (m.get(k) ?? 0) + much(t)); }); return [...m].sort((a, b) => b[1] - a[1]).slice(0, most); };
/** Over the chosen days: by the day up to five weeks, by the week up to half a year, then by the month. */
export function over<T>(x: X, l: T[], at: (t: T) => string | undefined, much: (t: T) => number = () => 1): [string, number][] {
  const a = start(x), b = Math.min(end(x), Date.now() + DAY), n = Math.max(1, Math.round((b - a) / DAY)), step = n <= 35 ? 1 : n <= 182 ? 7 : 30, out: [string, number][] = [];
  for (let t = a; t < b; t += step * DAY) out.push([new Date(t).toLocaleDateString('en-US', step === 30 ? { month: 'short' } : { month: 'short', day: 'numeric' }), 0]);
  l.forEach((q) => { const v = at(q); if (!v) return; const i = Math.floor((+new Date(v) - a) / (step * DAY)); if (i >= 0 && i < out.length) out[i][1] += much(q); }); return out;
}
const me = (x: X) => (x.s.users.find((u) => u.isCurrentUser) ?? x.s.users[0])?.id;
const who = (x: X, id?: ID) => x.s.users.find((u) => u.id === id)?.name;
const month = (back = 0) => { const d = new Date(); return [new Date(d.getFullYear(), d.getMonth() - back, 1).getTime(), new Date(d.getFullYear(), d.getMonth() - back + 1, 1).getTime()] as const; };
const inMonth = (iso: string | undefined, back = 0) => { const [a, b] = month(back), t = iso ? +new Date(iso) : 0; return t >= a && t < b; };
const weekBack = (iso: string) => +new Date(iso) > Date.now() - 7 * DAY;
const ofDays = (x: X) => Math.min(12, (end(x) - start(x)) / DAY / 30);

const M = (id: string, name: string, line: string, draw: Draw, of: Metric['of']): Metric => ({ id, name, line, draw, of });
const people = (x: X) => inDays(x, x.s.contacts, (c) => c.createdAt), meets = (x: X) => inDays(x, x.s.appointments.filter((a) => !a.blocked), (a) => a.startTime), deals = (x: X) => inDays(x, x.s.opportunities, (o) => o.updatedAt), state = (x: X, w: string) => deals(x).filter((o) => o.status === w), worth = (l: { monetaryValue: number }[]) => sum(l.map((o) => o.monetaryValue));
const calls = (x: X) => inDays(x, x.s.calls, (c) => c.createdAt), incoming = (x: X) => calls(x).filter((c) => c.direction !== 'outbound'), outgoing = (x: X) => calls(x).filter((c) => c.direction === 'outbound'), avg = (l: number[]) => (l.length ? sum(l) / l.length : 0), long = (l: { durationSec: number }[]) => l.map((c) => c.durationSec);
const said = (x: X, ch: string) => inDays(x, x.s.messages.filter((m) => m.channel === ch && !m.event && !m.draft), (m) => m.createdAt), out = (x: X, ch: string) => said(x, ch).filter((m) => m.direction === 'outbound');
const paid = (x: X) => inDays(x, x.s.invoices.filter((v) => v.status === 'paid' && !v.voidAt), (v) => v.paidAt ?? v.issuedAt), total = (l: { total: number }[]) => sum(l.map((v) => v.total));
const talks = (x: X) => x.s.conversations.filter((c) => !c.group), unread = (x: X) => talks(x).filter((c) => c.unread), WAY: Record<string, string> = { sms: 'SMS', email: 'Email', whatsapp: 'WhatsApp', webchat: 'Live chat', call: 'Call', facebook: 'Facebook', instagram: 'Instagram' }, way = (c: string) => WAY[c] ?? cap(c);
const views = (x: X) => { const t = traffic(x.s.pages, x.s.forms); return { t, days: t.days.map((d): [string, number] => [new Date(d.d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), d.v]), one: (t.all / t.days.length) * 30 * ofDays(x) }; };
const ads = (x: X, p: 'google' | 'facebook') => x.s.ads.filter((a) => a.place === p), ad = (x: X, p: 'google' | 'facebook', k: 'spent' | 'seen' | 'clicks' | 'leads') => sum(ads(x, p).map((a) => a[k])) * ofDays(x), adBy = (x: X, p: 'google' | 'facebook', k: 'spent' | 'seen' | 'clicks' | 'leads', f = 1): [string, number][] => ads(x, p).map((a): [string, number] => [a.name, Math.round(a[k] * ofDays(x) * f)]).sort((a, b) => b[1] - a[1]);
/** A sum spread over the chosen days, always the same way for the same thing. */
const spread = (x: X, all: number, key: string): [string, number][] => { const l = over(x, [], () => undefined), w = l.map((_, i) => 0.5 + roll(`${key}${i}`)), t = sum(w) || 1; return l.map(([d], i) => [d, Math.round((all * w[i]) / t)]); };
const posts = (x: X) => inDays(x, x.s.posts.filter((p) => p.status !== 'draft' && +new Date(p.at) <= Date.now()), (p) => p.at), places = (x: X, much: (p: X['s']['posts'][number]) => number) => { const m = new Map<string, number>(); posts(x).forEach((p) => p.to.forEach((t) => m.set(cap(t), (m.get(cap(t)) ?? 0) + much(p) / p.to.length))); return [...m].map(([k, v]): [string, number] => [k, Math.round(v)]).sort((a, b) => b[1] - a[1]); };
const seenOf = (p: { id: string; likes: number }) => p.likes * 14 + Math.round(roll(p.id) * 90), shares = (p: { id: string; likes: number }) => Math.round(p.likes * 0.12 * (0.5 + roll(`s${p.id}`)));
const reviews = (x: X) => inDays(x, x.s.reviews, (r) => r.createdAt), asked = (x: X) => inDays(x, x.s.reviewRequests, (r) => r.at), mood = (r: { rating: number }) => (r.rating > 3 ? 'Positive' : r.rating === 3 ? 'Neutral' : 'Negative');
const mail = (x: X) => { const c = inDays(x, x.s.campaigns.filter((k) => k.type === 'email' && k.status === 'sent'), (k) => k.sentAt), m = out(x, 'email').length, all = sum(c.map((k) => k.metrics.delivered ?? k.audienceSize)) + m, part = (k: 'openRate' | 'clickRate' | 'replyRate' | 'bounceRate' | 'optOutRate') => Math.round(sum(c.map((q) => ((q.metrics[k] ?? 0) / 100) * (q.metrics.delivered ?? q.audienceSize)))); return { all, part }; };
const rows = (heads: string[], l: string[][]): Shown => ({ heads, rows: l }), dollars = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

const GROUPS: Group[] = [
  { name: 'Contacts', list: [
    M('contacts.count', 'Contacts count', 'See your total Contacts', 'number', (x) => num(people(x))), M('contacts.source', 'Contacts by source', 'Compare Contacts by source', 'ring', (x) => ({ parts: by(people(x), (c) => c.source) })),
    M('contacts.top', 'Top sources for Contacts created', 'See your top Contact sources', 'bars', (x) => ({ parts: by(people(x), (c) => c.source, undefined, 5), lying: true })), M('contacts.tags', 'Contacts counts by tags', 'Compare Contacts by tag', 'ring', (x) => ({ parts: by(people(x).flatMap((c) => c.tags), (t) => t) })),
    M('contacts.active', 'Contacts counts by activity', 'Compare Contacts by activity', 'ring', (x) => ({ parts: by(x.s.contacts, (c) => { const d = (Date.now() - +new Date(c.lastActivityAt)) / DAY; return d < 7 ? 'This week' : d < 30 ? 'This month' : 'Longer ago'; }) })),
    M('contacts.type', 'Contacts counts by type', 'Compare Contacts by type', 'ring', (x) => { const has = new Set(x.s.invoices.filter((v) => v.status !== 'draft').map((v) => v.contactId)); return { parts: by(people(x), (c) => (has.has(c.id) ? 'Customer' : 'Lead')) }; }),
    M('contacts.owner', 'Contacts by owner', 'Compare Contacts by owner', 'ring', (x) => ({ parts: by(people(x), (c) => who(x, c.ownerId)) })), M('contacts.firm', 'Contacts by Company name', 'Compare Contacts by company', 'bars', (x) => ({ parts: by(x.s.contacts.filter((c) => c.companyId), (c) => x.s.companies.find((f) => f.id === c.companyId)?.name), lying: true })),
    M('contacts.over', 'Contacts count over time', 'Track new Contacts over time', 'curve', (x) => ({ line: over(x, x.s.contacts, (c) => c.createdAt) })), M('contacts.mine', 'Contacts count (logged in user)', 'See Contacts assigned to you', 'number', (x) => num(people(x).filter((c) => c.ownerId === me(x)))),
    M('contacts.mail', 'Contacts with email', 'See Contacts you can email', 'number', (x) => num(people(x).filter((c) => c.email))), M('contacts.nomail', 'Contacts without email', 'See Contacts missing an email', 'number', (x) => num(people(x).filter((c) => !c.email))),
    M('contacts.phone', 'Contacts with phone number', 'See Contacts you can call', 'number', (x) => num(people(x).filter((c) => c.phone))), M('contacts.nophone', 'Contacts without phone number', 'See Contacts missing a number', 'number', (x) => num(people(x).filter((c) => !c.phone))),
    M('contacts.all', 'Total Contacts count (till date)', 'See all Contacts created', 'number', (x) => num(x.s.contacts)), M('contacts.month', 'Total Contacts count (this month)', 'See Contacts created this month', 'number', (x) => num(x.s.contacts.filter((c) => inMonth(c.createdAt)))),
  ] },
  { name: 'Appointments', list: [
    M('meets.count', 'Appointment count', 'See your total appointments', 'number', (x) => num(meets(x))), M('meets.over', 'Appointment count over date range', 'Track appointments over your date range', 'curve', (x) => ({ line: over(x, x.s.appointments.filter((a) => !a.blocked), (a) => a.startTime) })),
    M('meets.state', 'Appointment count by status', 'Compare appointments by status', 'ring', (x) => ({ parts: by(meets(x), (a) => cap(a.status)) })), M('meets.cal', 'Appointment count by calendar group', 'Compare appointments by calendar group', 'ring', (x) => ({ parts: by(meets(x), (a) => x.s.calendars.find((c) => c.id === a.calendarId)?.name) })),
    M('meets.source', 'Appointment count by source', 'Compare appointments by booking source', 'ring', (x) => ({ parts: by(meets(x), (a) => (a.online ? 'Booking page' : 'By hand')) })), M('meets.next', 'Upcoming appointments (next week)', 'Track appointments coming up next week', 'table', (x) => next(x)),
    M('meets.nextmine', 'Upcoming appointments (next week – logged-in user)', 'Track your appointments coming up next week', 'table', (x) => next(x, me(x))), M('meets.booked', 'Last month booked appointments', 'Track bookings across last month', 'number', (x) => num(x.s.appointments.filter((a) => !a.blocked && inMonth(a.createdAt ?? a.startTime, 1)))),
    M('meets.service', 'Appointment count by service', 'Compare appointments by service', 'bars', (x) => ({ parts: by(meets(x), (a) => x.s.products.find((p) => p.id === a.serviceId)?.name ?? a.title.split(/[,:]/)[0]), lying: true })),
    M('meets.who', 'Appointment count by owner', 'Compare appointments by team member', 'ring', (x) => ({ parts: by(meets(x), (a) => who(x, a.userId)) })),
    M('meets.gone', 'Cancelled service revenue', 'See revenue lost to cancellations', 'number', (x) => ({ n: sum(meets(x).filter((a) => a.status === 'cancelled').map((a) => x.s.products.find((p) => p.id === a.serviceId)?.price ?? 0)), as: 'money' })),
  ] },
  { name: 'Opportunities', list: [
    M('deals.open', 'Opened Opportunities', 'See how many are open', 'number', (x) => num(state(x, 'open'))), M('deals.won', 'Won Opportunities', 'See how many were won', 'number', (x) => num(state(x, 'won'))), M('deals.lost', 'Lost Opportunities', 'See how many were lost', 'number', (x) => num(state(x, 'lost'))),
    M('deals.why', 'Lost Opportunities by reason', 'Compare Opportunities by lost reason', 'ring', (x) => ({ parts: by(state(x, 'lost'), (o) => o.lostWhy) })), M('deals.left', 'Abandoned Opportunities', 'See how many were abandoned', 'number', (x) => num(state(x, 'abandoned'))),
    M('deals.count', 'Opportunity count', 'See your total Opportunities', 'number', (x) => num(deals(x))), M('deals.over', 'Opportunity counts over time', 'Track Opportunities over time', 'curve', (x) => ({ line: over(x, x.s.opportunities, (o) => o.createdAt) })),
    M('deals.overmoney', 'Opportunity revenue over time', 'Track Opportunity value over time', 'curve', (x) => ({ line: over(x, x.s.opportunities, (o) => o.createdAt, (o) => o.monetaryValue), as: 'money' })), M('deals.state', 'Opportunity counts by status', 'Compare Opportunities by status', 'ring', (x) => ({ parts: by(deals(x), (o) => cap(o.status)) })),
    M('deals.openmoney', 'Opened Opportunity value', 'See your open Opportunity value', 'number', (x) => ({ n: worth(state(x, 'open')), as: 'money' })), M('deals.lostmoney', 'Lost Opportunity value', 'See the sum of Opportunity values of all your lost opportunities', 'number', (x) => ({ n: worth(state(x, 'lost')), as: 'money' })),
    M('deals.leftmoney', 'Abandoned Opportunity value', 'See the sum of Opportunity values of all your abandoned opportunities', 'number', (x) => ({ n: worth(state(x, 'abandoned')), as: 'money' })), M('deals.wonmoney', 'Won Opportunity value', 'See your won Opportunity value', 'number', (x) => ({ n: worth(state(x, 'won')), as: 'money' })),
    M('deals.money', 'Total Opportunity value', 'See your total Opportunity value', 'number', (x) => ({ n: worth(deals(x)), as: 'money' })), M('deals.mine', 'Won Opportunities this month (for you)', 'See your wins this month', 'number', (x) => num(x.s.opportunities.filter((o) => o.status === 'won' && o.ownerId === me(x) && inMonth(o.updatedAt)))),
    M('deals.wonmonth', 'Won Opportunities value this month', 'See total won value this month', 'number', (x) => ({ n: worth(x.s.opportunities.filter((o) => o.status === 'won' && inMonth(o.updatedAt))), as: 'money' })),
  ] },
  { name: 'Visitor data', list: [
    M('site.views', 'Total website views', 'See total views across websites', 'number', (x) => ({ n: Math.round(views(x).one) })), M('site.people', 'Unique website views', 'See unique views across websites', 'number', (x) => ({ n: Math.round(views(x).one * 0.61) })), M('site.trend', 'Website views trend', 'Track website views over time', 'curve', (x) => ({ line: views(x).days })),
    M('site.pages', 'Top websites by unique views', 'Compare your most-viewed websites', 'bars', (x) => { const v = views(x); return { parts: x.s.pages.filter((p) => p.published).map((p): [string, number] => [p.name, v.t.page(p.id)]).sort((a, b) => b[1] - a[1]).slice(0, 6), lying: true }; }),
    M('site.forms', 'Total opt-ins (all funnels)', 'See opt-ins across all funnels', 'number', (x) => num(inDays(x, x.s.forms.flatMap((f) => f.rows), (r) => r.at))),
  ] },
  { name: 'Emails', list: [
    M('mail.sent', 'Accepted emails', 'See how many were accepted', 'number', (x) => ({ n: mail(x).all })), M('mail.there', 'Delivered emails', 'See how many were delivered', 'number', (x) => { const m = mail(x); return { n: m.all - m.part('bounceRate') }; }), M('mail.open', 'Opened emails', 'See how many were opened', 'number', (x) => ({ n: mail(x).part('openRate') })),
    M('mail.click', 'Clicked emails', 'See how many got clicks', 'number', (x) => ({ n: mail(x).part('clickRate') })), M('mail.reply', 'Replied emails', 'See how many got replies', 'number', (x) => ({ n: mail(x).part('replyRate') + said(x, 'email').filter((m) => m.direction === 'inbound').length })), M('mail.back', 'Soft bounced emails', 'See how many temporarily bounced', 'number', (x) => ({ n: mail(x).part('bounceRate') })),
    M('mail.off', 'Un-subscribed emails', 'See how many recipients unsubscribed', 'number', (x) => ({ n: mail(x).part('optOutRate') })), M('mail.domain', 'Emails by domain', 'Compare emails by domain', 'ring', (x) => ({ parts: by(x.s.contacts.filter((c) => c.email), (c) => c.email.split('@')[1]) })),
  ] },
  { name: 'SMS', list: [
    M('sms.state', 'SMS by status', 'Compare outbound texts by status (Sent, Delivered, Failed, Pending)', 'ring', (x) => ({ parts: by(out(x, 'sms'), (m) => cap(m.status === 'read' ? 'delivered' : m.status ?? 'delivered')) })), M('sms.in', 'Incoming SMS count', 'See how many texts you received', 'number', (x) => num(said(x, 'sms').filter((m) => m.direction === 'inbound'))),
    M('sms.from', 'SMS by source type', 'Compare outbound texts by source (Workflow, Campaign, Bulk Action, or Other)', 'ring', (x) => ({ parts: by(out(x, 'sms'), (m) => (m.auto ? 'Workflow' : 'By hand')) })), M('sms.who', 'SMS by sender', 'Compare outbound texts by sender', 'ring', (x) => ({ parts: by(out(x, 'sms'), (m) => (m.auto ? 'By itself' : who(x, m.by) ?? 'Team')) })),
    M('sms.over', 'SMS volume over time', 'Track texts sent over time', 'curve', (x) => ({ line: over(x, x.s.messages.filter((m) => m.channel === 'sms' && m.direction === 'outbound' && !m.event && !m.draft), (m) => m.createdAt) })),
  ] },
  { name: 'Calls', list: [
    M('calls.in', 'Incoming calls by status', 'Compare incoming calls by status', 'ring', (x) => ({ parts: by(incoming(x), (c) => (c.direction === 'missed' ? (c.voicemailTranscript ? 'Voicemail' : 'No answer') : 'Answered')) })), M('calls.out', 'Outgoing calls by status', 'Compare outgoing calls by status', 'ring', (x) => ({ parts: by(outgoing(x), (c) => (c.durationSec ? 'Answered' : 'No answer')) })),
    M('calls.intime', 'Incoming calls total call duration', 'See total incoming call duration', 'number', (x) => ({ n: sum(long(incoming(x))), as: 'time' })), M('calls.outtime', 'Outgoing calls total call duration', 'See total outgoing call duration', 'number', (x) => ({ n: sum(long(outgoing(x))), as: 'time' })),
    M('calls.inavg', 'Incoming calls average call duration', 'See average duration of incoming calls', 'number', (x) => ({ n: avg(long(incoming(x)).filter(Boolean)), as: 'time' })), M('calls.outavg', 'Outgoing calls average call duration', 'See average outgoing call length', 'number', (x) => ({ n: avg(long(outgoing(x)).filter(Boolean)), as: 'time' })),
    M('calls.who', 'Total calls placed by call attendee', 'Compare outgoing calls by team member', 'ring', (x) => ({ parts: by(outgoing(x), (c) => who(x, c.answeredBy) ?? 'Team') })), M('calls.over', 'Calls over time', 'Track calls day by day', 'curve', (x) => ({ line: over(x, x.s.calls, (c) => c.createdAt) })),
  ] },
  { name: 'Conversations', list: [
    M('talk.unread', 'Total unread messages', 'See messages needing a reply', 'number', (x) => num(unread(x))), M('talk.unreadall', 'Total unread conversations', 'See conversations still unread', 'number', (x) => num(unread(x))), M('talk.today', 'Total unread conversations today', "See today's unread conversations", 'number', (x) => num(unread(x).filter((c) => new Date(c.lastMessageAt).toDateString() === new Date().toDateString()))),
    M('talk.way', 'Total unread conversations by channel', 'Shows the distribution of unread conversations based on the channel type of the last message.', 'ring', (x) => ({ parts: by(unread(x), (c) => way(c.channel)) })), M('talk.whose', 'Unread conversations by assignee', 'Compare unread conversations by assignee', 'ring', (x) => ({ parts: by(unread(x), (c) => who(x, c.assignedTo) ?? 'Unassigned') })),
    M('talk.mineunread', 'Unread conversations (logged in user)', 'See your unread conversations', 'number', (x) => num(unread(x).filter((c) => c.assignedTo === me(x)))), M('talk.all', 'Conversations distribution by assignee', 'Compare conversations by assignee', 'ring', (x) => ({ parts: by(talks(x), (c) => who(x, c.assignedTo) ?? 'Unassigned') })),
    M('talk.mine', 'Assigned conversations (logged in user)', 'See conversations assigned to you', 'number', (x) => num(talks(x).filter((c) => c.assignedTo === me(x)))), M('talk.none', 'Total unassigned conversations', 'See conversations awaiting assignment', 'number', (x) => num(talks(x).filter((c) => !c.assignedTo))),
    M('talk.last', 'Last message distribution by channels', 'Compare latest messages by channel', 'ring', (x) => ({ parts: by(talks(x), (c) => way(c.channel)) })), M('talk.week', 'New conversations started (this week)', 'Track new conversations started this week', 'number', (x) => { const first = new Map<ID, string>(); x.s.messages.forEach((m) => { const f = first.get(m.conversationId); if (!f || m.createdAt < f) first.set(m.conversationId, m.createdAt); }); return { n: [...first.values()].filter(weekBack).length }; }),
  ] },
  { name: 'Payments', list: [
    M('pay.last', 'Total revenue (last month)', "See last month's total revenue", 'number', (x) => ({ n: total(x.s.invoices.filter((v) => v.status === 'paid' && inMonth(v.paidAt ?? v.issuedAt, 1))), as: 'money' })), M('pay.trend', 'Total revenue trend', 'Track total revenue over time', 'curve', (x) => ({ line: over(x, paid(x), (v) => v.paidAt ?? v.issuedAt, (v) => v.total), as: 'money' })),
    M('pay.once', 'One-time revenue trend', 'Track one-time revenue over time', 'curve', (x) => ({ line: over(x, paid(x).filter((v) => !v.recurring), (v) => v.paidAt ?? v.issuedAt, (v) => v.total), as: 'money' })), M('pay.again', 'Recurring revenue trend (subscription)', 'Track recurring revenue over time', 'curve', (x) => ({ line: over(x, paid(x).filter((v) => v.recurring), (v) => v.paidAt ?? v.issuedAt, (v) => v.total), as: 'money' })),
    M('pay.people', 'Paying customer trend', 'Track paying customers over time', 'curve', (x) => ({ line: over(x, paid(x), (v) => v.paidAt ?? v.issuedAt) })), M('pay.how', 'Revenue by channels', 'Compare revenue by channel', 'ring', (x) => ({ parts: by(paid(x), (v) => cap(v.paidBy ?? 'card'), (v) => v.total), as: 'money' })),
    M('pay.sent', 'Invoice sent trend', 'Track invoices sent over time', 'curve', (x) => ({ line: over(x, x.s.invoices.filter((v) => v.status !== 'draft'), (v) => v.sentAt ?? v.issuedAt) })), M('pay.in', 'Invoice paid trend', 'Track invoices paid over time', 'curve', (x) => ({ line: over(x, paid(x), (v) => v.paidAt ?? v.issuedAt) })),
    M('pay.late', 'Overdue invoices', 'See what is past its day', 'number', (x) => ({ n: total(x.s.invoices.filter((v) => v.status === 'overdue')), as: 'money' })),
  ] },
  { name: 'Meta Ads', list: [
    ...adCards('facebook', 'meta', ['Meta ad clicks', 'Amount spent', 'Ad impressions', 'Conversions']),
    M('meta.reach', 'Reach', 'See how many people you reached', 'number', (x) => ({ n: Math.round(ad(x, 'facebook', 'seen') * 0.64) })), M('meta.cpm', 'Average CPM', 'See your cost per thousand impressions', 'number', (x) => { const n = ad(x, 'facebook', 'seen'); return { n: n ? (ad(x, 'facebook', 'spent') / n) * 1000 : 0, as: 'money' }; }),
  ] },
  { name: 'Google Ads', list: adCards('google', 'gads', ['Total clicks', 'Total cost', 'Total impressions', 'Total conversions']) },
  { name: 'Social Planner', list: [
    M('posts.count', 'Total posts', 'See how many posts you published', 'number', (x) => num(posts(x))), M('posts.place', 'Posts by social', 'Compare posts by platform', 'ring', (x) => ({ parts: places(x, (p) => p.to.length) })), M('posts.days', 'Daily post count', 'Track posts published day by day', 'curve', (x) => ({ line: over(x, posts(x), (p) => p.at) })),
    M('posts.seen', 'Total impressions', 'See your total impressions', 'number', (x) => ({ n: sum(posts(x).map(seenOf)) })), M('posts.seenby', 'Impressions by social', 'Compare impressions by platform', 'ring', (x) => ({ parts: places(x, seenOf) })), M('posts.likes', 'Total likes', 'See your total likes', 'number', (x) => ({ n: sum(posts(x).map((p) => p.likes)) })), M('posts.likesby', 'Likes by social', 'Compare likes by platform', 'ring', (x) => ({ parts: places(x, (p) => p.likes) })),
    M('posts.said', 'Total comments', 'See your total comments', 'number', (x) => ({ n: sum(posts(x).map((p) => p.answers)) })), M('posts.shares', 'Total shares', 'See your total shares', 'number', (x) => ({ n: sum(posts(x).map(shares)) })),
  ] },
  { name: 'Reputation', list: [
    M('stars.asked', 'Requests sent', 'See how many review requests you sent', 'number', (x) => num(asked(x))), M('stars.way', 'Requests by channel', 'Compare review requests by channel', 'ring', (x) => ({ parts: by(asked(x), (r) => way(r.channel)) })), M('stars.state', 'Requests by status', 'Compare review requests by delivery status', 'ring', (x) => ({ parts: by(asked(x), (r) => cap(r.status)) })), M('stars.askover', 'Requests trend', 'Track review requests sent over time', 'curve', (x) => ({ line: over(x, x.s.reviewRequests, (r) => r.at) })),
    M('stars.count', 'Total reviews', 'See your total reviews', 'number', (x) => num(reviews(x))), M('stars.rating', 'Reviews by rating', 'Compare reviews by star rating', 'bars', (x) => ({ parts: [5, 4, 3, 2, 1].map((n): [string, number] => [`${n} star${n > 1 ? 's' : ''}`, reviews(x).filter((r) => r.rating === n).length]), lying: true })), M('stars.mood', 'Reviews by sentiment', 'Compare reviews by sentiment', 'ring', (x) => ({ parts: by(reviews(x), mood) })),
    M('stars.from', 'Reviews by source', 'Compare reviews by connected platform', 'ring', (x) => ({ parts: by(reviews(x), (r) => cap(r.source)) })), M('stars.over', 'Reviews trend', 'Track reviews received over time', 'curve', (x) => ({ line: over(x, x.s.reviews, (r) => r.createdAt) })), M('stars.avg', 'Average rating', 'See your average star rating', 'number', (x) => ({ n: avg(reviews(x).map((r) => r.rating)), as: 'stars' })),
    M('stars.said', 'Response rate', 'See the share of reviews you answered', 'number', (x) => { const l = reviews(x); return { n: l.length ? l.filter((r) => r.replied).length / l.length : 0, as: 'percent' }; }),
  ] },
  { name: 'Google Analytics', list: [
    M('ga.users', 'Total users', 'See total website visitors', 'number', (x) => ({ n: Math.round(views(x).one * 0.61) })), M('ga.new', 'New users', 'See first-time website visitors', 'number', (x) => ({ n: Math.round(views(x).one * 0.44) })), M('ga.over', 'Sessions over time', 'Track sessions over time', 'curve', (x) => ({ line: views(x).days.map(([d, v]): [string, number] => [d, Math.round(v * 0.76)]) })),
    M('ga.stay', 'Engagement rate', 'See how actively visitors engage', 'number', () => ({ n: 0.58, as: 'percent' })), M('ga.way', 'Sessions by channel', 'Compare sessions by traffic channel', 'ring', (x) => { const n = views(x).one * 0.76; return { parts: ([['Organic search', 0.36], ['Direct', 0.27], ['Social', 0.17], ['Referral', 0.12], ['Paid search', 0.08]] as const).map(([k, p]): [string, number] => [k, Math.round(n * p)]) }; }),
    M('ga.on', 'Device category breakdown', 'Compare visits by device type', 'ring', (x) => { const n = views(x).one; return { parts: ([['Mobile', 0.68], ['Desktop', 0.27], ['Tablet', 0.05]] as const).map(([k, p]): [string, number] => [k, Math.round(n * p)]) }; }),
  ] },
];
function adCards(p: 'google' | 'facebook', id: string, [clicks, cost, seen, leads]: string[]): Metric[] {
  return [
    M(`${id}.clicks`, clicks, 'See clicks on your ads', 'number', (x) => ({ n: Math.round(ad(x, p, 'clicks')) })), M(`${id}.cost`, cost, 'See your total ad spend', 'number', (x) => ({ n: ad(x, p, 'spent'), as: 'money' })), M(`${id}.costover`, 'Cost over time', 'Track ad spend over time', 'curve', (x) => ({ line: spread(x, ad(x, p, 'spent'), `${id}c`), as: 'money' })), M(`${id}.seen`, seen, 'See how often your ads appear', 'number', (x) => ({ n: Math.round(ad(x, p, 'seen')) })),
    M(`${id}.leads`, leads, 'See conversions from your ads', 'number', (x) => ({ n: Math.round(ad(x, p, 'leads')) })), M(`${id}.over`, 'Clicks over time', 'Track clicks over time', 'curve', (x) => ({ line: spread(x, ad(x, p, 'clicks'), `${id}k`) })), M(`${id}.cpc`, 'CPC (cost per click)', 'See your average cost per click', 'number', (x) => { const n = ad(x, p, 'clicks'); return { n: n ? ad(x, p, 'spent') / n : 0, as: 'money' }; }),
    M(`${id}.by`, 'Clicks by campaign', 'Compare clicks by campaign', 'bars', (x) => ({ parts: adBy(x, p, 'clicks'), lying: true })), M(`${id}.byleads`, 'Conversions by campaign', 'Compare conversions by campaign', 'bars', (x) => ({ parts: adBy(x, p, 'leads'), lying: true })),
  ];
}
function next(x: X, of?: ID): Shown {
  const l = x.s.appointments.filter((a) => !a.blocked && a.status !== 'cancelled' && +new Date(a.startTime) > Date.now() && +new Date(a.startTime) < Date.now() + 7 * DAY && (!of || a.userId === of)).sort((a, b) => a.startTime.localeCompare(b.startTime)).slice(0, 12);
  return rows(['Contact', 'Appointment', 'When'], l.map((a) => { const c = x.s.contacts.find((q) => q.id === a.contactId); return [c ? `${c.firstName} ${c.lastName}`.trim() : '', a.title, new Date(a.startTime).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })]; }));
}
/** Every list of his own brings its cards along: how many, over time, the table, and one for each choice in it. */
const ofList = (l: OwnList): Group => ({ name: l.many, list: [
  M(`list:${l.id}:total`, `Total ${l.many}`, `Shows the total number of ${l.many} records`, 'number', ({ s }) => num(s.lists.find((q) => q.id === l.id)?.rows ?? [])), M(`list:${l.id}:over`, `Total ${l.many} over time`, `Shows trend of ${l.many} created over time using date field`, 'curve', (x) => ({ line: over(x, x.s.lists.find((q) => q.id === l.id)?.rows ?? [], (r) => r.createdAt) })),
  M(`list:${l.id}:table`, `${l.many} table view`, `Table showing all records of ${l.many} with selected fields and filters`, 'table', ({ s }) => { const q = s.lists.find((y) => y.id === l.id), f = q?.fields.slice(0, 4) ?? []; return rows(f.map((y) => y.name), (q?.rows ?? []).slice(0, 30).map((r) => f.map((y) => { const v = r.values[y.id], c = y.type === 'customer' && s.contacts.find((k) => k.id === v); return c ? `${c.firstName} ${c.lastName}`.trim() : y.type === 'money' && typeof v === 'number' ? dollars(v) : y.type === 'date' && v ? new Date(String(v)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : String(v ?? ''); }))); }),
  ...l.fields.filter((f) => f.type === 'choice').map((f) => M(`list:${l.id}:by:${f.id}`, `${f.name} breakdown`, `Shows distribution of ${l.many} records by ${f.name}`, 'ring', ({ s }) => ({ parts: by(s.lists.find((q) => q.id === l.id)?.rows ?? [], (r) => String(r.values[f.id] ?? '')) }))),
] });
export const groupsFor = (lists: OwnList[]): Group[] => [...GROUPS, ...lists.map(ofList)];
export const metricOf = (id: string | undefined, lists: OwnList[]): Metric | undefined => { if (!id) return undefined; const l = id.startsWith('list:') ? lists.filter((q) => q.id === id.split(':')[1]).map(ofList) : GROUPS; for (const g of l) { const m = g.list.find((x) => x.id === id); if (m) return m; } return undefined; };
/** "Recommended for your business". */
export const FIRST = ['contacts.count', 'deals.open', 'site.views', 'meets.count'];

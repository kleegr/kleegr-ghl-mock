/** The new help desk (CRM > Help desk): its statuses, its clock, what one sets in it, and the small pieces. The tickets are the same ones as everywhere. */
import { create } from 'zustand';
import type { ReactNode } from 'react';
import type { Contact, Hours, ID, Knowledge, Ticket } from '@/types';
import { useStore } from '@/store/useStore';
import { nowIso } from '@/store/base';
import { addDays, at, dayEnd, dayKey, DAY, OPEN, startOfDay, workday } from '@/data/hours';
import { cx, fullName } from '@/utils';
import { perVisitor } from '@/utils/perVisitor';

/** One line of a list he sets himself: a status, a priority or a category. "off" = archived, not to be picked any more. */
export interface Line { id: string; label: string; color: string; about?: string; off?: boolean; usual?: boolean; made?: string }
export interface Status extends Line { done?: boolean }
export const STATUSES: Status[] = [{ id: 'new', label: 'New', color: '#93c5fd', usual: true }, { id: 'open', label: 'Open', color: '#fdba74' }, { id: 'waiting', label: 'Waiting on Customer', color: '#fca5a5' }, { id: 'resolved', label: 'Resolved', color: '#6ee7b7', done: true }, { id: 'blocked', label: 'Blocked', color: '#c4c4d4' }];
export type Urgency = Ticket['priority'];
export const PRIORITIES: Line[] = [{ id: 'low', label: 'Low', color: '#667085' }, { id: 'medium', label: 'Medium', color: '#3b82f6', usual: true }, { id: 'high', label: 'High', color: '#f97316' }, { id: 'urgent', label: 'Urgent', color: '#ef4444' }];
export interface Category extends Line { subs?: string[] }
/** What a policy measures. */
export type Target = 'first' | 'next' | 'close' | 'assign' | 'reach';
export const GOAL: Record<Target, [string, string, string]> = { first: ['First reply', 'Time to first reply', 'Ticket created → first agent reply.'], next: ['Next reply', 'Time for next reply', 'Customer message → next agent reply.'], close: ['Closed', 'Time to close', 'Ticket created → closed.'], assign: ['Assigned', 'Time to assign', 'Ticket created → assigned to an agent.'], reach: ['Reach status', 'Time to reach status', 'For queues that must hit a milestone.'] };
export interface Policy { id: ID; name: string; about?: string; category: string; priority: string; on: boolean; /** Minutes. */ goals: Partial<Record<Target, number>>; reach?: string; /** The clock runs only in the business hours. */ open: boolean; /** and stands still in these statuses. */ pause: string[]; /** Minutes before the end it says "Due soon". */ warn: number }
export interface Schedule { id: ID; name: string; hours: Hours; off: { name: string; from: string; to: string }[]; usual?: boolean }
export const FORM = { category: 'Category', who: 'Assignee', due: 'Due date', files: 'Attachment' };
export type FormField = 'about' | 'status' | 'priority' | keyof typeof FORM;
export const FIELDS = { status: 'Status', contact: 'Contact', who: 'Assignee', priority: 'Priority', category: 'Category', due: 'Due date', made: 'Created date', title: 'Ticket name', sla: 'SLA' };
export type Field = keyof typeof FIELDS;
export type Op = 'is' | 'not' | 'has' | 'none' | 'before' | 'after';
export interface Rule { field: '' | Field; op: Op; value: string }
export interface Picks { status: string[]; contact: string[]; who: string[]; priority: string[]; category: string[]; due: string[]; made: string[]; rules: Rule[]; any?: boolean }
export const NONE: Picks = { status: [], contact: [], who: [], priority: [], category: [], due: [], made: [], rules: [] };
export interface OwnList { id: ID; name: string; f: Picks }
export const COLS: Record<string, string> = { status: 'Status', contact: 'Contact', who: 'Assignee', priority: 'Priority', category: 'Category', due: 'Due date', sla: 'SLA', last: 'Last message', sub: 'Sub-category', made: 'Created', replied: 'Last replied' };
export const METRICS = { total: 'Total', open: 'Open', nobody: 'Unassigned', late: 'SLA breached', soon: 'Due soon', first: 'Avg first response', close: 'Avg close', done: 'Resolved this week' };
export type Metric = keyof typeof METRICS;
const FIRST = { statuses: STATUSES, priorities: PRIORITIES, categories: null as Category[] | null, policies: [{ id: 'default', name: 'Default Policy', about: 'For every ticket that no other policy takes.', category: '', priority: '', on: true, goals: { first: 480, close: 2400 }, open: true, pause: ['waiting'], warn: 60 }] as Policy[], schedules: [{ id: 'usual', name: 'Business hours', hours: OPEN, off: [], usual: true }] as Schedule[], form: { category: true, who: true, due: true, files: true } as Record<keyof typeof FORM, boolean>, must: [] as FormField[], lists: [] as OwnList[], cols: ['status', 'contact', 'who', 'priority', 'category', 'due', 'sla', 'last'], view: 'table' as 'table' | 'cards', numbers: false, metrics: ['total', 'open', 'nobody', 'late', 'first'] as Metric[], sort: { by: 'last', up: false } as { by: string; up: boolean }, blocked: [] as string[], sender: '', gmail: true, ai: true, bases: null as ID[] | null };
export type Desk = typeof FIRST;
export const useDesk = perVisitor(create<Desk>(() => FIRST));
export const setDesk = (p: Partial<Desk>) => useDesk.setState(p);

const NEAR: Record<string, Ticket['stage']> = { new: 'open', open: 'progress', waiting: 'hold', blocked: 'hold', resolved: 'resolved' };
const near = (s: Status): Ticket['stage'] => NEAR[s.id] ?? (s.done ? 'resolved' : 'progress');
const mine = (t: Ticket) => t.thread.some((x) => x.from === 'us');
export function statusOf(t: Ticket, l: Status[]): Status {
  const own = t.state && l.find((s) => s.id === t.state); if (own && near(own) === t.stage) return own;
  const id = t.stage === 'open' ? (mine(t) ? 'open' : 'new') : t.stage === 'progress' ? 'open' : t.stage === 'hold' ? 'waiting' : 'resolved';
  return l.find((s) => s.id === id) ?? l[0];
}
const me = () => useStore.getState().users.find((u) => u.isCurrentUser)?.id ?? 'u_me';
/** The nearest of the four that the rest of Kleegr knows. */
const nearP = (p: Line): Urgency => { if (['low', 'medium', 'high', 'urgent'].includes(p.id)) return p.id as Urgency; const l = useDesk.getState().priorities, i = l.findIndex((x) => x.id === p.id); return (l.slice(0, i).reverse().find((x) => ['low', 'medium', 'high', 'urgent'].includes(x.id))?.id ?? 'medium') as Urgency; };
export function priorityOf(t: Ticket, l: Line[]): Line { const own = t.level && l.find((p) => p.id === t.level); return own && nearP(own) === t.priority ? own : l.find((p) => p.id === t.priority) ?? l[0]; }
/** Changes a ticket and writes into it what was changed. */
export function edit(id: ID, p: Partial<Ticket>, words?: string) { const s = useStore.getState(), t = s.tickets.find((x) => x.id === id); if (t) s.updateTicket(id, { ...p, ...(words && { log: [...(t.log ?? []), { at: nowIso(), by: me(), words }] }) }); }
export const toStatus = (t: Ticket, s: Status) => { const was = statusOf(t, useDesk.getState().statuses); if (was.id !== s.id) edit(t.id, { state: s.id, stage: near(s), unread: false }, `changed status *${was.label}* to *${s.label}*`); };
export const toPriority = (t: Ticket, p: Line) => { const was = priorityOf(t, useDesk.getState().priorities); if (p.id !== was.id) edit(t.id, { priority: nearP(p), level: p.id }, `changed priority *${was.label}* to *${p.label}*`); };
export const withPriority = (p: Line) => ({ priority: nearP(p), level: p.id });
export const withStatus = (s: Status) => ({ state: s.id, stage: near(s) });
export const toWho = (t: Ticket, id?: ID) => { const u = useStore.getState().users.find((x) => x.id === id); if (id !== t.assigneeId) edit(t.id, { assigneeId: id }, u ? `assigned *${u.name}*` : 'took the assignee off'); };
export const toCategory = (t: Ticket, c?: string, sub?: string) => { if (c !== t.topic || sub !== t.sub) edit(t.id, { topic: c, sub }, c ? `set category to *${c}${sub ? `, ${sub}` : ''}*` : 'took the category off'); };
export const toDue = (t: Ticket, key: string) => { const [y, m, d] = key.split('-').map(Number), iso = key ? new Date(dayEnd(+new Date(y, m - 1, d))).toISOString() : undefined; edit(t.id, { dueAt: iso }, iso ? `set due date to *${day(iso)}*` : 'took the due date off'); };

export const no = (t: Ticket) => `#${Number(t.number.replace(/\D/g, '')) - 702300 > 0 ? Number(t.number.replace(/\D/g, '')) - 702300 : t.number.replace(/\D/g, '')}`;
export const lastOf = (t: Ticket) => [...t.thread, ...t.notes].reduce((a, x) => (x.at > a ? x.at : a), t.createdAt);
export const first = (t: Ticket) => t.thread[0]?.body ?? '';
/** His categories. Until he touches them, the ones that stand on the tickets. */
export const categoriesOf = (l: Ticket[], own: Category[] | null): Category[] => { const add = (x: string): Category => ({ id: x, label: x, color: '#98a2b3' }), have = own ?? []; return [...have, ...[...new Set(l.flatMap((t) => (t.topic ? [t.topic] : [])))].filter((x) => !have.some((c) => c.label === x)).map(add)]; };
export const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export const moment = (iso: string) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
export const ago = (iso: string) => { const m = Math.round((Date.now() - +new Date(iso)) / 6e4); return m < 1 ? 'just now' : m < 60 ? `${m} minute${m === 1 ? '' : 's'} ago` : m < 1440 ? `${Math.round(m / 60)} hour${Math.round(m / 60) === 1 ? '' : 's'} ago` : `${Math.round(m / 1440)} day${Math.round(m / 1440) === 1 ? '' : 's'} ago`; };
export const isOver = (t: Ticket) => !!t.dueAt && t.stage !== 'resolved' && t.stage !== 'archived' && +new Date(t.dueAt) < Date.now();

/** Time between two moments. In the business hours the clock stands still when it's closed. */
function between(from: number, to: number, p: Schedule | undefined): number {
  if (!p) return Math.max(0, to - from);
  let sum = 0; for (let d = startOfDay(from); d < to; d = startOfDay(addDays(d, 1))) { const h = p.hours[new Date(d).getDay()], k = dayKey(d); if (h && !p.off.some((x) => k >= x.from && k <= (x.to || x.from))) sum += Math.max(0, Math.min(to, at(d, h[1])) - Math.max(from, at(d, h[0]))); if (to - d > 90 * DAY) break; }
  return sum;
}
export const policyOf = (t: Ticket, desk: Pick<Desk, 'policies' | 'priorities'>): Policy | undefined => desk.policies.find((p) => p.on && p.id !== 'default' && (!p.category || p.category === t.topic) && (!p.priority || p.priority === priorityOf(t, desk.priorities).id)) ?? desk.policies.find((p) => p.on && p.id === 'default');
export interface Clock { goal: Target; word: 'Met' | 'Breached' | 'Due soon' | 'On time' | 'Paused'; tone: 'good' | 'soon' | 'late' | 'plain'; small?: string }
export const span = (ms: number) => { const m = Math.max(1, Math.round(ms / 6e4)); return m < 60 ? `${m}m` : m < 2880 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${Math.round(m / 1440)}d`; };
export const isDone = (t: Ticket) => t.stage === 'resolved' || t.stage === 'archived';
/** What the clock of a ticket says for each goal of its policy. */
export function clocks(t: Ticket, desk: Pick<Desk, 'policies' | 'priorities' | 'schedules' | 'statuses'>): Clock[] {
  const p = policyOf(t, desk); if (!p) return []; const plan = p.open ? desk.schedules.find((x) => x.usual) ?? desk.schedules[0] : undefined, st = statusOf(t, desk.statuses), rests = p.pause.includes(st.id), log = t.log ?? [];
  // while he waits for the customer, the clock stands where it stood when that began
  const now = rests ? +new Date([...log].reverse().find((l) => l.words.endsWith(`to *${st.label}*`))?.at ?? lastOf(t)) : Date.now();
  const say = (goal: Target, from?: string, to?: string): Clock[] => { const m = p.goals[goal]; if (!m || !from) return []; const used = between(+new Date(from), to ? +new Date(to) : now, plan), left = m * 6e4 - used; return [to ? { goal, word: left >= 0 ? 'Met' : 'Breached', tone: left >= 0 ? 'good' : 'late', small: `after ${span(used)}` } : left < 0 ? { goal, word: 'Breached', tone: 'late', small: `${span(-left)} ago` } : rests ? { goal, word: 'Paused', tone: 'plain', small: `${span(left)} left` } : { goal, word: left < p.warn * 6e4 ? 'Due soon' : 'On time', tone: left < p.warn * 6e4 ? 'soon' : 'plain', small: `${span(left)} left` }]; };
  const asked = t.thread.filter((x) => x.from === 'customer'), answer = t.thread.find((x) => x.from === 'us'), last = asked[asked.length - 1], after = last && t.thread.find((x) => x.from === 'us' && x.at > last.at), end = isDone(t) ? lastOf(t) : undefined, reach = desk.statuses.find((x) => x.id === p.reach);
  return [...say('first', t.createdAt, answer?.at ?? end), ...(asked.length > 1 && !end ? say('next', last?.at, after?.at) : []), ...say('close', t.createdAt, end), ...say('assign', t.createdAt, log.find((l) => l.words.startsWith('assigned'))?.at ?? (t.assigneeId ? t.createdAt : end)), ...(reach ? say('reach', t.createdAt, log.find((l) => l.words.endsWith(`to *${reach.label}*`))?.at ?? (st.id === reach.id ? lastOf(t) : end)) : [])];
}
/** One word for the table: the worst one that still runs. */
export function sla(t: Ticket, desk: Parameters<typeof clocks>[1]): Clock | undefined { const l = clocks(t, desk); return l.find((c) => c.word === 'Breached') ?? l.find((c) => c.word === 'Due soon') ?? l.find((c) => c.tone === 'plain') ?? l[l.length - 1]; }
const mid = (x: number[]) => (x.length ? span(x.reduce((a, b) => a + b, 0) / x.length) : '—');
export function metric(k: Metric, l: Ticket[], desk: Desk): number | string {
  const plan = desk.schedules.find((x) => x.usual), live = l.filter((t) => !isDone(t));
  switch (k) { case 'total': return l.length; case 'open': return live.length; case 'nobody': return live.filter((t) => !t.assigneeId).length; case 'late': return live.filter((t) => sla(t, desk)?.word === 'Breached').length; case 'soon': return live.filter((t) => sla(t, desk)?.word === 'Due soon').length;
    case 'first': return mid(l.flatMap((t) => { const a = t.thread.find((y) => y.from === 'us'); return a ? [between(+new Date(t.createdAt), +new Date(a.at), plan)] : []; }));
    case 'close': return mid(l.filter(isDone).map((t) => between(+new Date(t.createdAt), +new Date(lastOf(t)), plan)));
    case 'done': return l.filter((t) => isDone(t) && +new Date(lastOf(t)) > Date.now() - 7 * DAY).length; }
}

/** Does a ticket fit the filters that are on. */
export function passes(t: Ticket, f: Picks, desk: Desk, name: (t: Ticket) => string): boolean {
  const s = statusOf(t, desk.statuses).id, p = priorityOf(t, desk.priorities).id, now = startOfDay(Date.now()), when = (iso: string | undefined, w: string) => { if (w === 'none') return !iso; if (!iso) return false; const d = startOfDay(+new Date(iso)); return w === 'late' ? +new Date(iso) < Date.now() && !isDone(t) : w === 'today' ? d === now : w === 'next' ? d >= now && d <= now + 7 * DAY : w === 'week' ? d > now - 7 * DAY : d > now - 30 * DAY; };
  if (f.status.length && !f.status.includes(s)) return false; if (f.contact.length && !f.contact.includes(t.contactId ?? '')) return false; if (f.who.length && !f.who.includes(t.assigneeId ?? 'nobody')) return false; if (f.priority.length && !f.priority.includes(p)) return false; if (f.category.length && !f.category.includes(t.topic ?? '')) return false; if (f.due.length && !f.due.some((w) => when(t.dueAt, w))) return false; if (f.made.length && !f.made.some((w) => when(t.createdAt, w))) return false;
  const l = f.rules.filter((r) => r.field && (r.value || r.op === 'none')); if (!l.length) return true;
  const is = (r: Rule): boolean => { const v = r.field === 'status' ? s : r.field === 'priority' ? p : r.field === 'category' ? t.topic ?? '' : r.field === 'who' ? t.assigneeId ?? '' : r.field === 'contact' ? t.contactId ?? '' : r.field === 'title' ? t.title.toLowerCase() : r.field === 'sla' ? sla(t, desk)?.word ?? '' : r.field === 'due' ? (t.dueAt ? dayKey(t.dueAt) : '') : dayKey(t.createdAt), w = r.field === 'title' ? r.value.toLowerCase() : r.value; return r.op === 'none' ? !v : r.op === 'has' ? (r.field === 'contact' ? name(t).toLowerCase() : v).includes(w.toLowerCase()) : r.op === 'not' ? v !== w : r.op === 'before' ? !!v && v < w : r.op === 'after' ? v > w : v === w; };
  return f.any ? l.some(is) : l.every(is);
}

/** A short answer out of what the business knows and what the customer wrote. */
export function suggest(t: Ticket, c?: Contact): string {
  const s = useStore.getState(), asked = [...t.thread].reverse().find((x) => x.from === 'customer')?.body ?? t.title, w = `${t.title} ${asked}`.toLowerCase(), name = c?.firstName || 'there', free = (() => { const d = new Date(workday(1)); return `${d.toLocaleDateString('en-US', { weekday: 'long' })} at 10`; })();
  const known = known_(s.knowledge.filter((k) => { const on = useDesk.getState().bases; return !on || on.includes(k.base ?? s.bases[0]?.id); }), w), bill = s.invoices.find((v) => v.contactId === t.contactId && v.status !== 'draft'), next = s.appointments.filter((a) => a.contactId === t.contactId && +new Date(a.startTime) > Date.now()).sort((a, b) => a.startTime.localeCompare(b.startTime))[0];
  const body = t.stage === 'resolved' ? 'You\'re welcome! Write any time, we\'re here.' : /never agreed|did(n't| not) agree|not what we (said|agreed)|more than (we|you) (said|agreed)|too much|overcharged/.test(w) ? 'Thanks for telling me. I\'m putting your bill beside what we agreed on, and I\'ll call you today. You pay nothing on it until that\'s clear.' : /\btwice\b/.test(w) ? 'You\'re right, I see it here two times. The second one goes back to you today, and I\'ll text you when it\'s done.' : /wrong (name|address|amount|price)/.test(w) ? 'Sorry about that! What should it say? You get the right one a minute after you tell me.' : /\bpart\b|order(ed)?\b.*(come|here|arrive)|when does .*come in/.test(w) ? `It's on the way to us and should be here ${free.split(' ')[0]}. I'll text you the minute it's in.` : /bill|invoice|receipt|paid|payment/.test(w) && bill ? `Of course. I'm sending you invoice ${bill.number} again now, it comes to ${bill.total.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}. Is something on it not clear?` : /address|moved|phone number|email changed/.test(w) ? 'Thanks for letting us know. What\'s the new one? I\'ll put it on your card, and everybody here sees it.' : /evening|come in|when can|what time|appointment/.test(w) ? (next ? `You're in for ${moment(next.startTime)}. Does that still work, or is another day better?` : `Yes, we can do that. Is ${free} good for you, or is later in the day better?`) : /copy|agreement|contract|paper/.test(w) ? 'Sure, I\'m sending you the copy today, to this same address.' : /(bill|invoice|receipt)\b/.test(w) ? 'Of course, you have it again in a minute.' : /price|cost|how much/.test(w) ? known ?? 'Sure! Which one is it about? I\'ll send you the price in writing today.' : known ?? `Sorry about that. I looked at it, and somebody can come ${free} to take care of it. Does that work for you?`;
  return `Hi ${name},\n${body}`;
}
function known_(l: Knowledge[], w: string): string | undefined { const big = (x: string) => x.toLowerCase().match(/[a-z]{5,}/g) ?? [], hit = l.map((k) => ({ k, n: big(k.q).filter((x) => w.includes(x)).length })).filter((x) => x.n > 1).sort((a, b) => b.n - a.n)[0]; return hit?.k.a; }
/** Three lines for whoever opens it now. */
export function summary(t: Ticket, c?: Contact): { issue: string; lines: string[] } {
  const s = useStore.getState(), name = c?.firstName || 'The customer', asked = t.thread.filter((x) => x.from === 'customer'), ours = t.thread.filter((x) => x.from === 'us'), u = s.users.find((x) => x.id === t.assigneeId), last = asked[asked.length - 1], cut = (x: string) => { const y = x.replace(/\s+/g, ' ').trim(); return y.length > 110 ? `${y.slice(0, 107)}...` : y; }, note = t.notes[t.notes.length - 1];
  return { issue: `${t.title}${/[.!?]$/.test(t.title) ? '' : '.'}`, lines: [last ? `${name} wrote ${ago(last.at)}: "${cut(last.body)}"` : 'Made by the team, no customer wrote yet.', ours.length ? `We answered ${ours.length === 1 ? 'once' : `${ours.length} times`}, last ${ago(ours[ours.length - 1].at)}.` : 'Nobody answered yet.', ...(note ? [`Note from ${s.users.find((x) => x.id === note.by)?.name.split(' ')[0] ?? 'the team'}: "${cut(note.body)}"`] : []), t.stage === 'resolved' ? 'It\'s settled.' : `Waiting on: ${ours.length && last && ours[ours.length - 1].at > last.at ? name : u ? `${u.name.split(' ')[0]}'s answer` : 'somebody who takes it'}.`] };
}
export const VALUES = [['First name', '{{contact.first_name}}'], ['Last name', '{{contact.last_name}}'], ['Phone', '{{contact.phone}}'], ['Our business name', '{{location.name}}'], ['Our phone', '{{location.phone}}']] as const;
export function fill(w: string, c?: Contact): string { const a = useStore.getState().account; return w.replace(/\{\{?\s*(contact\.)?(first_name|first)\s*\}?\}/g, c?.firstName || 'there').replace(/\{\{\s*contact\.last_name\s*\}\}/g, c?.lastName ?? '').replace(/\{\{\s*contact\.phone\s*\}\}/g, c?.phone ?? '').replace(/\{\{\s*location\.name\s*\}\}/g, a.name).replace(/\{\{\s*location\.phone\s*\}\}/g, a.phone ?? ''); }

export const Sq = ({ c }: { c: string }) => <span className="h-2 w-2 shrink-0 rounded-[2px]" style={{ background: c }} />;
export const Empty = ({ children = 'Empty' }: { children?: ReactNode }) => <span className="text-ink-gray">{children}</span>;
const TONE = { good: ['#17b26a', 'text-good'], soon: ['#f79009', 'text-warn'], late: ['#f04438', 'text-bad'], plain: ['#98a2b3', 'text-ink-strong'] };
export const Says = ({ c, small }: { c?: Clock; small?: boolean }) => (c ? <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap font-medium', TONE[c.tone][1])}><span className="h-2 w-2 rounded-full" style={{ background: TONE[c.tone][0] }} />{c.word}{small && c.small && <span className="font-normal text-ink-gray">{c.small}</span>}</span> : <Empty>None</Empty>);
const TINT = ['#dbeafe', '#fce7f3', '#dcfce7', '#ede9fe', '#ffedd5', '#ccfbf1', '#fef9c3'], INK = ['#1d4ed8', '#be185d', '#15803d', '#6d28d9', '#c2410c', '#0f766e', '#a16207'];
export const Round = ({ name, size = 22 }: { name: string; size?: number }) => { const k = [...name].reduce((n, x) => n + x.charCodeAt(0), 0) % 7; return <span aria-hidden className="grid shrink-0 place-items-center rounded-full font-medium" style={{ width: size, height: size, fontSize: size * 0.4, background: TINT[k], color: INK[k] }}>{name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()}</span>; };
/** "changed priority *Medium* to *Urgent*" with the thick words. */
export const Thick = ({ children }: { children: string }) => <>{children.split('*').map((x, i) => (i % 2 ? <b key={i} className="font-semibold text-ink">{x}</b> : x))}</>;

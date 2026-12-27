/**
 * What a card of the board knows: every field, what stands in it, and whether a rule fits it.
 * The fields on a card, the smart tags, the filters and the assistant all read it here, so they never say two things.
 */
import type { ID, Message, Opportunity, OwnList, Stage, Pipeline, Task } from '@/types';
import { startOfDay } from '@/data/hours';
import { valueOf } from '@/data/sums';
import { noCents } from '@/utils';
import { closeOf, slippedBy } from './closes';
import type { StoreState } from './useStore';

type Must = 'opportunities' | 'contacts' | 'users' | 'tasks' | 'appointments' | 'jobs' | 'visits' | 'conversations' | 'messages' | 'calls' | 'pipelines' | 'lists';
type May = 'made' | 'ownValues' | 'parts' | 'smartTags';
/** As much of the store as this needs. */
export type CardData = Pick<StoreState, Must> & Partial<Pick<StoreState, May>>;

export type Color = 'red' | 'orange' | 'yellow' | 'green' | 'teal' | 'blue' | 'purple' | 'pink' | 'gray';
/** The strong color and the words on it. */
export const COLORS: Record<Color, [back: string, words: string, name: string]> = {
  red: ['#d92d20', '#ffffff', 'Red'], orange: ['#e04f16', '#ffffff', 'Orange'], yellow: ['#fdb022', '#4e1d09', 'Yellow'], green: ['#079455', '#ffffff', 'Green'], teal: ['#0e9384', '#ffffff', 'Teal'],
  blue: ['#155eef', '#ffffff', 'Blue'], purple: ['#6938ef', '#ffffff', 'Purple'], pink: ['#dd2590', '#ffffff', 'Pink'], gray: ['#475467', '#ffffff', 'Gray'],
};

export type Op = 'is' | 'not' | 'has' | 'more' | 'less' | 'min' | 'max' | 'before' | 'after' | 'last' | 'next' | 'today' | 'over' | 'empty' | 'filled';
/** "Value, more than, 20000" */
export interface Cond { field: string; op: Op; value: string[] }
/** A colored label that comes and goes by itself. {days} and {value} in its name are the deal's own. */
export interface SmartTag { id: ID; name: string; color: Color; on: boolean; rules: Cond[]; /** One rule that fits is enough. */ any?: boolean; /** Changed by hand: it stays when the business around it changes. */ his?: boolean }

export type Kind = 'money' | 'number' | 'days' | 'date' | 'text' | 'choice' | 'tags' | 'yesno';
export type Val = string | number | boolean | string[] | undefined;
export interface CardField {
  id: string; name: string; group: string; kind: Kind;
  get: (o: Opportunity) => Val;
  /** What the card says, when it isn't simply the value. */
  say?: (o: Opportunity) => string;
  /** Something is late here. */
  late?: (o: Opportunity) => boolean;
  /** What there is to pick from: the value and its words. */
  options?: () => [string, string][];
  /** Only for rules and filters, it doesn't stand on a card. */
  hidden?: boolean;
}

const DAY = 864e5, OPEN = (o: Opportunity) => o.status === 'open';
export const cash = (n: number) => noCents(n.toLocaleString('en-US', { style: 'currency', currency: 'USD' }));
export const round = (n: number) => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });
/** When it came to the step it stands at now. */
export const stepSince = (o: Opportunity) => o.stepAt ?? o.updatedAt;
/** Whole days on the calendar, so "since yesterday" is one day at any hour. */
export const daysHere = (o: Opportunity) => Math.max(0, Math.round((startOfDay(Date.now()) - startOfDay(+new Date(stepSince(o)))) / DAY));
export const dayWords = (iso: string | number) => { const d = new Date(iso), n = Math.round((startOfDay(+d) - startOfDay(Date.now())) / DAY); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(d.getFullYear() !== new Date().getFullYear() && Math.abs(n) > 60 ? { year: 'numeric' } : {}) }); };
const hour = (t: string | number) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const phone = (p: string) => { const d = p.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : p; };
const big = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const uniq = (l: (string | undefined)[]) => [...new Set(l.filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
const push = <T,>(m: Map<string, T[]>, k: string, x: T) => { const l = m.get(k); if (l) l.push(x); else m.set(k, [x]); };

export interface Facts {
  data: CardData; tags: SmartTag[]; fields: CardField[]; field: (id: string) => CardField | undefined;
  contact: (id: ID) => StoreState['contacts'][number] | undefined; stage: (id: ID) => { stage: Stage; pipeline: Pipeline } | undefined;
  /** Still open, the first one due on top. */
  tasks: (o: Opportunity) => Task[];
  /** What comes next on the calendar. */
  meet: (o: Opportunity) => { title: string; at: string } | undefined; meets: (o: Opportunity) => number;
  last: (o: Opportunity) => Message | undefined; unread: (o: Opportunity) => number; calls: (o: Opportunity) => number;
  tagsOf: (o: Opportunity) => string[];
}

function look(s: CardData): Facts {
  const now = Date.now(), contacts = new Map(s.contacts.map((c) => [c.id, c])), users = new Map(s.users.map((u) => [u.id, u])), stages = new Map(s.pipelines.flatMap((pipeline) => pipeline.stages.map((stage) => [stage.id, { stage, pipeline }] as const)));
  const byDeal = new Map<ID, Task[]>(), byWho = new Map<ID, Task[]>(), meets = new Map<ID, { title: string; at: string }[]>(), last = new Map<ID, Message>(), unread = new Map<ID, number>(), calls = new Map<ID, number>();
  for (const t of [...s.tasks].filter((x) => x.status === 'open').sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate))) { if (t.dealId) push(byDeal, t.dealId, t); else if (t.contactId) push(byWho, t.contactId, t); }
  for (const a of s.appointments) if (!a.blocked && a.status === 'confirmed' && +new Date(a.startTime) > now) push(meets, a.contactId, { title: a.title, at: a.startTime });
  const whose = new Map(s.jobs.map((j) => [j.id, j.contactId])); for (const v of s.visits) if (v.status === 'pending' && +new Date(v.start) > now && whose.has(v.jobId)) push(meets, whose.get(v.jobId)!, { title: v.title, at: v.start });
  for (const l of meets.values()) l.sort((a, b) => +new Date(a.at) - +new Date(b.at));
  const talk = new Map(s.conversations.filter((c) => !c.group).map((c) => [c.id, c.contactId])); for (const c of s.conversations) if (c.unread && !c.group) unread.set(c.contactId, (unread.get(c.contactId) ?? 0) + 1);
  for (const m of s.messages) { const c = talk.get(m.conversationId); if (!c || m.event || m.draft || m.deleted || !m.body) continue; const was = last.get(c); if (!was || +new Date(m.createdAt) >= +new Date(was.createdAt)) last.set(c, m); }
  for (const c of s.calls) calls.set(c.contactId, (calls.get(c.contactId) ?? 0) + 1);

  const tasks = (o: Opportunity) => { const a = byDeal.get(o.id) ?? [], b = byWho.get(o.contactId) ?? []; return a.length && b.length ? [...a, ...b].sort((x, y) => +new Date(x.dueDate) - +new Date(y.dueDate)) : a.length ? a : b; };
  const dawn = startOfDay(now), late = (o: Opportunity) => { const t = tasks(o)[0]; return OPEN(o) && !!t && +new Date(t.dueDate) < dawn; }, contact = (id: ID) => contacts.get(id), tagsOf = (o: Opportunity) => [...new Set([...o.tags, ...(contact(o.contactId)?.tags ?? [])])], meet = (o: Opportunity) => meets.get(o.contactId)?.[0];
  const of = <T,>(l: T[], f: (x: T) => [string, string]) => () => l.map(f), some = (get: (o: Opportunity) => Val) => () => uniq(s.opportunities.flatMap((o) => { const v = get(o); return Array.isArray(v) ? v : [v === undefined ? undefined : String(v)]; })).map((x): [string, string] => [x, x]);
  const F = (group: string, id: string, name: string, kind: Kind, get: CardField['get'], more: Partial<CardField> = {}): CardField => ({ id, name, group, kind, get, ...more });
  const DEAL = 'Opportunity', WHO = 'Contact', NEXT = 'Activity', several = s.pipelines.length > 1;
  const fields: CardField[] = [
    F(DEAL, 'value', 'Value', 'money', (o) => o.monetaryValue),
    F(DEAL, 'owner', 'Owner', 'choice', (o) => o.ownerId, { say: (o) => users.get(o.ownerId)?.name ?? '', options: of(s.users, (u) => [u.id, u.name]) }),
    F(DEAL, 'source', 'Source', 'choice', (o) => o.source, { options: some((o) => o.source) }),
    F(DEAL, 'pipeline', 'Pipeline', 'choice', (o) => o.pipelineId, { say: (o) => stages.get(o.stageId)?.pipeline.name ?? '', options: of(s.pipelines, (p) => [p.id, p.name]) }),
    F(DEAL, 'stage', 'Stage', 'choice', (o) => o.stageId, { say: (o) => stages.get(o.stageId)?.stage.name ?? '', options: of([...stages.values()], (x) => [x.stage.id, several ? `${x.stage.name} (${x.pipeline.name})` : x.stage.name]) }),
    F(DEAL, 'status', 'Status', 'choice', (o) => o.status, { say: (o) => big(o.status), options: () => ['open', 'won', 'lost', 'abandoned'].map((x) => [x, big(x)]) }),
    F(DEAL, 'days', 'Days in this step', 'days', daysHere, { say: (o) => { const n = daysHere(o); return n === 0 ? 'Since today' : `${n} ${n === 1 ? 'day' : 'days'}`; } }),
    F(DEAL, 'close', 'Expected close date', 'date', (o) => (OPEN(o) ? closeOf(o) : undefined), { late: (o) => slippedBy(o) > 0 }),
    F(DEAL, 'created', 'Created on', 'date', (o) => o.createdAt),
    F(DEAL, 'updated', 'Updated on', 'date', (o) => o.updatedAt),
    F(DEAL, 'tags', 'Tags', 'tags', tagsOf, { options: some(tagsOf) }),
    F(DEAL, 'urgent', 'Marked urgent', 'yesno', (o) => OPEN(o) && !!o.urgent, { hidden: true }),
    F(WHO, 'contact', 'Primary contact', 'text', (o) => { const c = contact(o.contactId); return c ? `${c.firstName} ${c.lastName}`.trim() : ''; }),
    F(WHO, 'business', 'Business name', 'text', (o) => o.businessName),
    F(WHO, 'phone', 'Phone', 'text', (o) => phone(contact(o.contactId)?.phone ?? '')),
    F(WHO, 'email', 'Email', 'text', (o) => contact(o.contactId)?.email),
    F(NEXT, 'task', 'Next task', 'date', (o) => tasks(o)[0]?.dueDate, { say: (o) => { const t = tasks(o)[0]; return t ? `${t.title}, ${+new Date(t.dueDate) < dawn ? 'was due ' : ''}${dayWords(t.dueDate)}` : ''; }, late }),
    F(NEXT, 'late', 'Has an overdue task', 'yesno', late, { hidden: true }),
    F(NEXT, 'appointment', 'Next appointment', 'date', (o) => meet(o)?.at, { say: (o) => { const m = meet(o); return m ? `${big(dayWords(m.at))}, ${hour(m.at)}` : ''; } }),
    F(NEXT, 'next', 'Next step', 'date', (o) => o.nextFollowUpAt),
    F(NEXT, 'last', 'Last message', 'text', (o) => last.get(o.contactId)?.body, { say: (o) => { const m = last.get(o.contactId); return m ? `${m.direction === 'outbound' ? 'You: ' : ''}${m.body.replace(/\s+/g, ' ')}` : ''; } }),
    ...ownFields(s, F, contact),
  ];
  const by = new Map(fields.map((f) => [f.id, f]));
  return { data: s, tags: s.smartTags ?? [], fields, field: (id) => by.get(id), contact, stage: (id) => stages.get(id), tasks, meet, meets: (o) => meets.get(o.contactId)?.length ?? 0, last: (o) => last.get(o.contactId), unread: (o) => unread.get(o.contactId) ?? 0, calls: (o) => calls.get(o.contactId) ?? 0, tagsOf };
}

/** Kept with a customer, but nobody looks for it on a card. */
const NOT = /^(dob|type|timezone|followers|ai_off|wa_calls|leadScore|phone_type|second_email|second_phone|dnd .*)$/;
type Make = (group: string, id: string, name: string, kind: Kind, get: CardField['get'], more?: Partial<CardField>) => CardField;
const KIND: Partial<Record<string, Kind>> = { text: 'text', choice: 'choice', date: 'date', money: 'money', number: 'number', yesno: 'yesno', sum: 'number', link: 'text' };
/** His own: what he put on every deal himself, the line of his own list this deal stands for (the order, the house), and what he keeps about the customer. */
function ownFields(s: CardData, F: Make, contact: Facts['contact']): CardField[] {
  const out: CardField[] = [], values = new Map((s.ownValues ?? []).map((v) => [v.id, v.value])), gone = new Set((s.parts ?? []).filter((p) => p.out).map((p) => p.id));
  const typed = (v: unknown, kind: Kind): Val => (v === '' || v === undefined || v === null ? undefined : kind === 'money' || kind === 'number' ? (Number.isFinite(Number(v)) ? Number(v) : undefined) : kind === 'yesno' ? v === true || /^(y|true)/i.test(String(v)) : String(v));
  const all = (get: (o: Opportunity) => Val) => () => uniq(s.opportunities.map((o) => { const v = get(o); return v === undefined ? undefined : String(v); })).map((x): [string, string] => [x, x]);
  const add = (group: string, id: string, name: string, kind: Kind, raw: (o: Opportunity) => unknown, more: Partial<CardField> = {}) => { const get = (o: Opportunity) => typed(raw(o), kind); out.push(F(group, id, name, kind, get, { ...(kind === 'choice' || kind === 'text' ? { options: all(get) } : {}), ...more })); };
  for (const m of s.made ?? []) if (m.kind === 'field' && (m.place === 'on:deals' || m.place === 'on:customers') && !gone.has(`own/${m.id}`)) add('Custom fields', `own:${m.id}`, m.name, KIND[m.field?.type ?? 'text'] ?? 'text', (o) => values.get(`${m.id}|${m.place === 'on:deals' ? o.id : o.contactId}`), m.field?.options ? { options: () => m.field!.options!.map((x) => [x, x]) } : {});
  const plain = uniq(s.opportunities.flatMap((o) => Object.keys(o.customFields ?? {}))).filter((k) => k !== 'row' && k !== 'contacts'); for (const k of plain) add('Custom fields', `o:${k}`, k, 'text', (o) => o.customFields?.[k]);
  // the line of a list a deal stands for
  const line = new Map<string, { l: OwnList; r: OwnList['rows'][number] }>(), used = new Set(s.opportunities.map((o) => o.customFields?.row).filter(Boolean)); for (const l of s.lists) for (const r of l.rows) if (used.has(r.id)) line.set(r.id, { l, r });
  for (const l of s.lists.filter((x) => [...line.values()].some((y) => y.l === x))) l.fields.forEach((f) => {
    const kind = f.type === 'sum' && l.fields.some((x) => x.type === 'money' && f.sum?.includes(`[${x.name}]`)) ? 'money' : KIND[f.type]; if (!kind) return; const raw = (o: Opportunity) => { const x = line.get(String(o.customFields?.row ?? '')); return x?.l === l ? valueOf(l, x.r, f) : undefined; };
    if (s.opportunities.some((o) => raw(o) !== undefined && raw(o) !== '')) add(l.one, `row:${l.id}:${f.id}`, f.name, f.type === 'link' ? 'text' : kind, raw);
  });
  // about the customer: only what somebody on the board really has
  const who = new Map<string, unknown[]>(); for (const o of s.opportunities) for (const [k, v] of Object.entries(contact(o.contactId)?.customFields ?? {})) if (!NOT.test(k) && v !== '' && v !== undefined) push(who as Map<string, unknown[]>, k, v);
  for (const [k, l] of who) add('Contact', `c:${k}`, big(k.replace(/[_-]+/g, ' ')), l.every((v) => typeof v === 'number') ? 'number' : l.every((v) => typeof v === 'boolean') ? 'yesno' : 'text', (o) => contact(o.contactId)?.customFields[k]);
  return out;
}

const KEYS = ['opportunities', 'contacts', 'users', 'tasks', 'appointments', 'jobs', 'visits', 'conversations', 'messages', 'calls', 'pipelines', 'lists', 'made', 'ownValues', 'parts', 'smartTags'] as const;
let kept: { s: CardData; min: number; facts: Facts } | null = null;
/** Counted once for each state of the store, and again every minute. */
export function factsOf(s: CardData): Facts {
  const min = Math.floor(Date.now() / 60_000); if (kept && kept.min === min && KEYS.every((k) => kept!.s[k] === s[k])) return kept.facts;
  const facts = look(s); kept = { s: Object.fromEntries(KEYS.map((k) => [k, s[k]])) as unknown as CardData, min, facts }; return facts;
}

/* ── what stands in a field, in words ── */
const none = (v: Val) => v === undefined || v === '' || (Array.isArray(v) && !v.length);
export const isEmpty = (f: CardField, o: Opportunity) => none(f.get(o));
export function say(f: CardField, o: Opportunity): string {
  if (f.say) return f.say(o); const v = f.get(o); if (none(v)) return '';
  return Array.isArray(v) ? v.join(', ') : f.kind === 'money' ? cash(Number(v)) : f.kind === 'date' ? new Date(String(v)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : f.kind === 'yesno' ? (v ? 'Yes' : 'No') : typeof v === 'number' ? v.toLocaleString('en-US') : String(v);
}

/* ── rules ── */
export const OPS: Record<Kind, Op[]> = { money: ['more', 'less', 'min', 'max', 'is'], number: ['more', 'less', 'min', 'max', 'is', 'filled', 'empty'], days: ['min', 'more', 'less', 'is'], date: ['today', 'over', 'next', 'last', 'before', 'after', 'filled', 'empty'], text: ['has', 'is', 'not', 'filled', 'empty'], choice: ['is', 'not', 'filled', 'empty'], tags: ['is', 'not', 'filled', 'empty'], yesno: ['is'] };
const WORDS: Record<Op, string> = { is: 'is', not: "isn't", has: 'has in it', more: 'is more than', less: 'is less than', min: 'is at least', max: 'is at most', before: 'is before', after: 'is after', last: 'in the last days', next: 'in the next days', today: 'is today', over: 'is past', empty: 'is empty', filled: 'is filled in' };
export const opWords = (kind: Kind, op: Op) => (kind === 'days' && op === 'more' ? 'is longer than' : kind === 'days' && op === 'less' ? 'is shorter than' : WORDS[op]);
/** What it asks for beside the field and the word: nothing, a number, a day, one of several, or words. */
export const asks = (f: CardField, op: Op): 'nothing' | 'number' | 'day' | 'pick' | 'words' => (['today', 'over', 'empty', 'filled'].includes(op) ? 'nothing' : ['more', 'less', 'min', 'max', 'last', 'next'].includes(op) || f.kind === 'money' || f.kind === 'number' || f.kind === 'days' ? 'number' : f.kind === 'date' ? 'day' : f.kind === 'yesno' || (f.options && op !== 'has') ? 'pick' : 'words');
export const optionsOf = (f: CardField): [string, string][] => (f.kind === 'yesno' ? [['yes', 'Yes'], ['no', 'No']] : f.options?.() ?? []);
/** Is there enough in it to count? */
export const ready = (c: Cond, x: Facts) => { if (c.field === 'label') return c.value.some((id) => x.tags.some((t) => t.id === id)); const f = x.field(c.field); return !!f && OPS[f.kind].includes(c.op) && (asks(f, c.op) === 'nothing' || c.value.some((v) => v !== '')); };

const low = (v: unknown) => String(v ?? '').toLowerCase().trim(), WHEN = (v: string) => (/^\d{4}-\d\d-\d\d$/.test(v) ? startOfDay(new Date(`${v}T12:00`)) : +new Date(v));
export function fits(c: Cond, o: Opportunity, x: Facts): boolean {
  if (c.field === 'label') { const has = x.tags.some((t) => c.value.includes(t.id) && tagFits(t, o, x)); return c.op === 'not' ? !has : has; }
  const f = x.field(c.field); if (!f) return false; const v = f.get(o), n = Number(v), to = Number(c.value[0]);
  switch (c.op) {
    case 'empty': return f.kind === 'money' ? !v : none(v);
    case 'filled': return f.kind === 'money' ? !!v : !none(v);
    case 'more': return !none(v) && n > to; case 'less': return !none(v) && n < to; case 'min': return !none(v) && n >= to; case 'max': return !none(v) && n <= to;
    case 'has': return c.value.some((w) => low(v).includes(low(w)));
    case 'not': return !(Array.isArray(v) ? v.some((y) => c.value.some((w) => low(w) === low(y))) : c.value.some((w) => low(w) === low(v)));
    case 'is': if (f.kind === 'yesno') return !!v === (c.value[0] !== 'no'); if (f.kind === 'date') return !none(v) && startOfDay(+new Date(String(v))) === WHEN(c.value[0]); if (f.kind === 'money' || f.kind === 'number' || f.kind === 'days') return !none(v) && n === to; return Array.isArray(v) ? v.some((y) => c.value.some((w) => low(w) === low(y))) : c.value.some((w) => low(w) === low(v));
  }
  if (none(v)) return false; const t = +new Date(String(v)), day = startOfDay(t), today = startOfDay(Date.now());
  return c.op === 'today' ? day === today : c.op === 'over' ? day < today : c.op === 'before' ? t < WHEN(c.value[0]) : c.op === 'after' ? day > WHEN(c.value[0]) : c.op === 'last' ? t <= Date.now() && Math.round((today - day) / DAY) < to : day >= today && Math.round((day - today) / DAY) <= to;
}
export const tagFits = (t: Pick<SmartTag, 'rules' | 'any'>, o: Opportunity, x: Facts) => { const l = t.rules.filter((c) => c.field !== 'label' && ready(c, x)); return l.length > 0 && l.length === t.rules.length && (t.any ? l.some((c) => fits(c, o, x)) : l.every((c) => fits(c, o, x))); };
/** The labels that stand on this card now, in his order. */
export const labelsOn = (o: Opportunity, x: Facts) => x.tags.filter((t) => t.on && tagFits(t, o, x));
/** Red, and on top when he sorts that way: marked by hand, or whatever his label called Urgent says. */
export const isUrgent = (o: Opportunity, x: Facts) => { const t = x.tags.find((y) => y.id === URGENT); return t ? tagFits(t, o, x) : !!x.field('urgent')?.get(o); };
export const URGENT = 'label_urgent';
/** "Standing {days} days" on this card: "Standing 9 days". */
export const labelWords = (name: string, o?: Opportunity) => name.replace(/\{days\} days/g, o ? `${daysHere(o)} ${daysHere(o) === 1 ? 'day' : 'days'}` : '9 days').replace(/\{days\}/g, String(o ? daysHere(o) : 9)).replace(/\{value\}/g, round(o ? o.monetaryValue : 5000));

/** One rule as a person says it: "Value is more than $20,000". */
export function condWords(c: Cond, x: Facts): string {
  if (c.field === 'label') return `Smart tag ${c.op === 'not' ? "isn't" : 'is'} ${c.value.map((id) => labelTitle(x.tags.find((t) => t.id === id)?.name ?? '')).join(' or ')}`;
  const f = x.field(c.field); if (!f) return ''; const a = asks(f, c.op), v = a === 'pick' ? c.value.map((y) => optionsOf(f).find(([k]) => k === y)?.[1] ?? y).join(' or ') : c.value[0] ?? '', n = Number(v);
  if (f.kind === 'yesno') return c.value[0] === 'no' ? `${f.name}: no` : f.name;
  if (c.op === 'empty') return `No ${f.name.replace(/^(next|primary) /i, '').toLowerCase()}`; if (f.id === 'task' && c.op === 'over') return 'Overdue task';
  if (c.op === 'last' || c.op === 'next') return `${f.name.replace(/ on$/, '')} in the ${c.op} ${n === 1 ? 'day' : `${n} days`}`;
  if (f.id === 'days') return `${({ min: 'At least', more: 'Longer than', less: 'Shorter than', max: 'At most' } as Partial<Record<Op, string>>)[c.op] ?? 'Exactly'} ${n} ${n === 1 ? 'day' : 'days'} in this step`;
  return `${f.name} ${opWords(f.kind, c.op)}${a === 'nothing' ? '' : ` ${f.kind === 'money' ? round(n) : f.kind === 'days' ? `${n} ${n === 1 ? 'day' : 'days'}` : a === 'day' ? dayWords(WHEN(v)) : v}`}`;
}
export const rulesWords = (t: Pick<SmartTag, 'rules' | 'any'>, x: Facts) => t.rules.map((c) => condWords(c, x)).filter(Boolean).map((w, i) => (i ? w.charAt(0).toLowerCase() + w.slice(1) : w)).join(t.any ? ', or ' : ' and ');
/** Its name where no card stands beside it: "Standing … days". */
export const labelTitle = (name: string) => name.replace(/\{days\}/g, '…').replace(/\{value\}/g, '$…');
/** The name a label gets as long as he gives it none. */
export function nameFor(rules: Cond[], x: Facts): string {
  const one = (c: Cond): string => {
    if (c.field === 'label') { const w = c.value.map((id) => labelTitle(x.tags.find((t) => t.id === id)?.name ?? '')).filter(Boolean).join(' or '); return c.op === 'not' ? `Not ${w.charAt(0).toLowerCase()}${w.slice(1)}` : w; } const f = x.field(c.field); if (!f || !ready(c, x)) return ''; const n = Number(c.value[0]), v = asks(f, c.op) === 'pick' ? optionsOf(f).find(([k]) => k === c.value[0])?.[1] ?? c.value[0] : c.value[0];
    if (f.id === 'days') return c.op === 'less' ? `Under ${n} days` : 'Standing {days} days'; if (f.id === 'urgent') return 'Urgent'; if (f.id === 'late' || (f.id === 'task' && c.op === 'over')) return 'Overdue task'; if (f.id === 'created' && c.op === 'last') return n <= 1 ? 'New today' : n <= 7 ? 'New this week' : `New, ${n} days`;
    const amount = f.kind === 'money' ? round(n) : String(n), bare = f.name.replace(/^(next|primary) /i, ''); if (c.op === 'more' || c.op === 'min') return f.id === 'value' ? `Over ${amount}` : `${f.name} over ${amount}`; if (c.op === 'less' || c.op === 'max') return f.id === 'value' ? `Under ${amount}` : `${f.name} under ${amount}`;
    if (c.op === 'empty') return `No ${bare.toLowerCase()}`; if (c.op === 'today') return `${big(bare)} today`; if (c.op === 'filled') return big(bare); if (f.id === 'owner' && c.op === 'is') return `${v.split(' ')[0]}'s`; if (f.id === 'source' && c.op === 'is') return `From ${v}`; if (c.op === 'not') return `Not ${v}`; if (c.op === 'is' || c.op === 'has') return big(f.kind === 'yesno' ? (c.value[0] === 'no' ? `Not: ${f.name}` : f.name) : v.replace(/ \([^)]*\)$/, '')); return condWords(c, x);
  };
  const from = rules.find((c) => c.op === 'min' && rules.some((y) => y.field === c.field && y.op === 'max')), to = rules.find((c) => c.field === from?.field && c.op === 'max'), f0 = from && x.field(from.field); if (from && to && f0) { const w = (v: string) => (f0.kind === 'money' ? round(Number(v)) : v); return [`${f0.id === 'value' ? '' : f0.id === 'days' ? '' : `${f0.name} `}${w(from.value[0])} to ${w(to.value[0])}${f0.kind === 'days' ? ' days' : ''}`, ...rules.filter((c) => c !== from && c !== to).map(one).slice(0, 1)].filter(Boolean).join(', '); }
  // "is open" goes without saying
  return rules.filter((c) => !(c.field === 'status' && c.value[0] === 'open')).map(one).filter(Boolean).slice(0, 2).join(', ').slice(0, 40);
}

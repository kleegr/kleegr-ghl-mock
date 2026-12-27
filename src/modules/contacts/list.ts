/**
 * The list of contacts as he set it up: the smart lists on top, what stands in the table, the
 * filters, how it's sorted, grouped and colored. The buttons of the page and the assistant press
 * the same things here (`useList.getState()`), and with the next visitor it's all as it was.
 */
import { lister } from '@/store/mailing';
import { create } from 'zustand';
import {
  AlignLeft, AtSign, BellOff, Building2, CalendarDays, CalendarClock, CircleDollarSign, CircleUserRound, Clock, Contact as Person, Flame, Globe, Hash, Layers, ListFilter, Mail, MapPin, Phone, Receipt, Sparkles, Tag, User, UserCheck, Users, type LucideIcon,
} from 'lucide-react';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { dueOf, takings } from '@/store/money';
import { perVisitor } from '@/utils/perVisitor';
import { countryOf, stateOf } from '@/data/where';
import { fullName } from '@/utils';
import { clock, dayYear, phoneWords } from '@/components/talk/channels';
import { aiKey } from './more/key';
import { cellOf, fitting, TINTS } from './more/reads';
import { scoreOf, scoreOn } from './more/score';

/* ── what is known about a contact ── */
export type Kind = 'text' | 'choice' | 'tags' | 'date' | 'number' | 'money' | 'yesno';
type Val = string | number | boolean | string[] | undefined;
export interface ListField {
  id: string; name: string; group: string; icon: LucideIcon; kind: Kind; width: number; get: (c: Contact) => Val;
  say?: (c: Contact) => string; options?: () => [value: string, words: string][];
  /** Kleegr counts it, nobody writes it: a crossed pen in the head. */
  fixed?: boolean;
}
type Store = ReturnType<typeof useStore.getState>;
const ABC = new Intl.Collator('en', { numeric: true, sensitivity: 'base' }).compare;
const uniq = (l: (string | undefined)[]) => [...new Set(l.filter((x): x is string => !!x))].sort(ABC);
const usd = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const big = (s: string) => s.replace(/[_-]+/g, ' ').replace(/^./, (x) => x.toUpperCase());
const sums = <T,>(l: T[], who: (x: T) => string | undefined, n: (x: T) => number) => { const m = new Map<string, number>(); for (const x of l) { const w = who(x); if (w) m.set(w, (m.get(w) ?? 0) + n(x)); } return m; };
/** Has a field of its own already, or is only a mark. */
const OWN = /^(dob|type|state|country|timezone|followers|phone_type|second_email|second_phone|leadScore|dnd .*)$/;
export const typeOf = (c: Contact) => String(c.customFields.type || (c.tags.includes('new') ? 'Lead' : 'Customer'));

function look(s: Store): ListField[] {
  const now = Date.now(), users = new Map(s.users.map((u) => [u.id, u.name])), firms = new Map(s.companies.map((c) => [c.id, c.name])), own = (k: string) => (c: Contact) => { const v = c.customFields[k]; return v === undefined || v === '' ? undefined : (v as Val); };
  const deals = sums(s.opportunities, (o) => o.contactId, () => 1), worth = sums(s.opportunities.filter((o) => o.status === 'open'), (o) => o.contactId, (o) => o.monetaryValue), visits = sums(s.appointments.filter((a) => a.status !== 'cancelled' && !a.blocked), (a) => a.contactId, () => 1);
  const bills = s.invoices.filter((v) => v.status !== 'draft'), paid = sums(takings(bills), (v) => v.contactId, (v) => v.total), owes = sums(bills.filter((v) => ['sent', 'viewed', 'overdue', 'partial'].includes(v.status)), (v) => v.contactId, dueOf);
  const next = new Map<string, string>(); for (const a of [...s.appointments].sort((x, y) => +new Date(x.startTime) - +new Date(y.startTime))) if (+new Date(a.startTime) > now && a.status !== 'cancelled' && !next.has(a.contactId)) next.set(a.contactId, a.startTime);
  const some = (get: ListField['get']) => () => uniq(s.contacts.flatMap((c) => { const v = get(c); return Array.isArray(v) ? v : [v === undefined ? undefined : String(v)]; })).map((x): [string, string] => [x, x]);
  const F = (group: string, id: string, name: string, icon: LucideIcon, kind: Kind, width: number, get: ListField['get'], more: Partial<ListField> = {}): ListField => ({ group, id, name, icon, kind, width, get, ...((kind === 'tags' || kind === 'choice') && !more.options ? { options: some(get) } : {}), ...more });
  const A = 'Contact', B = 'General info', C = 'Contact activity', D = 'Associations', E = 'Additional info';
  const made = (s.made ?? []).filter((m) => m.kind === 'field' && m.place === 'on:customers' && !s.parts.some((p) => p.out && p.id === `own/${m.id}`)), values = new Map((s.ownValues ?? []).map((v) => [v.id, v.value]));
  return [
    F(A, 'name', 'Contact name', User, 'text', 224, fullName, { fixed: true }), F(A, 'firstName', 'First name', User, 'text', 150, (c) => c.firstName), F(A, 'lastName', 'Last name', User, 'text', 150, (c) => c.lastName),
    F(A, 'phone', 'Phone', Phone, 'text', 186, (c) => c.phone, { say: (c) => phoneWords(c.phone) }), F(A, 'email', 'Email', Mail, 'text', 240, (c) => c.email),
    F(A, 'type', 'Contact type', Person, 'choice', 150, typeOf), F(A, 'source', 'Contact source', ListFilter, 'choice', 170, (c) => c.source),
    F(A, 'owner', 'Owner', UserCheck, 'choice', 170, (c) => c.ownerId, { say: (c) => users.get(c.ownerId) ?? '', options: () => s.users.map((u) => [u.id, u.name]) }),
    F(A, 'followers', 'Followers', Users, 'text', 170, own('followers')), F(A, 'tags', 'Tags', Tag, 'tags', 220, (c) => c.tags),
    F(A, 'dob', 'Date of birth', CalendarDays, 'date', 150, (c) => own('dob')(c) ?? own('Birthday')(c)), F(A, 'dnd', 'DND', BellOff, 'yesno', 100, (c) => c.dnd),
    F(B, 'company', 'Primary Company', Building2, 'choice', 204, (c) => (c.companyId ? firms.get(c.companyId) : undefined), { fixed: true, options: () => uniq(s.companies.map((x) => x.name)).map((x) => [x, x]) }),
    F(B, 'street', 'Street address', MapPin, 'text', 200, (c) => c.street), F(B, 'town', 'City', MapPin, 'choice', 150, (c) => c.town), F(B, 'state', 'State', MapPin, 'choice', 120, stateOf), F(B, 'country', 'Country', Globe, 'choice', 150, countryOf), F(B, 'zip', 'Postal code', MapPin, 'text', 120, (c) => c.zip),
    F(B, 'timezone', 'Timezone', Globe, 'text', 180, (c) => own('timezone')(c) ?? 'GMT-05:00 New York'), F(B, 'second_phone', 'Second phone', Phone, 'text', 178, own('second_phone')), F(B, 'second_email', 'Second email', AtSign, 'text', 230, own('second_email')),
    F(A, 'created', 'Created', CalendarDays, 'date', 186, (c) => c.createdAt, { fixed: true }), F(C, 'lastActivity', 'Last activity', Clock, 'date', 186, (c) => c.lastActivityAt, { fixed: true }),
    F(C, 'next', 'Next appointment', CalendarClock, 'date', 188, (c) => next.get(c.id), { fixed: true }),
    F(D, 'deals', 'Opportunities', Layers, 'number', 130, (c) => deals.get(c.id) ?? 0, { fixed: true }), F(D, 'worth', 'Open opportunity value', CircleDollarSign, 'money', 190, (c) => worth.get(c.id) ?? 0, { fixed: true }), F(D, 'visits', 'Appointments', CalendarDays, 'number', 130, (c) => visits.get(c.id) ?? 0, { fixed: true }),
    F(D, 'paid', 'Paid so far', Receipt, 'money', 140, (c) => paid.get(c.id) ?? 0, { fixed: true }), F(D, 'owes', 'Still owes', Receipt, 'money', 140, (c) => owes.get(c.id) ?? 0, { fixed: true }),
    ...uniq(s.contacts.flatMap((c) => Object.keys(c.customFields))).filter((k) => !OWN.test(k) && k !== 'Birthday' && k !== 'Followers').map((k) => { const l = s.contacts.map((c) => c.customFields[k]).filter((v) => v !== undefined && v !== ''), few = new Set(l).size <= 12 && l.length > 3; return F(E, `c:${k}`, big(k), l.every((v) => typeof v === 'number') ? Hash : AlignLeft, l.every((v) => typeof v === 'number') ? 'number' : l.every((v) => typeof v === 'boolean') ? 'yesno' : few ? 'choice' : 'text', 170, own(k)); }),
    ...(scoreOn(s) ? [F(C, 'score', 'Engagement score', Flame, 'number', 150, (c) => scoreOf(useStore.getState(), c.id), { fixed: true })] : []),
    ...s.aiColumns.map((x) => F('Filled by the AI', aiKey(x.id), x.name, Sparkles, 'text', 260, (c) => { const v = cellOf(useStore.getState(), x, c); return NONE.test(v) ? undefined : v; }, { say: (c) => cellOf(useStore.getState(), x, c), fixed: true })),
    ...made.map((m) => F(E, `own:${m.id}`, m.name, AlignLeft, ({ money: 'money', number: 'number', date: 'date', yesno: 'yesno', choice: 'choice' } as Record<string, Kind>)[m.field?.type ?? 'text'] ?? 'text', 170, (c) => { const v = values.get(`${m.id}|${c.id}`); return v === '' ? undefined : (v as Val); })),
  ];
}
const NONE = /^(Not said yet|Nothing open|Nothing)$/;
const KEYS = ['contacts', 'users', 'companies', 'opportunities', 'appointments', 'invoices', 'made', 'ownValues', 'parts', 'aiColumns'] as const;
type Known = { list: ListField[]; field: (id: string) => ListField | undefined };
let kept: { s: Store; min: number; known: Known } | null = null;
/** Counted once for each state of the store, and the very same thing comes back until something changes. */
export function listFields(s: Store): Known {
  const min = Math.floor(Date.now() / 60_000);
  if (!kept || kept.min !== min || scoreOn(kept.s) !== scoreOn(s) || KEYS.some((k) => kept!.s[k] !== s[k])) { const list = [...look(s), ...useList.getState().dynamic.map(dynamicField)]; const by = new Map(list.map((f) => [f.id, f])); kept = { s, min, known: { list, field: (id) => by.get(id) } }; }
  return kept.known;
}
/** What stands in the table. Dates come with their hour behind them. */
export function wordsOf(f: ListField, c: Contact): string {
  if (f.say) return f.say(c); const v = f.get(c); if (v === undefined || v === '') return '';
  return f.kind === 'date' ? dayYear(String(v)) : f.kind === 'money' ? (v ? usd(Number(v)) : '') : f.kind === 'yesno' ? (v ? 'Yes' : 'No') : Array.isArray(v) ? v.join(', ') : String(v);
}
export const hourOf = (f: ListField, c: Contact) => (['created', 'lastActivity', 'next'].includes(f.id) && f.get(c) ? clock(String(f.get(c))) : '');

/* ── columns that work out a value from other fields ── */
export const DYNAMIC: { id: string; name: string; about: string }[] = [
  { id: 'dyn:quiet', name: 'Days quiet', about: 'How long nothing happened' }, { id: 'dyn:since', name: 'Days as a contact', about: 'Counted from the day they were created' },
  { id: 'dyn:place', name: 'Full address', about: 'Street, city and postal code in one' }, { id: 'dyn:total', name: 'Total worth', about: 'Paid so far and open opportunities together' },
];
const daysSince = (iso: string) => Math.max(0, Math.floor((Date.now() - +new Date(iso)) / DAY));
function dynamicField(id: string): ListField {
  const d = DYNAMIC.find((x) => x.id === id) ?? DYNAMIC[0], base = { id, name: d.name, group: 'Dynamic columns', icon: Hash, width: 170, fixed: true }, sum = (c: Contact) => { const s = useStore.getState(); return s.opportunities.filter((o) => o.contactId === c.id && o.status === 'open').reduce((n, o) => n + o.monetaryValue, 0) + s.invoices.filter((v) => v.contactId === c.id && v.status === 'paid').reduce((n, v) => n + v.total, 0); };
  return id === 'dyn:place' ? { ...base, kind: 'text', width: 260, get: (c) => [c.street, c.town, c.zip].filter(Boolean).join(', ') } : id === 'dyn:total' ? { ...base, kind: 'money', get: sum } : { ...base, kind: 'number', get: (c) => daysSince(id === 'dyn:since' ? c.createdAt : c.lastActivityAt) };
}

/* ── filters ── */
const DAY = 864e5;
export interface Rule { id: string; field: string; op: string; /** Several are any of them. */ value: string[] }
/** All rules of a group fit, or all of another group. */
export interface Group { id: string; rules: Rule[] }
export type Ops = [id: string, words: string][];
const ENDS: Ops = [['empty', 'Is empty'], ['filled', 'Is not empty']];
export const opsOf = (k: Kind): Ops => (k === 'text' ? [['is', 'Is'], ['not', 'Is not'], ['has', 'Contains'], ['hasnt', 'Does not contain'], ...ENDS] : k === 'number' || k === 'money' ? [['is', 'Is'], ['not', 'Is not'], ['more', 'Is more than'], ['less', 'Is less than'], ...ENDS] : k === 'yesno' ? [['is', 'Is']] : [['is', 'Is'], ['not', 'Is not'], ...ENDS]);
export const noValue = (op: string) => op === 'empty' || op === 'filled';
/** The ways to say a day. Those with a third part ask for a number of days or a date. */
export const DAYS: [id: string, words: string, asks?: 'days' | 'date' | 'dates' | 'month'][] = [
  ['today', 'Today'], ['yesterday', 'Yesterday'], ['week', 'This week'], ['month', 'This month'], ['quarter', 'This quarter'], ['in', 'In month', 'month'], ['year', 'This year'], ['on', 'On', 'date'], ['between', 'Between', 'dates'],
  ['more', 'More than', 'days'], ['after', 'After date', 'date'], ['less', 'Less than', 'days'], ['before', 'Before date', 'date'], ['next', 'In the next', 'days'], ['last', 'In the last', 'days'],
];
let n = 0;
export const newId = (p = 'r') => `${p}${++n}_${Date.now().toString(36)}`;
export const rule = (field: string, op: string, ...value: string[]): Rule => ({ id: newId(), field, op, value });
export const ready = (r: Rule, f?: ListField) => !!f && (noValue(r.op) || (r.value.some(Boolean) && (f.kind !== 'date' || !DAYS.find((d) => d[0] === r.value[0])?.[2] || !!r.value[1])));

const dawn = (t: number | Date) => new Date(t).setHours(0, 0, 0, 0);
function dayFits(v: string, [how, a, b]: string[]): boolean {
  const t = +new Date(v), d = new Date(v), now = new Date(), day = dawn(t), today = dawn(now), num = Number(a) * DAY, ask = a ? dawn(new Date(`${a}T12:00`)) : 0; if (Number.isNaN(t)) return false;
  switch (how) {
    case 'today': return day === today; case 'yesterday': return Math.round((today - day) / DAY) === 1; case 'week': { const from = new Date(today); from.setDate(from.getDate() - from.getDay()); return t >= +from && t < +from + 7 * DAY; }
    case 'month': return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); case 'quarter': return Math.floor(d.getMonth() / 3) === Math.floor(now.getMonth() / 3) && d.getFullYear() === now.getFullYear(); case 'year': return d.getFullYear() === now.getFullYear();
    case 'in': return d.getMonth() === Number(a) - 1; case 'on': return day === ask; case 'between': return day >= ask && day <= dawn(new Date(`${b || a}T12:00`)); case 'after': return day > ask; case 'before': return day < ask;
    case 'more': return +now - t > num; case 'less': case 'last': return +now - t <= num && t <= +now; case 'next': return t >= +now && t - +now <= num; default: return true;
  }
}
export function fits(c: Contact, r: Rule, f?: ListField): boolean {
  if (!f || !ready(r, f)) return true; const v = f.get(c), none = v === undefined || v === '' || (Array.isArray(v) && !v.length);
  if (r.op === 'empty') return none; if (r.op === 'filled') return !none;
  if (f.kind === 'date') { const yes = !none && dayFits(String(v), r.value); return r.op === 'not' ? !yes : yes; }
  if (f.kind === 'number' || f.kind === 'money') { const x = Number(v ?? 0), y = Number(r.value[0]); return r.op === 'more' ? x > y : r.op === 'less' ? x < y : r.op === 'not' ? x !== y : x === y; }
  if (f.kind === 'yesno') return !!v === (r.value[0] === 'yes');
  const low = (x: unknown) => String(x ?? '').trim().toLowerCase(), wants = r.value.filter(Boolean).map(low);
  if (r.op === 'has' || r.op === 'hasnt') { const hay = `${low(v)} ${low(f.say?.(c))} ${low(v).replace(/\D/g, '') }`, yes = wants.some((w) => hay.includes(w) || (f.id === 'phone' && w.replace(/\D/g, '').length > 2 && hay.includes(w.replace(/\D/g, '')))); return r.op === 'has' ? yes : !yes; }
  const yes = (Array.isArray(v) ? v : [v]).some((x) => wants.includes(low(x))) || (!!f.say && wants.includes(low(f.say(c)))); return r.op === 'not' ? !yes : yes;
}
export function filtered(l: Contact[], groups: Group[], field: (id: string) => ListField | undefined): Contact[] {
  const on = groups.map((g) => g.rules.filter((r) => ready(r, field(r.field)))).filter((g) => g.length);
  return on.length ? l.filter((c) => on.some((g) => g.every((r) => fits(c, r, field(r.field))))) : l;
}
export const countRules = (groups: Group[]) => groups.reduce((x, g) => x + g.rules.filter((r) => ready(r, listFields(useStore.getState()).field(r.field))).length, 0);

export interface SortBy { field: string; down: boolean }
export function sorted(l: Contact[], sorts: SortBy[], field: (id: string) => ListField | undefined): Contact[] {
  const by = (sorts.length ? sorts : [{ field: 'lastActivity', down: true }]).map((x) => ({ f: field(x.field), sign: x.down ? -1 : 1 })).filter((x) => x.f);
  const key = (f: ListField, c: Contact) => { const v = f.get(c); return f.kind === 'date' ? (v ? +new Date(String(v)) : undefined) : typeof v === 'number' ? v : typeof v === 'boolean' ? Number(v) : wordsOf(f, c) || undefined; };
  const keys = l.map((c) => ({ c, k: by.map(({ f }) => key(f!, c)) }));
  return keys.sort((a, b) => { for (let i = 0; i < by.length; i++) { const x = a.k[i], y = b.k[i]; if (x === y) continue; if (x === undefined) return 1; if (y === undefined) return -1; const d = typeof x === 'number' && typeof y === 'number' ? x - y : ABC(String(x), String(y)); if (d) return d * by[i].sign; } return 0; }).map((x) => x.c);
}

/* ── colors by what stands in it ── */
export const PAINT = { red: ['#f04438', '#fee4e2'], orange: ['#ef6820', '#fce7d8'], amber: ['#f79009', '#fef0c7'], green: ['#12b76a', '#d1fadf'], teal: ['#15b79e', '#ccfbef'], blue: ['#2e90fa', '#d1e9ff'], indigo: ['#6172f3', '#e0eaff'], purple: ['#875bf7', '#ece9fe'], pink: ['#ee46bc', '#fce7f6'], gray: ['#98a2b3', '#eaecf0'] } as const;
export type Paint = keyof typeof PAINT;
export interface ColorRule { id: string; name: string; color: Paint; /** Nothing: the whole row. */ cells: string[]; rules: Rule[]; on: boolean; /** Said in words instead of conditions ("owes us"): how the assistant makes them. They hold on every list. */ words?: string }
export const READY: (Omit<ColorRule, 'id' | 'on'> & { about: string })[] = [
  { name: 'Going cold', about: 'No activity for 30 days', color: 'amber', cells: [], rules: [rule('lastActivity', 'is', 'more', '30')] }, { name: 'VIP contacts', about: "Tagged 'vip'", color: 'purple', cells: [], rules: [rule('tags', 'is', 'vip')] },
  { name: 'New this week', about: 'Added in the last 7 days', color: 'green', cells: [], rules: [rule('created', 'is', 'last', '7')] }, { name: 'Missing email', about: 'The Email cell, when empty', color: 'red', cells: ['email'], rules: [rule('email', 'empty')] },
  { name: 'Missing phone', about: 'The Phone cell, when empty', color: 'orange', cells: ['phone'], rules: [rule('phone', 'empty')] }, { name: 'Do not disturb', about: 'Contacts with DND on', color: 'gray', cells: [], rules: [rule('dnd', 'is', 'yes')] },
];
const AS: Record<string, Paint> = { Yellow: 'amber', Red: 'red', Green: 'green', Blue: 'blue', Purple: 'purple', Orange: 'orange', Pink: 'pink', Gray: 'gray' };
/** The rules said in words, as rules of the window. */
export const spokenRules = (s: Store = useStore.getState()): ColorRule[] => s.colorRules.map((r) => ({ id: r.id, name: r.words.replace(/^./, (x) => x.toUpperCase()), words: r.words, color: AS[TINTS.find(([h]) => h === r.color)?.[1] ?? 'Blue'] ?? 'blue', cells: [], rules: [], on: r.on }));
/** What was changed on them in the window goes back where the assistant keeps them. */
export function keepSpoken(l: ColorRule[]) { const s = useStore.getState(), hex = (c: Paint) => TINTS.find(([, n]) => AS[n] === (c === 'teal' ? 'green' : c === 'indigo' ? 'blue' : c))![0], next = l.flatMap((r) => (r.words ? [{ id: r.id, words: r.words, color: hex(r.color), on: r.on }] : [])); if (JSON.stringify(next) !== JSON.stringify(s.colorRules)) useStore.setState({ colorRules: next }); }
let meant: { on: unknown[]; who: Map<string, Set<string>> } | null = null;
const means = (words: string, id: string) => { const s = useStore.getState(), on = [s.contacts, s.invoices, s.appointments, s.messages, s.scoreRules]; if (!meant || meant.on.some((x, i) => x !== on[i])) meant = { on, who: new Map() }; let l = meant.who.get(words); if (!l) meant.who.set(words, (l = new Set(fitting(s, words).map((c) => c.id)))); return l.has(id); };
/** The first rule on top that fits wins. For the row, or for one cell of it. */
export function paintOf(c: Contact, rules: ColorRule[], field: (id: string) => ListField | undefined, cell?: string): Paint | undefined {
  return rules.find((r) => r.on && (cell ? r.cells.includes(cell) : !r.cells.length) && (r.words ? means(r.words, c.id) : r.rules.some((x) => ready(x, field(x.field)))) && r.rules.every((x) => fits(c, x, field(x.field))))?.color;
}

/* ── the smart lists ── */
export interface Look { columns: string[]; filters: Group[]; sorts: SortBy[]; group: string; board: boolean; colors: ColorRule[]; stripe: boolean }
export interface SmartList { id: string; name: string; /** Stands on top as a tab. */ pinned: boolean; own?: boolean; look: Look }
const USUAL = ['phone', 'email', 'company', 'created', 'lastActivity', 'tags'], BLANK: Look = { columns: USUAL, filters: [], sorts: [], group: '', board: false, colors: [], stripe: false };
export const any = (...l: Rule[]): Group[] => l.map((r) => ({ id: newId('g'), rules: [r] })), list = (id: string, name: string, pinned: boolean, filters: Group[] = []): SmartList => ({ id, name, pinned, look: { ...BLANK, filters } });
const FIRST: SmartList[] = [
  list('all', 'All', true), list('new', 'New', true, any(rule('tags', 'is', 'new'), rule('created', 'is', 'last', '30'))), list('owes', 'Still owes', true, any(rule('owes', 'more', '0'))),
  list('quiet', 'Quiet', true, any(rule('lastActivity', 'is', 'more', '30'))), list('next', 'Coming up', false, any(rule('next', 'filled'))), list('week', 'This week', false, any(rule('lastActivity', 'is', 'last', '7'))),
];
export type Height = 'Compact' | 'Comfortable' | 'Spacious';
export interface ListState {
  lists: SmartList[]; at: string; /** What he changed and didn't save, for each list. */ now: Record<string, Look>; height: Height; striped: boolean; /** Opens first: one list, or the one he had open last. */ first: string; dynamic: string[];
  open: (id: string) => void; set: (patch: Partial<Look>) => void; discard: () => void; save: () => void; make: (name: string, copy?: boolean, filters?: Group[]) => string; change: (id: string, patch: Partial<Pick<SmartList, 'name' | 'pinned'>>) => void; remove: (id: string) => void; copy: (id: string) => string; move: (from: number, to: number) => void;
  prefer: (patch: Partial<Pick<ListState, 'height' | 'striped' | 'first'>>) => void; addDynamic: (id: string) => void;
}
export const useList = perVisitor(create<ListState>((set, get) => ({
  lists: FIRST, at: 'all', now: {}, height: 'Comfortable', striped: false, first: 'all', dynamic: [],
  open: (id) => set((s) => (s.lists.some((l) => l.id === id) ? { at: id, lists: s.lists.map((l) => (l.id === id ? { ...l, pinned: true } : l)) } : {})),
  set: (patch) => set((s) => { const l = s.lists.find((x) => x.id === s.at)!, now = { ...(s.now[s.at] ?? l.look), ...patch }; if (JSON.stringify(now) === JSON.stringify(l.look)) { const { [s.at]: _, ...rest } = s.now; return { now: rest }; } return { now: { ...s.now, [s.at]: now } }; }),
  discard: () => set((s) => { const { [s.at]: _, ...rest } = s.now; return { now: rest }; }),
  save: () => set((s) => { const { [s.at]: now, ...rest } = s.now; return now ? { now: rest, lists: s.lists.map((l) => (l.id === s.at ? { ...l, look: now } : l)) } : {}; }),
  make: (name, copy, filters) => { const id = newId('list'); set((s) => { const { [s.at]: now, ...rest } = s.now, look = copy ? now ?? s.lists.find((l) => l.id === s.at)!.look : { ...BLANK, filters: filters ?? [] }; return { lists: [...s.lists, { id, name: name.trim() || 'New smart list', pinned: true, own: true, look }], at: id, now: copy ? rest : s.now }; }); return id; },
  change: (id, patch) => set((s) => ({ lists: s.lists.map((l) => (l.id === id ? { ...l, ...patch } : l)), at: patch.pinned === false && s.at === id ? 'all' : s.at })),
  remove: (id) => set((s) => (id === 'all' ? {} : { lists: s.lists.filter((l) => l.id !== id), at: s.at === id ? 'all' : s.at, first: s.first === id ? 'all' : s.first })),
  copy: (id) => { const to = newId('list'); set((s) => ({ lists: s.lists.flatMap((l) => (l.id === id ? [l, { ...l, id: to, name: `${l.name} copy`, own: true }] : [l])) })); return to; },
  move: (from, to) => set((s) => { const l = [...s.lists], [x] = l.splice(from, 1); l.splice(to, 0, x); return { lists: l }; }),
  prefer: (patch) => set(patch),
  addDynamic: (id) => { if (!get().dynamic.includes(id)) { kept = null; set((s) => ({ dynamic: [...s.dynamic, id] })); } },
})));
/* What he set up is kept with the rest of what is his, in one line: so "take that back" brings a list back too, and the assistant and the page mean the same. */
const LINE = 'contacts.list', pack = ({ lists, now, height, striped, first, dynamic }: ListState) => JSON.stringify({ lists, now, height, striped, first, dynamic }), FRESH = pack(useList.getState()), lineOf = (s: Store) => s.prefs.find((p) => p.id === LINE)?.value as string | undefined;
let busy = false;
useList.subscribe((s, was) => { if (busy) return; const v = pack(s); if (v === pack(was) || v === (lineOf(useStore.getState()) ?? FRESH)) return; busy = true; useStore.getState().setPref(LINE, v); busy = false; });
useStore.subscribe((s, was) => { if (busy || s.prefs === was.prefs || s.visitor !== was.visitor) return; const v = lineOf(s) ?? FRESH; if (v === (lineOf(was) ?? FRESH)) return; busy = true; kept = null; const to = JSON.parse(v) as Pick<ListState, 'lists'>, { at } = useList.getState(); useList.setState({ ...to, at: to.lists.some((l) => l.id === at) ? at : 'all' }); busy = false; });
export const lookNow = (s: ListState = useList.getState()): Look => s.now[s.at] ?? s.lists.find((l) => l.id === s.at)?.look ?? BLANK;
/** Who stands on one list right now. */
export const onList = (l: SmartList, s: Store = useStore.getState()): Contact[] => filtered(s.contacts, l.look.filters, listFields(s).field);
/** Emails and texts to many can go to one of these lists: the store asks here who stands on it. */
lister.of = (name) => { const l = useList.getState().lists.find((x) => x.name.toLowerCase() === name.toLowerCase()); return l ? onList(l) : []; }; lister.names = () => useList.getState().lists.map((l) => l.name);

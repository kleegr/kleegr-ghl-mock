/** What stands in Field Services Settings: the plain values, and what they mean. The screens, /book, the schedule and the texts all read it here. */
import type { ID, Job, Product, Visit, VisitStatus } from '@/types';

/** What one point of a checklist wants: a tick, a line, one of several, or a date. */
export type ItemKind = 'check' | 'text' | 'choice' | 'date';
export interface ListItem { id: ID; title: string; must?: boolean; kind?: ItemKind; options?: string[] }
export interface Checklist { id: ID; name: string; items: ListItem[]; /** 'all', or only for these services. */ for: 'all' | ID[] }
/** One word the team uses for a state. Several can stand for the same one, the first is the usual one. */
export interface Label { id: ID; of: VisitStatus; name: string }
/** Something the booking page asks besides the first name. */
export interface Asked { id: ID; label: string; kind: 'line' | 'text' | 'choice'; options?: string[]; on: boolean; must?: boolean }
export type SendBy = 'sms' | 'email' | 'whatsapp';
export interface Note { on: boolean; text: string; /** None = the way that customer writes. */ by?: SendBy }
export type OfficeNote = 'request' | 'completed' | 'noshow' | 'cancelled';

/** Which visits a list shows. Empty = all of them. */
export interface VisitFilter { staff?: ID[]; /** Labels, as they stand in the settings. */ status?: ID[]; when?: 'today' | 'tomorrow' | 'week' | 'next' | 'past'; service?: ID; town?: string }
export interface VisitList { id: ID; name: string; tab: string; filter: VisitFilter }

export interface FieldRules {
  /** Belongs to this run of the demo; after a reset the plain ones count again. */
  rev: number;
  /** Minutes between two start times that are offered. */
  step: number;
  /** The soonest a visit can start, in minutes from now. */
  lead: number;
  /** How many days "Find available time" looks ahead for the office. */
  ahead: number;
  /** How many days ahead a customer can book. */
  bookAhead: number;
  /** Date-based instead: only from this day to that one, "2027-01-04". Left out: range-based, so many days ahead. */
  bookDates?: { from: string; to: string };
  /** Somebody outside of every service area books: the office looks first, or he can't. */
  outside?: 'review' | 'block';
  /** The customer hears "9:00 to 9:30": so many minutes. 0 = the exact time. */
  window: number;
  /** What a customer picks on the booking page. */
  pick: 'time' | 'window' | 'date';
  /** Those windows, in minutes of the day. */
  windows: [number, number][];
  /** Booked at once, or the office looks first. */
  how: 'instant' | 'request';
  /** Nothing free: he may send a request. */
  askWhenFull: boolean;
  pay: { how: 'person' | 'online' | 'file'; part: 'deposit' | 'full'; percent: number };
  form: Asked[];
  /** The page he books on. */
  page: { title: string; line: string; prices: boolean; minutes: boolean; hide: ID[] };
  /** The usual word for each state. */
  words: Record<VisitStatus, string>;
  /** All words in their order. Left out: only the usual ones. */
  labels?: Label[];
  checklists: Checklist[];
  /** The two texts field services sends itself. The others are automations. */
  notes: { scheduled: Note; moved: Note };
  office: Record<OfficeNote, boolean>;
  /** The drive between two visits is kept free. */
  travel: boolean;
  /** The clock starts at "Checked in" and stops at the end. */
  clock: boolean;
  /** "Done" only when the points marked as a must are done. */
  mustFirst: boolean;
  /** The last visit is done: the invoice stands there as a draft. */
  billDone: boolean;
  /** The AI that answers for field services. */
  receptionist?: ID;
  /** "Book online" stands on his Google listing. */
  google: boolean;
  /** Lists of visits he put together himself, and the columns he wants to see. */
  visitLists: VisitList[];
  visitColumns?: string[];
  /** The worker's phone was looked at: the last step on the first page. */
  phoneSeen?: boolean;
}

export const VISIT_WORDS: Record<VisitStatus, string> = { pending: 'Not started', onway: 'On my way', checkedin: 'Checked in', completed: 'Completed', noshow: 'No show', cancelled: 'Cancelled', invalid: 'Invalid' };
export const PLAIN_NOTES: FieldRules['notes'] = {
  scheduled: { on: true, text: "You're in for {when}, {worker} is coming. You'll get a text when we're on the way." },
  moved: { on: true, text: 'Small change: {worker} will be there {when}. Is that all right?' },
};
export const PLAIN_RULES: FieldRules = {
  rev: -1, step: 30, lead: 20, ahead: 7, bookAhead: 60, window: 30, pick: 'time', windows: [[540, 720], [720, 900], [900, 1080]], how: 'instant', askWhenFull: false,
  pay: { how: 'person', part: 'deposit', percent: 25 },
  form: [{ id: 'q_address', label: 'Service address', kind: 'line', on: true }, { id: 'q_about', label: 'Anything we should know?', kind: 'text', on: true }],
  page: { title: '', line: '', prices: true, minutes: true, hide: [] },
  words: VISIT_WORDS, notes: PLAIN_NOTES, office: { request: true, completed: false, noshow: false, cancelled: false }, travel: true, clock: true, mustFirst: true, billDone: false, google: false, visitLists: [],
  checklists: [{ id: 'cl_1', name: 'Every visit', for: 'all', items: ['Took a picture before', 'Work done and tried out', 'Place left clean', 'Told the customer what was done'].map((title, i) => ({ id: `cl_1_${i}`, title, must: i === 1 })) }],
};

type D = { fieldRules?: FieldRules; demoRevision?: number; jobs?: Job[]; visits?: Visit[]; products?: Product[] };
/** The lists a trade brought along: they stand on its visits, so they stand in the settings too, each with its service. */
function broughtLists(d: D): Checklist[] {
  const known = new Set(PLAIN_RULES.checklists.flatMap((l) => l.items.map((i) => i.title))), out: Checklist[] = [], seen = new Set<string>();
  for (const v of d.visits ?? []) {
    const mine = v.checklist.filter((c) => !c.list); if (!mine.length || mine.every((c) => known.has(c.title))) continue;
    const key = mine.map((c) => c.title).join('|'); if (seen.has(key)) continue; seen.add(key);
    const service = d.jobs?.find((j) => j.id === v.jobId)?.lines.find((l) => l.kind === 'service' && l.productId), name = d.products?.find((p) => p.id === service?.productId)?.name ?? v.title;
    out.push({ id: `cl_t${out.length + 1}`, name: `${name} checklist`, for: service?.productId ? [service.productId] : [], items: mine.map((c, i) => ({ id: `cl_t${out.length + 1}_${i}`, title: c.title, must: c.must })) });
  }
  return out;
}
export const rulesOf = (d: D): FieldRules => {
  if (d.fieldRules && d.fieldRules.rev === (d.demoRevision ?? 0)) return d.fieldRules;
  const more = broughtLists(d); return more.length ? { ...PLAIN_RULES, checklists: [...PLAIN_RULES.checklists, ...more] } : PLAIN_RULES;
};

// ── the words for a state ───────────────────────────────────────────────
export const STATUSES = Object.keys(VISIT_WORDS) as VisitStatus[];
/** All words in their order; the first one of a state always is what `words` says. */
export function labelsOf(r: Pick<FieldRules, 'labels' | 'words'>): Label[] {
  const seen = new Set<VisitStatus>(), l = (r.labels ?? STATUSES.map((of) => ({ id: of, of, name: r.words[of] }))).map((x) => { if (seen.has(x.of)) return x; seen.add(x.of); return { ...x, name: r.words[x.of] }; });
  return [...l, ...STATUSES.filter((s) => !seen.has(s)).map((of) => ({ id: of as ID, of, name: r.words[of] }))];
}
export const usualLabel = (r: Pick<FieldRules, 'labels' | 'words'>, s: VisitStatus) => labelsOf(r).find((x) => x.of === s)!;
/** What stands on this visit. */
export const wordOf = (r: Pick<FieldRules, 'labels' | 'words'>, v: Pick<Visit, 'status' | 'label'>) => (v.label && r.labels?.find((x) => x.id === v.label && x.of === v.status)?.name) || r.words[v.status];

// ── texts ───────────────────────────────────────────────────────────────
/** Puts the names in. With nobody on the visit yet, "{worker} is coming" falls away. */
export function fillNote(text: string, v: { when?: string; worker?: string; first?: string; service?: string }): string {
  const t = v.worker ? text : text.replace(/,?\s*\{worker\}(?![^,.!?]*\{when\})[^,.!?]*/g, '').replace(/([.!?])\s*\./g, '$1');
  return t.replace(/\{worker\}/g, v.worker || 'we').replace(/\{when\}/g, v.when ?? '').replace(/\{first\}/g, v.first ?? '').replace(/\{service\}/g, v.service ?? '').replace(/\s{2,}/g, ' ').trim();
}

// ── from when to when a customer can book ───────────────────────────────
export function bookSpan(r: Pick<FieldRules, 'bookAhead' | 'bookDates'>, now = Date.now()): { from: number; to: number; days: number } {
  const day = new Date(now).setHours(0, 0, 0, 0), b = r.bookDates, from = b ? Math.max(day, +new Date(`${b.from}T00:00`)) : day, to = b ? +new Date(`${b.to}T23:59`) : day + (r.bookAhead + 1) * 864e5; return { from, to, days: Math.max(0, Math.min(370, Math.ceil((to - day) / 864e5))) };
}

// ── checklists ──────────────────────────────────────────────────────────
export const onJob = (l: Checklist, j?: Job) => l.for === 'all' || !!j?.lists?.includes(l.id) || (l.for as ID[]).some((p) => j?.lines.some((x) => x.kind === 'service' && x.productId === p));

// ── booking windows ─────────────────────────────────────────────────────
const clock = (m: number) => new Date(2026, 0, 5, 0, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '');
/** "9 AM – 12 PM", "1 – 4 PM" */
export const windowWords = ([a, b]: [number, number]) => { const x = clock(a), y = clock(b); return x.slice(-2) === y.slice(-2) ? `${x.slice(0, -3)} – ${y}` : `${x} – ${y}`; };

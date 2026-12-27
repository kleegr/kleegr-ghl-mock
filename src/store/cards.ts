/**
 * The board the way he wants it: what stands on a card, the colored labels that come and go by rule,
 * the saved lists with their filters, and what the page shows now. By hand and by word it's the same.
 */
import type { ID, Opportunity, Pipeline } from '@/types';
import { isMade, newId, replace, type Get, type Set } from './base';
import { daysHere, factsOf, fits, isEmpty, ready, say, stepSince, tagFits, URGENT, type CardData, type CardField, type Cond, type Facts, type SmartTag } from './cardRules';

export type CardShape = 'default' | 'compact' | 'plain';
export type Sign = 'call' | 'chat' | 'tags' | 'notes' | 'tasks' | 'appointments';
export const SIGNS: Sign[] = ['call', 'chat', 'tags', 'notes', 'tasks', 'appointments'];
/** So many fields stand on a card, not more. */
export const MOST = 8;
/** What stands on every card. There's one of it. */
export interface CardLook { id: 'card'; fields: string[]; shape: CardShape; signs: Sign[]; /** The initials of whoever has it. */ face: boolean; his?: boolean }

/** Which ones show: the status, and the other rules, all of them or any one of them. */
export interface Filters { status: Opportunity['status'][]; conds: Cond[]; any?: boolean; /** Or whoever fits all of one of these. */ or?: { status: Opportunity['status'][]; conds: Cond[] }[] }
export const NONE: Filters = { status: [], conds: [] };
export const RUNNING: Filters = { status: ['open', 'won'], conds: [] };
export type SortBy = 'urgent' | 'value' | 'days' | 'close' | 'created' | 'updated' | 'name';
export interface Sort { by: SortBy; up: boolean }
export interface DealList { id: ID; name: string; filters: Filters; sort: Sort; /** Who sees it besides him: everybody, or these. None = only he. */ who?: 'all' | ID[] }
export const FIRST = 'list_open';
/** What the page shows now. There's one of it. */
export interface BoardView { id: 'now'; pipeline: ID; list: ID; words: string; table: boolean }

export interface CardsData { smartTags: SmartTag[]; dealLists: DealList[]; cardLook: CardLook[]; boardView: BoardView[] }
export interface CardsSlice extends CardsData {
  setCard: (patch: Partial<Omit<CardLook, 'id'>>) => void;
  addSmartTag: (x: Omit<SmartTag, 'id' | 'on'> & { on?: boolean }) => SmartTag;
  updateSmartTag: (id: ID, patch: Partial<SmartTag>) => void;
  /** The filters that asked for it go with it. */
  removeSmartTag: (id: ID) => void;
  moveSmartTag: (id: ID, to: number) => void;
  /** By hand: this one can't wait. */
  markUrgent: (ids: ID[], on: boolean) => void;
  setBoard: (patch: Partial<Omit<BoardView, 'id'>>) => void;
  addDealList: (name: string, filters: Filters, sort: Sort) => DealList;
  changeDealList: (id: ID, patch: Partial<Omit<DealList, 'id'>>) => void;
  removeDealList: (id: ID) => void;
  /** The first list, nothing filtered, nothing searched for. */
  showAllDeals: (pipeline?: ID) => void;
  /** This card is on the board now, whatever was filtered. */
  revealDeal: (id: ID) => void;
}

/** The step says it: the one before the last is won, the last is lost, or they are called that. */
export function statusAt(p: Pipeline, stageId: ID): Opportunity['status'] {
  const i = p.stages.findIndex((x) => x.id === stageId), last = p.stages.length, name = p.stages[i]?.name ?? '';
  return last > 2 && i === last - 2 && !/lost|no\b/i.test(name) ? 'won' : last > 2 && i === last - 1 && !/won|paid|done|yes/i.test(name) ? 'lost' : /^won$/i.test(name) ? 'won' : /^lost$/i.test(name) ? 'lost' : 'open';
}

const first = (): DealList => ({ id: FIRST, name: 'Open opportunities', filters: RUNNING, sort: { by: 'urgent', up: false } });
export const passes = (f: Filters, o: Opportunity, x: Facts): boolean => { if (f.or?.some((g) => (g.status.length || g.conds.some((c) => ready(c, x))) && passes(g, o, x))) return true; if (f.status.length && !f.status.includes(o.status)) return false; const l = f.conds.filter((c) => ready(c, x)); return !l.length || (f.any ? l.some((c) => fits(c, o, x)) : l.every((c) => fits(c, o, x))); };
export const found = (words: string, o: Opportunity, x: Facts) => {
  const q = words.trim().toLowerCase(), digits = q.replace(/\D/g, ''); if (!q) return true; const c = x.contact(o.contactId);
  return `${o.name} ${o.businessName ?? ''} ${o.source ?? ''} ${c ? `${c.firstName} ${c.lastName} ${c.email}` : ''}`.toLowerCase().includes(q) || (digits.length > 2 && !!c?.phone.replace(/\D/g, '').includes(digits));
};

export const cardsSlice = (set: Set, get: Get): CardsSlice => ({
  smartTags: [], dealLists: [first()], cardLook: [{ id: 'card', fields: ['value'], shape: 'default', signs: SIGNS, face: true }], boardView: [{ id: 'now', pipeline: '', list: FIRST, words: '', table: false }],
  setCard: (patch) => set((s) => ({ cardLook: s.cardLook.map((l) => ({ ...l, ...patch, ...(patch.fields ? { fields: [...new Set(patch.fields)].slice(0, MOST) } : {}), his: true })) })),
  addSmartTag: (x) => { const t: SmartTag = { on: true, ...x, id: newId('label') }; set((s) => ({ smartTags: [...s.smartTags, t] })); return t; },
  updateSmartTag: (id, patch) => set((s) => ({ smartTags: replace(s.smartTags, id, { ...patch, his: true }) })),
  removeSmartTag: (id) => set((s) => ({ smartTags: s.smartTags.filter((t) => t.id !== id), dealLists: s.dealLists.map((l) => (l.filters.conds.some((c) => c.field === 'label' && c.value.includes(id)) ? { ...l, filters: { ...l.filters, conds: l.filters.conds.map((c) => (c.field === 'label' ? { ...c, value: c.value.filter((v) => v !== id) } : c)).filter((c) => c.field !== 'label' || c.value.length) } } : l)) })),
  moveSmartTag: (id, to) => set((s) => { const l = s.smartTags.filter((t) => t.id !== id), it = s.smartTags.find((t) => t.id === id); if (it) l.splice(Math.max(0, Math.min(to, l.length)), 0, it); return { smartTags: l }; }),
  markUrgent: (ids, on) => ids.forEach((id) => { if (!!get().opportunities.find((o) => o.id === id)?.urgent !== on) get().updateOpportunity(id, { urgent: on }); }),
  setBoard: (patch) => set((s) => ({ boardView: s.boardView.map((v) => ({ ...v, ...patch })) })),
  addDealList: (name, filters, sort) => { const l: DealList = { id: newId('dlist'), name: name.trim() || 'My list', filters, sort }; set((s) => ({ dealLists: [...s.dealLists, l] })); get().setBoard({ list: l.id }); return l; },
  changeDealList: (id, patch) => set((s) => ({ dealLists: s.dealLists.map((l) => (l.id === id ? { ...l, ...patch } : l)) })),
  removeDealList: (id) => { if (id === FIRST) return; set((s) => ({ dealLists: s.dealLists.filter((l) => l.id !== id) })); if (get().boardView[0].list === id) get().setBoard({ list: FIRST }); },
  showAllDeals: (pipeline) => { get().changeDealList(FIRST, { filters: RUNNING }); get().setBoard({ list: FIRST, words: '', ...(pipeline ? { pipeline } : {}) }); },
  revealDeal: (id) => {
    const s = get(), o = s.opportunities.find((x) => x.id === id), v = s.boardView[0], l = s.dealLists.find((x) => x.id === v.list); if (!o) return; const x = factsOf(s);
    if (!l || !passes(l.filters, o, x) || !found(v.words, o, x)) get().showAllDeals(o.pipelineId); else if (v.pipeline !== o.pipelineId) get().setBoard({ pipeline: o.pipelineId });
  },
});

/* ── what a business starts with ── */
const mean = (n: number) => { const m = n / 10 ** Math.floor(Math.log10(n)); return m === 1 ? 0 : m === 5 || m === 2 ? 0.6 : m === 2.5 ? 1 : [1.5, 3, 4, 7.5].includes(m) ? 1.4 : 2; };
/** A round amount that only a few of these are over: of 142,000, 128,000, 96,000 and smaller ones that's 100,000. */
export function bigFrom(amounts: number[]): number {
  const l = amounts.filter((n) => n > 0).sort((a, b) => b - a), some = Math.max(3, Math.round(l.length * 0.3)); if (!l.length) return 1000; let best = 0, least = Infinity;
  for (let p = 1; p <= 7; p++) for (const m of [1, 1.2, 1.5, 1.8, 2, 2.2, 2.4, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7.5, 8, 9]) { const n = m * 10 ** p, k = l.filter((v) => v > n).length; if (n < 20 || !k || k > some) continue; const cost = mean(n) + (k === 1 ? 1.5 : Math.abs(k - 3) * 0.05); if (cost < least) { least = cost; best = n; } }
  if (best) return best; const top = 10 ** Math.floor(Math.log10(l[0])); return [5, 2, 1, 0.5].map((m) => m * top).find((n) => n < l[0]) ?? top;
}
/** From how many days on a card stands too long here: a few have to be that old, not all of them. */
const longFrom = (days: number[]) => { const some = Math.max(3, Math.round(days.length * 0.25)), l = [3, 5, 7, 10, 14, 21, 30].map((n) => ({ n, k: days.filter((d) => d >= n).length })); return (l.find((x) => x.k && x.k <= some) ?? [...l].reverse().find((x) => x.k) ?? l[2]).n; };

/** What's worth a line on this business's cards: the amount, then what only this trade writes down about it, then what comes next. */
function fieldsFor(open: Opportunity[], x: Facts): string[] {
  if (!open.length) return ['value', 'source', 'task']; const out = open.some((o) => o.monetaryValue) ? ['value'] : [], norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  // the first steps are what he sees first: a field that's still empty there is no good start
  const early = new Set(open.map((o) => x.stage(o.stageId)?.stage.order ?? 0).sort((a, b) => a - b).filter((n, i, l) => l.indexOf(n) === i).slice(0, 3)), front = open.filter((o) => early.has(x.stage(o.stageId)?.stage.order ?? 0)), part = (f: CardField, l: Opportunity[]) => l.filter((o) => !isEmpty(f, o)).length / (l.length || 1), full = (f: CardField) => Math.min(part(f, open), part(f, front));
  const own = x.fields.filter((f) => !f.hidden && /^(own|row|c|o):/.test(f.id)).map((f) => {
    const l = open.filter((o) => !isEmpty(f, o)), words = l.map((o) => say(f, o)), kinds = new Set(words).size, long = words.reduce((n, w) => n + w.length, 0) / (words.length || 1);
    // it stands in the title or in the step already, or it says the same everywhere, or it's a whole sentence
    const doubled = l.filter((o) => { const w = norm(say(f, o)), t = norm(`${o.name} ${x.stage(o.stageId)?.stage.name ?? ''}`); return w && (t.includes(w) || norm(o.name).startsWith(w)); }).length;
    const good = full(f) >= 0.6 && kinds > 1 && long <= 26 && doubled < l.length * 0.4 && f.kind !== 'money' && !/^(knows|came from|with us|good to know|stands at|bill$|takes\b)/i.test(f.name);
    const most = Math.max(0, ...[...new Set(words)].map((w) => words.filter((y) => y === w).length));
    return { id: f.id, n: good && most <= l.length * 0.7 ? l.length / open.length + (f.id.startsWith('row:') ? 1 : 0) + (f.kind === 'date' ? 0.6 : f.kind === 'choice' ? 0.4 : f.kind === 'number' ? 0.2 : 0) : 0 };
  }).filter((f) => f.n).sort((a, b) => b.n - a.n).slice(0, 2).map((f) => f.id);
  const next = ([['appointment', 0.5], ['task', 0.45], ['next', 0.5]] as const).filter(([id, n]) => full(x.field(id)!) >= n).map(([id]) => id as string);
  out.push(...own, ...next.slice(0, 1)); if (out.length < 4) out.push('source'); if (out.length < 3) out.push('phone'); return out.slice(0, 4);
}

/** The ones that really can't wait: something to do today, somebody who waits for an answer, a day that passed. */
function pressing(open: Opportunity[], x: Facts, steps: ID[]): ID[] {
  const late = open.filter((o) => x.field('late')!.get(o)).length, soon = Date.now() + 864e5, how = (o: Opportunity) => { const t = x.tasks(o)[0], m = x.meet(o); return (t && +new Date(t.dueDate) < soon ? (t.priority === 'high' || t.priority === 'urgent' ? 5 : 2) : 0) + (x.unread(o) ? 3 : 0) + (x.tagsOf(o).some((w) => /hurry|soon|urgent|waits/i.test(w)) ? 3 : 0) + (o.nextFollowUpAt && +new Date(o.nextFollowUpAt) < Date.now() ? 3 : 0) + (m && +new Date(m.at) < soon ? 2 : 0); };
  const l = open.filter((o) => !x.field('late')!.get(o)).map((o) => ({ o, n: how(o) })).sort((a, b) => b.n - a.n || b.o.monetaryValue - a.o.monetaryValue || a.o.id.localeCompare(b.o.id)), out: Opportunity[] = [];
  const front = (o: Opportunity) => steps.indexOf(o.stageId) < 3, first = l.find((y) => front(y.o) && y.n > 0) ?? l.find((y) => front(y.o)); if (first && !open.some((o) => front(o) && x.field('late')!.get(o))) out.push(first.o); /* one of them where he looks first: in the first steps */
  for (const { o, n } of l) { if (out.length >= Math.max(1, 3 - late) || (out.length > 1 && n < 3)) break; if (!out.some((y) => y.stageId === o.stageId || y.contactId === o.contactId)) out.push(o); } return out.map((o) => o.id);
}

/**
 * Every business starts with cards that show it: a few urgent ones, the ones that stand too long, the big ones, and the
 * fields its owner looks at. All of it comes out of its own deals. `was`: the same visitor goes on, what he did himself stays.
 */
export function cardsFor(data: CardData, was?: CardsData, /** It does something else now. */ other = false): CardsData & { opportunities: Opportunity[] } {
  const main = data.pipelines[0], seeds = data.opportunities.filter((o) => o.pipelineId === main?.id && o.status === 'open' && !isMade(o.id)), x0 = factsOf(data), marks = new Set(seeds.some((o) => o.urgent) ? [] : pressing(seeds, x0, [...(main?.stages ?? [])].sort((a, b) => a.order - b.order).map((s) => s.id)));
  const opportunities = marks.size ? data.opportunities.map((o) => (marks.has(o.id) ? { ...o, urgent: true, stepAt: stepSince(o) } : o)) : data.opportunities;
  const limit = bigFrom(seeds.map((o) => o.monetaryValue)), days = longFrom(seeds.map(daysHere)), open: Cond = { field: 'status', op: 'is', value: ['open'] };
  const usual: SmartTag[] = [
    { id: URGENT, name: 'Urgent', color: 'red', on: true, any: true, rules: [{ field: 'urgent', op: 'is', value: ['yes'] }, { field: 'late', op: 'is', value: ['yes'] }] },
    { id: 'label_long', name: 'Standing {days} days', color: 'orange', on: true, rules: [{ field: 'days', op: 'min', value: [String(days)] }, open] },
    { id: 'label_big', name: `Over $${limit.toLocaleString('en-US')}`, color: 'purple', on: true, rules: [{ field: 'value', op: 'more', value: [String(limit)] }, /* another board has other sums */ ...(main && data.pipelines.length > 3 ? [{ field: 'pipeline', op: 'is', value: [main.id] } as Cond] : [])] },
  ];
  const look: CardLook = { id: 'card', fields: fieldsFor(seeds, x0), shape: 'default', signs: SIGNS, face: true }, view: BoardView = { id: 'now', pipeline: main?.id ?? '', list: FIRST, words: '', table: false };
  if (!was || !was.smartTags.length) return { opportunities, smartTags: usual, dealLists: [first()], cardLook: [look], boardView: [view] };
  const fresh = new Map(usual.map((t) => [t.id, t])), now = other ? view : was.boardView[0];
  return { opportunities, smartTags: was.smartTags.map((t) => (t.his ? t : fresh.get(t.id) ?? t)), dealLists: other ? [first(), ...was.dealLists.filter((l) => l.id !== FIRST)] : was.dealLists, cardLook: was.cardLook[0]?.his ? was.cardLook : [look], boardView: [{ ...view, ...now, pipeline: data.pipelines.some((p) => p.id === now?.pipeline) ? now.pipeline : view.pipeline }] };
}
/** How many of these have that label now. */
export const howMany = (t: Pick<SmartTag, 'rules' | 'any'>, l: Opportunity[], x: Facts) => l.filter((o) => tagFits(t, o, x));

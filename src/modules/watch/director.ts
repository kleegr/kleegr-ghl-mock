/**
 * Lets a person watch one automation: somebody does something (texts, signs up, calls, pays), and
 * everything it sets off happens in the store, one after the other, slow enough to follow.
 * Nothing here is painted: the customer really writes, the automation really runs, the clock really moves.
 */
import { clockOffset } from '@/data/clock';
import { create } from 'zustand';
import type { Contact, ID, Run, Step, TriggerKind, Workflow } from '@/types';
import { useStore, type StoreState } from '@/store/useStore';
import { allSteps } from '@/data/rules';
import { awake, be, takeOne, useLive } from '@/people/live';
import { clockBetween, OPEN, overRest, remindAt } from '@/data/hours';
import { spoken, usd } from '@/store/base';
import { follow as lists, priceIt } from '@/modules/special/acts';

export type Scene = 'messages' | 'form' | 'call' | 'pay' | 'estimate';
/** pick: several said yes, and he takes one. */
export type Phase = 'ready' | 'hands' | 'acting' | 'running' | 'waits' | 'pick' | 'time' | 'done';
export interface Play { workflowId?: ID; kind?: TriggerKind; /** Who does it. A name that isn't there yet comes in as a new customer. */ who?: string; phone?: string; words?: string; /** He wrote the first words himself. */ hands?: boolean; /** It's the visitor himself: nobody answers for him. */ me?: boolean; /** Goes on through the days by itself. */ alone?: boolean }
interface WatchState {
  workflowId?: ID; contactId?: ID; fresh: boolean; phase: Phase; scene: Scene; who: string; words: string; typed: string; refId?: ID; /** The bill or the estimate, before it's opened. */ paper?: Work; /** The bill he just paid. */ paidId?: ID;
  /** Demo time it started, and how long the first burst took on a real watch. */
  since: number; took: number; burst: number; slow: boolean; stopped: boolean; alone: boolean;
  /** While days go by: the time that's shown, and what happened to others on the way. */
  shown: number; others: number; next?: number;
  /** He pressed something himself on the way: a price, one of the eight. */
  pressed?: boolean;
}
const EMPTY: WatchState = { phase: 'ready', scene: 'messages', fresh: false, who: '', words: '', typed: '', since: 0, took: 0, burst: 0, slow: false, stopped: false, alone: true, shown: 0, others: 0 };
export const useWatch = create<WatchState>(() => EMPTY);
const set = (p: Partial<WatchState>) => useWatch.setState(p), get = useWatch.getState, S = useStore.getState;

/** What can set one off here, in the order it's offered, with the words on the button. */
export const STARTS: { kind: TriggerKind; label: string; now: string; scene: Scene }[] = [
  { kind: 'form.submitted', label: 'Somebody signs up', now: 'signed up on the website', scene: 'form' },
  { kind: 'message.in', label: 'A text comes in', now: 'wrote', scene: 'messages' },
  { kind: 'call.missed', label: 'A missed call', now: 'called, nobody picked up', scene: 'call' },
  { kind: 'estimate.accepted', label: 'Yes to an estimate', now: 'said yes to the price', scene: 'estimate' },
  { kind: 'invoice.paid', label: 'A bill gets paid', now: 'paid', scene: 'pay' },
];
export const startOf = (w?: Workflow) => STARTS.find((x) => x.kind === w?.triggers?.[0]?.kind);
export const nowWords = (w?: Workflow) => w?.show?.now ?? startOf(w)?.now ?? (w?.triggers?.[0]?.label ?? '').toLowerCase();
const weight = (w: Workflow) => allSteps(w.steps).filter((s) => !['wait', 'wait.reply', 'if', 'stop'].includes(s.kind)).length + (w.show ? 20 : 0) + (w.status === 'published' ? 6 : 0);
/** One automation for each way it can start: this trade's own first, then the one that does the most. */
export const watchable = (s: Pick<StoreState, 'workflows'>): Workflow[] => {
  const own = s.workflows.filter((w) => w.show && w.status === 'published'), rest = STARTS.map((x) => s.workflows.filter((w) => w.triggers?.some((t) => t.kind === x.kind) && !own.includes(w)).sort((a, b) => weight(b) - weight(a))[0]).filter((w): w is Workflow => !!w);
  return [...own, ...rest.filter((w) => !own.some((o) => startOf(o) === startOf(w) && !o.triggers?.[0]?.says))].slice(0, 5);
};

const MADE_UP = ['Yoel Kahan', 'Brenda Foster', 'Shimon Lieber', 'Tzippy Roth', 'Dan Marino', 'Chavi Deutsch', 'Ari Bloom', 'Karen Mills'];
const full = (c: Contact) => `${c.firstName} ${c.lastName}`.trim();
const byName = (name: string) => S().contacts.find((c) => full(c).toLowerCase() === name.trim().toLowerCase());
const low = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
/** Something big enough to say yes to. */
export const bigWork = () => [...S().products].sort((a, b) => b.price - a.price)[0];
export const paidWork = () => { const l = S().products.filter((p) => p.price > 0); return l[Math.min(2, l.length - 1)] ?? S().products[0]; };
/** "Hershy" is the Hershy who's there; somebody new keeps the name as it stands. */
const known = (name: string) => { const c = byName(name) ?? S().contacts.find((x) => x.firstName.toLowerCase() === name.trim().toLowerCase()); return c ? full(c) : name; };
/** "Monday 6:10 AM": the next one, or now when it's just been. */
export function momentOf(words?: string): number | undefined {
  const m = words?.match(/(sun|mon|tue|wed|thu|fri|sat)\w*\s+(\d{1,2}):(\d\d)\s*(am|pm)/i); if (!m) return undefined; const day = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(m[1].toLowerCase()), h = (Number(m[2]) % 12) + (/pm/i.test(m[4]) ? 12 : 0);
  for (let i = 0; i < 9; i++) { const d = new Date(); d.setDate(d.getDate() + i); d.setHours(h, Number(m[3]), 0, 0); if (d.getDay() === day && +d > Date.now() - 10 * 36e5) return +d > Date.now() ? +d : undefined; } return undefined;
}
export interface Work { name: string; total: number }
const board = () => S().pipelines[0];
const openDeal = (id: ID) => S().opportunities.find((o) => o.contactId === id && o.status === 'open' && o.pipelineId === board().id);
/** What he has going on here: his deal says what it is and what it costs, so the bill, the estimate and the card on the board all say the same. */
/** The estimate that waits for his yes. */
const openPrice = (id?: ID) => S().estimates.find((e) => e.contactId === id && e.status === 'sent');
function workOf(c: Contact | undefined, kind: TriggerKind, amount?: number): Work {
  const e = kind === 'estimate.accepted' && !amount ? openPrice(c?.id) : undefined; if (e) return { name: e.name, total: e.total };
  const o = c && openDeal(c.id), p = kind === 'invoice.paid' ? paidWork() : bigWork(), name = o?.name.split(', ').slice(1).join(', '); return { name: name ? name[0].toUpperCase() + name.slice(1) : p.name, total: amount ?? (o?.monetaryValue || p.price) };
}
/** Somebody whose deal is where this happens: waiting for his yes, or done and waiting to pay. */
function whoFor(kind?: TriggerKind): Contact | undefined {
  const s = S(); if (kind === 'estimate.accepted') { const e = s.estimates.filter((x) => x.status === 'sent' && s.contacts.some((c) => c.id === x.contactId && !c.dnd)).sort((a, b) => Number(s.opportunities.some((o) => o.contactId === b.contactId && o.status === 'open' && o.monetaryValue === b.total)) - Number(s.opportunities.some((o) => o.contactId === a.contactId && o.status === 'open' && o.monetaryValue === a.total)) || b.total - a.total)[0]; if (e) return s.contacts.find((c) => c.id === e.contactId); }
  const st = board().stages, live = st.filter((x) => !/won|lost/i.test(x.name)), want = kind === 'invoice.paid' ? live.length - 1 : Math.min(2, live.length - 2), near = (id: ID) => Math.abs(live.findIndex((x) => x.id === id) - want);
  const l = s.opportunities.filter((o) => o.status === 'open' && o.pipelineId === board().id && live.some((x) => x.id === o.stageId) && o.monetaryValue > 0).sort((a, b) => near(a.stageId) - near(b.stageId) || (kind === 'invoice.paid' ? 0 : b.monetaryValue - a.monetaryValue));
  for (const o of l) { const c = s.contacts.find((x) => x.id === o.contactId); if (c && !c.dnd && s.opportunities.filter((x) => x.contactId === c.id && x.status === 'open').length === 1) return c; } return s.contacts.find((c) => !c.dnd);
}
/** For everything that doesn't begin with somebody doing something: whose appointment, whose late bill, whose date on a list. */
function occasion(w?: Workflow): { contactId: ID; ref?: Run['ref']; vars?: Run['vars'] } | undefined {
  const s = S(), t = w?.triggers?.[0], now = Date.now(), ok = (id: ID) => s.contacts.some((c) => c.id === id && !c.dnd); if (!t || startOf(w)) return undefined;
  if (/^appointment/.test(t.kind)) { const l = s.appointments.filter((a) => !a.blocked && ok(a.contactId) && a.status !== 'cancelled').sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)), a = (/before|booked/.test(t.kind) ? l.find((x) => +new Date(x.startTime) > now + 6 * 36e5) : [...l].reverse().find((x) => +new Date(x.endTime) < now)) ?? l[0]; return a && { contactId: a.contactId, ref: { kind: 'appointment', id: a.id }, vars: { when: spoken(a.startTime), service: a.title } }; }
  if (/^invoice/.test(t.kind)) { const v = s.invoices.find((x) => x.status === 'overdue' && ok(x.contactId)) ?? s.invoices.find((x) => x.status === 'sent' && ok(x.contactId)); return v && { contactId: v.contactId, ref: { kind: 'invoice', id: v.id }, vars: { amount: usd(v.total) } }; }
  if (/^deal/.test(t.kind)) { const stage = s.pipelines.flatMap((p) => p.stages).find((x) => t.only && x.name.toLowerCase() === t.only.toLowerCase())?.id, o = s.opportunities.find((x) => x.status === 'open' && x.stageId === stage && ok(x.contactId)) ?? s.opportunities.find((x) => x.status === 'open' && ok(x.contactId)); return o && { contactId: o.contactId, ref: { kind: 'opportunity', id: o.id } }; }
  if (t.kind === 'list.date') for (const l of s.lists) { const f = l.fields.find((x) => x.type === 'date' && (!t.only || x.name.toLowerCase() === t.only.toLowerCase())), who = l.fields.find((x) => x.type === 'customer'), r = f && who && [...l.rows].filter((x) => x.values[f.id] && +new Date(String(x.values[f.id])) > now && ok(String(x.values[who.id]))).sort((a, b) => +new Date(String(a.values[f.id])) - +new Date(String(b.values[f.id])))[0]; if (f && who && r) return { contactId: String(r.values[who.id]), ref: { kind: 'row', id: r.id }, vars: { when: new Date(String(r.values[f.id])).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) } }; }
  if (t.kind === 'document.signed') { const d = s.papers.find((x) => ok(x.contactId)); return d && { contactId: d.contactId, ref: { kind: 'document', id: d.id } }; }
  return undefined;
}
/** Who does it and what he says, when nobody said it. */
export function castFor(w?: Workflow): { who: string; words: string; paper?: Work } {
  const s = S(), kind = w?.triggers?.[0]?.kind, sure = kind === 'form.submitted' || kind === 'message.in' || kind === 'call.missed';
  const paper = kind === 'estimate.accepted' || kind === 'invoice.paid', who = (w?.show?.who && known(w.show.who)) ?? (sure ? MADE_UP.find((n) => !byName(n)) : undefined) ?? full(s.contacts.find((c) => c.id === occasion(w)?.contactId) ?? whoFor(kind) ?? s.contacts[0]);
  return { who, ...(paper ? { paper: workOf(byName(who), kind!, w?.show?.amount) } : { paper: undefined }), words: w?.show?.words ?? (kind === 'message.in' ? s.plan.asks ?? `Hi, how much is ${low(paidWork()?.name ?? 'an appointment')}? And how soon can you?` : kind === 'form.submitted' ? ((o) => o?.find((x) => x === paidWork()?.name) ?? o?.[0])(whatOf(signUpForm(w))?.options) ?? paidWork()?.name ?? '' : '') };
}

let turn = 0, onward: (() => void) | null = null;
/** For each one that was started: how everything stood before it, and how it stood when he went on to something else. */
interface Kept { was: Picture; then?: Picture; play: Play; /** "Monday 6:10 AM": how it stood when the clock had got there, and how far it had gone. */ there?: Picture; from?: number; ahead?: number; /** Before the first of the days that went by afterwards. */ day?: Picture; dayAt?: number }
const kept = new Map<ID, Kept>(); let last: Kept | undefined;
type Rec = { id: ID; contactId?: ID; conversationId?: ID; runId?: ID; messageIds?: ID[]; rows?: Rec[] };
type Picture = Record<string, Rec[]>;
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const step = () => (get().slow ? 1900 : 560);
/** Waits, and longer while somebody said stop. False when another start came in between. */
async function rest(ms: number, id: number): Promise<boolean> { await sleep(ms * (get().slow ? 1.6 : 1)); while (get().stopped && id === turn) await sleep(120); return id === turn; }
async function type(words: string, id: number, key: 'typed' = 'typed') { const n = Math.min(words.length, 46); for (let i = 1; i <= n; i++) { set({ [key]: words.slice(0, Math.round((words.length * i) / n)) }); if (!(await rest(26, id))) return false; } return rest(260, id); }

/** The runs this person's doing set off, the first one first. */
export const runsOf = (s: Pick<StoreState, 'runs'>, w: Pick<WatchState, 'contactId' | 'since'>): Run[] => (w.since ? s.runs.filter((r) => r.contactId === w.contactId && +new Date(r.startedAt) >= w.since).reverse() : []);
export interface Thing { n: number; step?: ID; run?: ID; tile: Tile; did: string; at: string; ref?: Run['ref'] }
export type Tile = 'contacts' | 'board' | 'calendar' | 'talk' | 'tasks' | 'bell' | 'invoices' | 'reviews' | 'papers' | 'tickets' | 'list' | 'crowd' | 'draft' | 'mate';
export const TILE: Partial<Record<Step['kind'], Tile>> = { sms: 'talk', whatsapp: 'talk', email: 'talk', book: 'talk', ai: 'talk', tag: 'contacts', untag: 'contacts', note: 'contacts', assign: 'contacts', 'deal.add': 'board', 'deal.move': 'board', appointment: 'calendar', task: 'tasks', notify: 'bell', review: 'reviews', invoice: 'invoices', estimate: 'invoices', document: 'papers', ticket: 'tickets', list: 'list', crowd: 'crowd', draft: 'draft' };
/** The paper with the price he said, since this started. */
export const paperOf = (s: Pick<StoreState, 'papers'>, w: Pick<WatchState, 'contactId' | 'since'>) => (w.since ? s.papers.find((p) => p.contactId === w.contactId && +new Date(p.createdAt) >= w.since) : undefined);
/** Everything that happened by itself, in order. */
export function things(s: Pick<StoreState, 'runs' | 'workflows' | 'crowds' | 'contacts' | 'messages' | 'conversations' | 'papers' | 'opportunities'>, w: Pick<WatchState, 'contactId' | 'since' | 'fresh' | 'who' | 'paidId'>): Thing[] {
  const out: Omit<Thing, 'n'>[] = []; if (!w.since) return [];
  if (w.fresh) out.push({ tile: 'contacts', did: `${w.who} is in your contacts`, at: new Date(w.since).toISOString(), ref: { kind: 'contact', id: w.contactId! } });
  if (w.paidId) out.push({ tile: 'invoices', did: 'The bill is marked paid', at: new Date(w.since).toISOString(), ref: { kind: 'invoice', id: w.paidId } });
  for (const r of runsOf(s, w)) { const steps = new Map(allSteps(s.workflows.find((x) => x.id === r.workflowId)?.steps).map((x) => [x.id, x])); for (const l of r.log) { const tile = l.ref && TILE[steps.get(l.id ?? '')?.kind ?? 'stop']; if (tile) out.push({ tile, did: l.did, at: l.at, ref: l.ref, step: l.id, run: r.id }); } }
  for (const k of s.crowds) if (k.taken && k.contactId === w.contactId && +new Date(k.at) >= w.since) { const who = s.contacts.find((x) => x.id === k.taken)?.firstName, at = k.takenAt ?? k.at, told = s.messages.filter((m) => m.direction === 'outbound' && !m.draft && +new Date(m.createdAt) >= +new Date(at) - 5 && m.body === k.others?.replace(/\{first\}/g, s.contacts.find((x) => x.id === s.conversations.find((v) => v.id === m.conversationId)?.contactId)?.firstName ?? '')).length; if (k.rowRef) out.push({ tile: 'list', did: `${who} is in`, at, ref: { kind: 'row', id: k.rowRef.rowId } }); out.push({ tile: 'crowd', did: `${who} has the address`, at, ref: { kind: 'crowd', id: k.id } }); if (told) out.push({ tile: 'crowd', did: `${told} others heard that it's filled`, at, ref: { kind: 'crowd', id: k.id } }); const by = s.workflows.find((x) => x.id === s.runs.find((r) => r.id === k.runId)?.workflowId)?.name, to = s.messages.find((m) => m.direction === 'outbound' && m.auto === by && +new Date(m.createdAt) >= +new Date(at) - 5 && !k.asked.includes(s.conversations.find((v) => v.id === m.conversationId)?.contactId ?? '') && m.channel === 'email'); if (to) out.push({ tile: 'draft', did: 'The client reads who comes instead', at, ref: { kind: 'message', id: to.id } }); }
  const p = paperOf(s, w), own = !!p && out.some((x) => x.ref?.kind === 'document' && x.ref.id === p.id); if (p) { if (!own) out.push({ tile: 'papers', did: `The paper went out, ${usd(p.value ?? 0)}`, at: p.sentAt ?? p.createdAt, ref: { kind: 'document', id: p.id } }); if (p.signedAt) { const at = p.signedAt, late = (t: string) => +new Date(t) >= +new Date(at) - 5; out.push({ tile: 'papers', did: 'Signed', at, ref: { kind: 'document', id: p.id } }); const job = s.opportunities.find((o) => o.contactId === w.contactId && late(o.updatedAt)), mate = s.messages.find((m) => m.direction === 'outbound' && !!m.auto && late(m.createdAt) && s.conversations.find((v) => v.id === m.conversationId)?.contactId !== w.contactId); if (job && !own) out.push({ tile: 'board', did: `The job is ${usd(job.monetaryValue)} now`, at, ref: { kind: 'opportunity', id: job.id } }); if (mate && !own) out.push({ tile: 'mate', did: `${s.contacts.find((c) => c.id === s.conversations.find((v) => v.id === mate.conversationId)?.contactId)?.firstName ?? 'The one who does it'} got a text about it`, at, ref: { kind: 'message', id: mate.id } }); } }
  return out.sort((a, b) => +new Date(a.at) - +new Date(b.at)).map((x, i) => ({ ...x, n: i + 1 }));
}
/** The six screens that stand beside it: what this automation touches, in its own order. */
export function tilesFor(w: Workflow | undefined, seen: Thing[], fresh: boolean, all: Workflow[]): Tile[] {
  if (w?.show?.tiles) return (w.show.tiles as Tile[]).filter((t) => t !== 'talk'); // the talk stands at the left, big
  const kinds = allSteps(w?.steps).map((s) => TILE[s.kind]).filter((t): t is Tile => !!t), l: Tile[] = [...(fresh ? ['contacts' as const] : []), ...(w?.triggers?.[0]?.kind === 'invoice.paid' ? ['invoices' as const] : []), ...kinds, ...seen.map((x) => x.tile)];
  if (l.includes('calendar') && all.some((x) => x.status === 'published' && x.triggers?.some((t) => t.kind === 'appointment.done') && x.steps?.some((s) => s.kind === 'review'))) l.push('reviews');
  const once = [...new Set(l)].filter((t) => t !== 'talk'); for (const drop of seen.some((x) => x.tile === 'reviews') ? (['contacts', 'tasks'] as const) : (['reviews', 'contacts'] as const)) if (once.length > 6) once.splice(once.indexOf(drop), once.includes(drop) ? 1 : 0); return once.slice(0, 6);
}

/** The next moment something falls due for this customer. */
function nextFor(id: ID): number | undefined {
  const s = S(), now = Date.now(), on = s.workflows.filter((w) => w.status === 'published'), mins = on.flatMap((w) => (w.triggers ?? []).filter((t) => t.kind === 'appointment.before').map((t) => (st: number) => remindAt(st, t.minutes ?? 1440, w.hours ?? s.account.hours ?? OPEN))), l = s.runs.filter((r) => r.contactId === id && !r.endedAt && +new Date(r.startedAt) >= get().since).map((r) => r.at);
  for (const a of s.appointments) if (a.contactId === id && a.status === 'confirmed') { const st = +new Date(a.startTime); if (!a.createdAt || +new Date(a.createdAt) >= get().since) l.push(...mins.map((m) => m(st)), +new Date(a.endTime)); }
  const ahead = l.filter((t) => t > now + 1000 && t < now + 21 * 864e5); return ahead.length ? Math.min(...ahead) : undefined;
}
/** Days go by on the clock, and whatever falls due on the way really happens, for everybody. */
async function passTime(till: number, id: number) {
  const from = Date.now(), to = overRest(till), clock = clockBetween(from, to), was = S().runs.reduce((n, r) => n + (r.contactId === get().contactId ? 0 : r.log.length), 0), len = Math.min(3200, 1300 + Math.log2(1 + (to - from) / 36e5) * 330) * (get().slow ? 1.5 : 1), t0 = performance.now();
  set({ phase: 'time', shown: from, others: 0 });
  for (;;) { const k = Math.min(1, (performance.now() - t0) / len), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; set({ shown: clock(e) }); if (k >= 1) break; await sleep(33); if (id !== turn) return; }
  useLive.setState({ hush: true }); S().moveClock(to + 400); setTimeout(() => useLive.setState({ hush: false }), 1200); set({ phase: 'running', shown: 0, others: S().runs.reduce((n, r) => n + (r.contactId === get().contactId ? 0 : r.log.length), 0) - was });
}

export const signUpForm = (w?: Workflow, s: Pick<StoreState, 'forms'> = S()) => s.forms.find((x) => x.name === w?.triggers?.[0]?.only) ?? s.forms.find((x) => /sign/i.test(x.name)) ?? s.forms[0];
export const whatOf = (f?: { fields: { id: ID; name: string; type: string; options?: string[] }[] }) => f?.fields.find((x) => x.type === 'choice') ?? f?.fields.find((x) => /need|want|what|looking/i.test(x.name));

/** What the customer does, for real: it goes through the same store as everything else. */
async function act(w: Workflow, play: Play, id: number): Promise<boolean> {
  const kind = w.triggers?.[0]?.kind, first = startOf(w), name = play.who!.trim(), known = byName(name), [f, ...l] = name.split(/\s+/); set({ scene: first?.scene ?? 'messages', phase: 'acting', typed: '' });
  /** Whoever isn't there yet comes in now. Without this, "new customer" rules would start before he did anything. */
  const person = (source: string) => { if (known) return known; const c = S().addContact({ firstName: l.length ? f : '', lastName: l.length ? l.join(' ') : f, email: '', phone: play.phone ?? `(845) 555-01${String(60 + (S().contacts.length % 39)).padStart(2, '0')}`, source, tags: [] }); return c; };
  const begin = (c: Contact) => { useLive.setState({ star: c.id }); if (play.me || w.show?.answers) be(c.id, 'texts'); else useLive.getState().show(c.id, 'texts'); S().setPace({ ms: step(), who: c.id, stop: false }); set({ contactId: c.id, fresh: !known, since: Date.now() - 5, phase: 'running' }); };
  const runs = () => runsOf(S(), get()).some((r) => r.workflowId === w.id);
  if (kind === 'form.submitted') {
    const form = signUpForm(w); if (!play.hands && !(await type(play.words ?? '', id))) return false; if (!form) return false;
    const by = (re: RegExp) => form.fields.find((x) => re.test(x.name))?.id, values: Record<string, string> = {}, what = whatOf(form)?.id; if (by(/name/i)) values[by(/name/i)!] = name; if (what) values[what] = play.words ?? '';
    const c = person('Website'), phone = by(/phone|number/i); if (phone) values[phone] = c.phone; begin(c); S().submitForm(form.id, values);
    if (!(await rest(900, id))) return false; set({ scene: 'messages' });
  } else if (kind === 'message.in') {
    if (!play.hands && !(await type(play.words ?? '', id))) return false; const c = person('Text'); begin(c); set({ typed: '' }); S().hear(c.id, play.words ?? 'Hi', { channel: w.show?.channel ?? 'sms' });
  } else if (kind === 'call.missed') {
    if (!(await rest(2300, id))) return false; const c = person('Phone'); begin(c); S().missCall(c.id, play.words); if (!(await rest(700, id))) return false; set({ scene: 'messages' });
  } else if (kind === 'estimate.accepted') {
    const c = person('Phone'), job = workOf(c, kind, w.show?.amount), e = S().estimates.find((x) => x.contactId === c.id && x.status === 'sent' && x.total === job.total) ?? S().addEstimate({ contactId: c.id, name: job.name, items: [{ name: job.name, unitPrice: job.total }] }), b = board(), has = openDeal(c.id) ?? S().opportunities.find((o) => o.contactId === c.id && o.status === 'open');
    if (!has) S().addOpportunity({ name: `${full(c)}, ${low(e.name)}`, contactId: c.id, pipelineId: b.id, stageId: b.stages[Math.min(2, b.stages.length - 3)].id, monetaryValue: e.total }); else if (has.monetaryValue !== e.total) S().updateOpportunity(has.id, { monetaryValue: e.total });
    if (e.status === 'draft') S().updateEstimate(e.id, { status: 'sent', sentAt: new Date().toISOString() }); set({ contactId: c.id, refId: e.id }); if (!(await rest(play.hands ? 0 : 2200, id))) return false; begin(c); set({ fresh: false }); S().answerEstimate(e.id, true); if (!(await rest(900, id))) return false; set({ scene: 'messages' });
  } else if (kind === 'invoice.paid') {
    const c = person('Phone'), job = workOf(c, kind, w.show?.amount), v = S().invoices.find((x) => x.contactId === c.id && (x.status === 'sent' || x.status === 'overdue') && x.total === job.total) ?? S().addInvoice({ contactId: c.id, name: job.name, items: [{ name: job.name, unitPrice: job.total }], status: 'sent' });
    set({ contactId: c.id, refId: v.id }); if (!(await rest(2200, id))) return false; begin(c); set({ fresh: false, paidId: v.id }); S().payInvoice(v.id, 'card'); if (!(await rest(900, id))) return false; set({ scene: 'messages' });
  } else { const c = person('Phone'); if (!(await rest(700, id))) return false; begin(c); set({ fresh: false }); const o = occasion(w); S().tryWorkflow(w.id, c.id, { real: true, ref: o?.contactId === c.id ? o.ref : undefined, vars: { ...(o?.contactId === c.id ? o.vars : {}), said: play.words ?? '' } }); }
  if (!runs()) S().tryWorkflow(w.id, get().contactId!, { real: true, vars: { said: play.words ?? '' } }); // it's off, or its words didn't fit: he wants to see it anyway
  return id === turn;
}

/** Lets him finish what he's writing, or answer what just came. True when something came from him meanwhile. */
async function speaks(c: ID, id: number): Promise<boolean> {
  const of = () => { const s = S(), v = new Set(s.conversations.filter((x) => x.contactId === c).map((x) => x.id)); return s.messages.filter((m) => v.has(m.conversationId) && !m.event && !m.draft && m.channel !== 'call' && +new Date(m.createdAt) >= get().since); }, from = of().filter((m) => m.direction === 'inbound').length, last = of().reduce<ReturnType<typeof of>[number] | undefined>((a, m) => (!a || +new Date(m.createdAt) >= +new Date(a.createdAt) ? m : a), undefined);
  if (!last || last.direction === 'inbound' || answered.has(last.id)) return false; answered.add(last.id);
  for (let i = 0; i < 110; i++) { if (!(await rest(100, id))) return false; if (of().filter((m) => m.direction === 'inbound').length > from) return true; const l = useLive.getState(); if (i > 55 && l.typing[c] === undefined && !l.sheet[c]) return false; } return false;
}
const answered = new Set<ID>();

async function follow(w: Workflow, id: number) {
  const answers = [...(w.show?.answers ?? (startOf(w)?.kind === 'call.missed' && !awake() ? [`Hi, I need ${low(paidWork()?.name ?? 'an appointment')}. When can you come?`] : []))], began = performance.now(); let asked = false;
  for (let calm = 0; ;) {
    if (!(await rest(90, id))) return; const s = S(), c = get().contactId!, mine = runsOf(s, get()), busy = mine.some((r) => !r.endedAt && r.at <= Date.now() + 1500 && !r.waitsForReply); if (busy) { calm = 0; continue; } if (++calm < 7) continue;
    if (!get().took) set({ took: Math.round(performance.now() - began - 7 * 90), burst: things(s, get()).length });
    if (answers.length && mine.some((r) => !r.endedAt && r.waitsForReply)) { const a = answers.shift()!; if (!(await rest(1200, id)) || !(await type(a, id))) return; set({ typed: '' }); S().hear(c, a); calm = 0; continue; }
    if (!asked && s.reviewRequests.some((q) => q.contactId === c && q.status !== 'reviewed' && +new Date(q.at) >= get().since)) { asked = true; if (awake()) { if (useLive.getState().mine !== c) for (let i = 0; i < 160 && S().reviews[0]?.contactId !== c; i++) if (!(await rest(100, id))) return; } else S().addReview({ contactId: c, rating: w.show?.stars ?? 5, text: w.show?.review ?? s.plan.reviews.find((r) => r.stars === 5)?.words ?? 'Very good, thank you!' }); calm = 0; continue; }
    const his = useLive.getState().mine === c, waits = mine.some((r) => !r.endedAt && r.waitsForReply); if (awake() && !his && (await speaks(c, id))) { calm = 0; continue; } if (id !== turn) return;
    if (S() !== s) { calm = Math.min(calm, 6); if (S().crowds !== s.crowds || S().papers !== s.papers) continue; } // something came in while he was writing: look again
    if (s.crowds.some((k) => k.contactId === c && !k.taken && +new Date(k.at) >= get().since && k.asked.length > 1)) { if (get().phase !== 'pick') set({ phase: 'pick' }); await sleep(200); if (id !== turn) return; calm = 6; continue; }
    if (w.show?.price && !paperOf(s, get())) { if (get().phase !== 'pick') set({ phase: 'pick' }); await sleep(200); if (id !== turn) return; calm = 6; continue; }
    if (!awake() && s.papers.some((p) => p.id === paperOf(s, get())?.id && p.status === 'waiting')) { S().signPaper(paperOf(s, get())!.id); calm = 0; continue; }
    if (get().phase === 'pick') set({ phase: 'running' });
    const next = nextFor(c); set({ phase: next ? 'waits' : 'done', next }); if (!next) { S().setPace({ ms: 0, who: undefined }); return; }
    const pressed = new Promise<void>((r) => { onward = r; }); await (get().alone && !(his && waits) ? Promise.race([pressed, rest(his ? 9000 : 4200, id).then(() => undefined)]) : pressed); onward = null; if (id !== turn) return; if (last && !last.day) { last.day = picture(S()); last.dayAt = Date.now(); } await passTime(next, id); calm = 0;
  }
}

const picture = (s: StoreState) => Object.fromEntries(Object.entries(s).filter(([k, v]) => Array.isArray(v) && k !== 'toasts' && k !== 'completedTutorials')) as unknown as Picture;
/** One list without what the automation did to it. Whatever he changed himself since then stays. */
function without(was: Rec[], then: Rec[], now: Rec[]): Rec[] {
  if (now === then) return was; if (was === then || [...was, ...now].some((x) => !x?.id)) return now; const a = new Map(was.map((x) => [x.id, x])), b = new Map(then.map((x) => [x.id, x]));
  const out = now.filter((x) => a.has(x.id) || !b.has(x.id)).map((x) => { const old = a.get(x.id), mid = b.get(x.id); return !old || old === mid ? x : x === mid ? old : old.rows && mid?.rows && x.rows ? { ...x, rows: without(old.rows, mid.rows, x.rows) } : x; });
  was.forEach((x, i) => { if (!b.has(x.id) && !out.some((y) => y.id === x.id)) out.splice(Math.min(i, out.length), 0, x); }); return out;
}
/** What it did goes away. A new plan object tells whoever follows the lists that nobody changed them by hand. */
function back(k: Kept) {
  const now = picture(S()), then = k.then ?? now, made = new Set(Object.entries(then).flatMap(([key, l]) => { const old = new Set((k.was[key] ?? []).map((x) => x?.id)); return l.filter((x) => x?.id && !old.has(x.id)).map((x) => x.id); }));
  const next = Object.fromEntries(Object.entries(now).map(([key, l]) => { const out = without(k.was[key] ?? l, then[key] ?? l, l); return [key, k.then ? out.filter((x) => ![x?.contactId, x?.conversationId, x?.runId].some((id) => id && made.has(id))).map((x) => (x?.messageIds?.some((id) => made.has(id)) ? { ...x, messageIds: x.messageIds.filter((id) => !made.has(id)) } : x)) : out]; }));
  S().setPace({ ms: 0, who: undefined }); useStore.setState({ ...(next as unknown as Partial<StoreState>), plan: { ...S().plan } }); S().moveClock();
}
/** He goes on to something else: from here on it's his own doing, and stays. */
const closeBook = () => { if (last && !last.then) last.then = picture(S()); };
/** One list with what the play did, but without what the clock did on the way there. `late` brings the times back to now. */
function onlyThe(was: Rec[], there: Rec[], end: Rec[], late: (x: Rec) => Rec): Rec[] {
  if (end === there) return was; if ([...was, ...there, ...end].some((x) => !x?.id)) return end; const a = new Map(was.map((x) => [x.id, x])), b = new Map(there.map((x) => [x.id, x])), e = new Map(end.map((x) => [x.id, x]));
  const kept = was.filter((x) => e.has(x.id) || !b.has(x.id)).map((x) => { const mid = b.get(x.id), now = e.get(x.id); return !now || now === mid ? x : x.rows && mid?.rows && now.rows ? { ...x, rows: onlyThe(x.rows, mid.rows, now.rows, late) } : late(now); }), made = end.filter((x) => !b.has(x.id) && !a.has(x.id));
  // new ones stand where they stood: on top, or at the end
  const first = end.findIndex((x) => a.has(x.id)), top = made.filter((x) => first < 0 || end.indexOf(x) < first); return [...top.map(late), ...kept, ...made.filter((x) => !top.includes(x)).map(late)];
}
/** He leaves the view: it's today again. What happened at once stays, the days that went by afterwards haven't happened yet. */
function backToToday() {
  const k = last; if (!k || k.then) return; if (!S().clock) { closeBook(); return; }
  const end = k.day ?? picture(S()), there = k.there ?? k.was, from = (k.from ?? 0) - 1000, to = (k.dayAt ?? Date.now()) + 1000, by = k.ahead ?? 0, then = (t: number) => t >= from && t <= to;
  const late = <T,>(x: T, key = ''): T => { if (!by) return x; if (typeof x === 'string') return /^\d{4}-\d\d-\d\dT/.test(x) && then(+new Date(x)) ? (new Date(+new Date(x) - by).toISOString() as T) : x; if (typeof x === 'number') return (then(x) || (key === 'at' && x > to) ? x - by : x) as T; if (Array.isArray(x)) return x.map((y) => late(y)) as T; return x && typeof x === 'object' ? (Object.fromEntries(Object.entries(x).map(([n, v]) => [n, late(v, n)])) as T) : x; };
  const next = Object.fromEntries(Object.entries(end).map(([key, l]) => [key, onlyThe(k.was[key] ?? l, there[key] ?? l, l, late)])) as Picture, talks = new Set(next.conversations?.map((x) => x.id)), said = new Set(next.messages?.map((x) => x.id));
  next.messages = next.messages?.filter((x) => talks.has(x.conversationId!)); next.conversations = next.conversations?.map((x) => (x.messageIds?.some((id) => !said.has(id)) ? { ...x, messageIds: x.messageIds.filter((id) => said.has(id)) } : x));
  S().setPace({ ms: 0, who: undefined }); useStore.setState({ ...(next as unknown as Partial<StoreState>), plan: { ...S().plan } }); S().moveClock(); k.then = picture(S()); set({ since: get().since ? get().since - by : 0, next: undefined, shown: 0 });
}
/** One piece alone on the empty canvas: there it stops after the first burst, no days go by unasked. */
const built = () => typeof document !== 'undefined' && !!document.documentElement?.classList?.contains('kl-build');
export const watch = {
  /** Puts it on the stage without starting it. */
  pick(workflowId?: ID) { closeBook(); lists(); useLive.setState({ crowd: null, star: undefined }); turn++; onward = null; S().setPace({ ms: 0, who: undefined, stop: false }); const w = S().workflows.find((x) => x.id === workflowId) ?? watchable(S())[0], cast = castFor(w); set({ workflowId: w?.id, contactId: byName(cast.who)?.id, fresh: false, phase: 'ready', scene: startOf(w)?.scene ?? 'messages', ...cast, typed: '', since: 0, took: 0, burst: 0, stopped: false, shown: 0, others: 0, next: undefined, refId: undefined, paidId: undefined, pressed: false }); return w; },
  /** Somebody does it. Comes back when the first burst is over: everything that happened at once stands in the store. */
  async start(play: Play = {}): Promise<Thing[]> {
    const s = S(), w = s.workflows.find((x) => x.id === play.workflowId) ?? (play.kind ? watchable(s).find((x) => x.triggers?.[0]?.kind === play.kind) : undefined) ?? s.workflows.find((x) => x.id === get().workflowId) ?? watchable(s)[0]; if (!w) return [];
    const there = kept.get(w.id); if (there && w.show && (!play.who || play.who === there.play.who)) { turn++; back(there); } // his one Monday: it starts again from where it stood
    watch.pick(w.id); const id = turn, cast = castFor(w), p: Play = { ...play, workflowId: w.id, who: play.who?.trim() || cast.who, words: play.words ?? cast.words }; last = { was: picture(S()), play: { ...p, hands: false } }; kept.set(w.id, last);
    set({ who: p.who!, words: p.words!, alone: play.alone ?? !built(), contactId: byName(p.who!)?.id }); const at = momentOf(w.show?.at); if (at) { await passTime(at, id); if (id !== turn) return []; if (last) { last.there = picture(S()); last.from = Date.now(); last.ahead = clockOffset(); } } if (!(await act(w, p, id))) return []; void follow(w, id); while (id === turn && !get().took) await sleep(80); return things(S(), get());
  },
  /** The same once more, from the same moment: what it made goes away first. */
  again() { const k = kept.get(get().workflowId ?? ''); if (!k) return watch.start(); turn++; back(k); kept.delete(get().workflowId!); last = undefined; return watch.start(k.play); },
  /** On to the next thing that's due, tomorrow or in a week. */
  onward() { set({ stopped: false }); S().setPace({ stop: false }); onward?.(); },
  slow(on: boolean) { set({ slow: on }); if (S().pace.ms) S().setPace({ ms: step() }); },
  stop(on: boolean) { set({ stopped: on }); S().setPace({ stop: on }); },
  /** What it costs: the paper with that sum goes to him. */
  price(sum: number) { const row = runsOf(S(), get()).flatMap((r) => r.log).find((l) => l.ref?.kind === 'row')?.ref?.id; if (row) { set({ phase: 'running', pressed: true }); return priceIt(row, sum); } return undefined; },
  /** This one gets it: the automation goes on with him, the others hear it. */
  take(crowdId: ID, contactId: ID) { set({ phase: 'running', pressed: true }); if (useLive.getState().crowd?.ids.includes(contactId)) takeOne(contactId); if (!S().crowds.find((k) => k.id === crowdId)?.taken) S().takeFromCrowd(crowdId, contactId); },
  leave() { backToToday(); useLive.setState({ crowd: null, star: undefined }); turn++; onward = null; S().setPace({ ms: 0, who: undefined, stop: false }); set({ phase: get().since ? 'done' : 'ready', stopped: false }); },
};
/** Another visitor, or another business: nothing of the one before stays, and nothing can bring it back. */
useStore.subscribe((s, was) => { if (s.visitor === was.visitor) return; turn++; onward = null; last = undefined; kept.clear(); answered.clear(); useWatch.setState(EMPTY, true); useLive.setState({ crowd: null, star: undefined, asked: undefined, hush: false }); });

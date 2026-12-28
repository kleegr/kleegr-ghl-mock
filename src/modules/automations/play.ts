/**
 * Everything that plays by itself: boxes that come one after the other, a test with one customer, a week going by.
 * It lives outside of the page, so a press by hand and the talking assistant drive the same thing, and it goes on when another page is opened.
 * What really happens (messages, tasks, runs) stands in the store. Here is only what's being shown.
 */
import { flushSync } from 'react-dom';
import { create } from 'zustand';
import { framed } from '@/frame/parts';
import { awake, lent } from '@/people/live';
import type { Where } from '@/store/automations';
import { useStore } from '@/store/useStore';
import type { Cond, ID, Step } from '@/types';
import { allSteps, STEP_LABEL } from '@/data/rules';
import { Meant } from '@/assistant/one';
import { justCame, known } from './comes';
import type { Remark } from './understand';
import { wentOut } from './words';

export interface Trial {
  workflowId: ID; contactId: ID; runId: ID;
  /** What came out at each box. */
  done: Record<ID, string>;
  /** The box that's at work or waits. */
  now: ID | null;
  state: 'going' | 'waits' | 'over';
  /** Messages with this customer that were there before. */
  had: Set<ID>;
}
interface Play {
  /** The automation that's open in the builder. */
  open: ID | null;
  /** The box to look at: the ground moves there. */
  eye: { id: ID; n: number; /** Always into the middle, so big. */ mid?: number } | null;
  /** Show all of it at once, from the top. */
  whole: { id: ID; n: number; /** As small as this it may get. */ least?: number } | null;
  /** A light runs down all the lines, from what starts it to the end: it works. */
  flow: { id: ID; n: number } | null;
  /** Boxes are being put in one after the other. */
  building: boolean;
  /** What wasn't understood in a sentence, for this automation. */
  remarks: { id: ID; list: Remark[]; said: string } | null;
  trial: Trial | null;
  /** The one that stands big on the empty canvas (near/Rule.tsx). A new one that's being made isn't there yet: null. */
  near: ID | null;
  /** The days a wait lasts, going by in front of him: the third of four. */
  days: { box: ID; n: number; of: number; one: string } | null;
}
export const usePlay = create<Play>(() => ({ open: null, eye: null, whole: null, flow: null, building: false, remarks: null, trial: null, near: null, days: null }));
const store = () => useStore.getState(), set = usePlay.setState;
/** Ordered to stand there at once (the mind, src/mind/tools/do.ts): then nothing is waited for. */
export const rest = (ms: number) => (Meant.quick ? Promise.resolve() : new Promise<void>((r) => setTimeout(r, ms)));
let looks = 0;
export const lookAt = (id: ID, mid?: number) => set({ eye: { id, n: ++looks, mid } });
/** It stands: one sees all of it, or its top when it's too long to read. */
export const seeAll = (id: ID, least?: number) => set({ whole: { id, n: ++looks, least }, eye: null });
/** So long the light runs over one point of a line, in ms: whoever lets the boxes light up with it counts with this. */
export const FLOW = 1.5;
export const flowDown = (id: ID) => set({ flow: { id, n: ++looks } });
/** The small messages in the corner would cover what's being shown. */
export const hush = () => { if (store().toasts.length) useStore.setState({ toasts: [] }); };

/** Puts the steps in one after the other, so he can follow with his eyes. */
export async function buildSlowly(workflowId: ID, steps: Step[], pace = 480, signal?: AbortSignal) {
  set({ building: true }); known(); /* in front of somebody at the show it's quiet and close, one after the other; the longer it is, the quicker */ const close = framed(), n = allSteps(steps).length, ms = close ? Math.max(pace, Math.min(820, 6400 / Math.max(1, n))) : pace;
  const put = async (list: Step[], inside?: Where) => {
    let after: ID | undefined;
    for (const s of list) {
      if (signal?.aborted || !store().workflows.some((w) => w.id === workflowId)) return;
      let x!: Step; flushSync(() => { x = store().addStep(workflowId, { ...s, id: s.id, yes: s.kind === 'if' ? [] : undefined, no: s.kind === 'if' ? [] : undefined }, after ? { after } : inside ?? {}); }); after = x.id; justCame(x.id); lookAt(x.id, close ? 1.3 : undefined); await rest(ms);
      if (s.kind === 'if') { await put(s.yes ?? [], { inside: x.id, branch: 'yes', first: true }); await put(s.no ?? [], { inside: x.id, branch: 'no', first: true }); }
    }
  };
  try { await put(steps); } finally { set({ building: false }); }
}

/** A new one opens: what starts it comes first. */
export function startCame(workflowId: ID): void { const t = store().workflows.find((w) => w.id === workflowId)?.triggers?.[0]; if (!t) return; if (framed()) lookAt(t.id, 1.3); justCame(t.id); }
/** The last box is in: all of it when one can still read it on the tall glass, else from the top; and when it's on, a light runs through it once. */
export async function stands(workflowId: ID, on: boolean, signal?: AbortSignal): Promise<void> { const close = framed(); seeAll(workflowId, close ? 0.95 : undefined); if (close && !signal?.aborted) await rest(700); if (on) store().switchWorkflow(workflowId, true); if (close && on && !signal?.aborted) flowDown(workflowId); }

/* ── a test with one customer ─────────────────────────────────────────── */
let turn = 0;
const runOf = (t: Trial | null) => (t ? store().runs.find((r) => r.id === t.runId) : undefined);
/** So many days, hours or minutes, counted one by one. */
export const units = (m: number): { of: number; one: string } => (m >= 1440 ? { of: Math.round(m / 1440), one: 'Day' } : m >= 60 ? { of: Math.round(m / 60), one: 'Hour' } : { of: m, one: 'Minute' });
/** On the canvas one sees the wait: day one, day two, day three. In the builder the panel says it. */
/** `part`: not all of it, somebody answers on the way. */
async function goBy(mine: number, part = false) {
  const t = usePlay.getState().trial, box = t?.now, m = t && usePlay.getState().near === t.workflowId ? allSteps(store().workflows.find((w) => w.id === t.workflowId)?.steps).find((x) => x.id === box && x.kind.startsWith('wait'))?.minutes : undefined; if (!m || !box) return;
  const { of, one } = units(m), ms = Math.max(90, Math.min(640, 2600 / (part ? of / 3 : of))); const until = part ? Math.max(1, Math.round(of / 3)) : of; for (let n = 1; n <= until && mine === turn; n++) { set({ days: { box, n, of, one } }); await rest(ms); } if (mine === turn) { await rest(260); set({ days: null }); }
}
const patch = (p: Partial<Trial>) => { const t = usePlay.getState().trial; if (t) set({ trial: { ...t, ...p } }); };

/** Does step after step, at a pace somebody can follow, until it has to wait or is over. */
async function goOn(mine: number, pace: number) {
  for (let i = 0; i < 80; i++) {
    const t = usePlay.getState().trial, r = runOf(t); if (mine !== turn || !t) return;
    if (!r || r.endedAt) { patch({ state: 'over', now: null }); hush(); return; }
    const step = r.left[0]; if (step) { patch({ state: 'going', now: step.id }); lookAt(step.id); await rest(pace); if (mine !== turn) return; }
    const before = r.log.length; store().stepRun(r.id); hush();
    const after = runOf(t), news = after?.log.slice(before) ?? [];
    if (step) patch({ done: { ...usePlay.getState().trial!.done, [step.id]: step.kind === 'stop' ? 'Stopped' : news[news.length - 1]?.did ?? '' } });
    if (after && !after.endedAt && after.at > Date.now()) { patch({ state: 'waits' }); return; }
  }
}
/** `byHand`: he pressed it himself, so he also answers for the customer. When the voice tries one, the customer answers by himself. */
export async function startTrial(workflowId: ID, contactId: ID, pace = 700, said?: string, byHand?: boolean, /** As if it were this moment: next Tuesday at ten. */ at?: number, /** Taken as so: he's tagged VIP. */ so: Cond[] = []): Promise<ID | undefined> {
  endTrial(); if (at) store().goAhead(at, true); if (byHand) lent.id = contactId; const mine = ++turn, s = store(), had = new Set(s.messages.map((m) => m.id)), run = s.tryWorkflow(workflowId, contactId, { slow: true, ...(said ? { vars: { said } } : {}) }); if (!run) return undefined; if (so.length) store().pretend(run.id, so);
  set({ trial: { workflowId, contactId, runId: run.id, done: {}, now: null, state: 'going', had } }); await rest(pace / 2); if (mine === turn) await goOn(mine, pace); return run.id;
}
/** He was asked something and somebody lives in his phone: a few seconds for him, before the hours jump. True when he answered. */
export async function hears(pace = 700, most = 9000): Promise<boolean> {
  const t = usePlay.getState().trial, r = runOf(t); if (!t || !r || (!r.waitsForReply && !store().workflows.find((w) => w.id === r.workflowId)?.stopOnReply) || t.state !== 'waits' || !awake() || !r.log.some((l) => wentOut(l.step)) /* nobody asked him anything yet */) return false; const box = t.now, mine = turn, end = performance.now() + most, asked = r.waitsForReply;
  while (mine === turn && performance.now() < end) { const now = runOf(t); if (!now) return false; if (now.endedAt || (asked && !now.waitsForReply)) { if (box) patch({ done: { ...usePlay.getState().trial!.done, [box]: 'Answered' } }); await goOn(++turn, pace); return true; } await rest(120); } return false;
}
/** Lets the time go by until it goes on. */
export async function jump(pace = 700) { const t = usePlay.getState().trial, r = runOf(t); if (!t || !r || t.state !== 'waits') return; const mine = turn; if (r.log[r.log.length - 1]?.step !== 'Quiet time') await goBy(mine); if (mine !== turn) return; if (r.at > Date.now()) store().goAhead(r.at, true); await goOn(++turn, pace); }
/** The customer answers. */
export async function answer(words: string, pace = 700) {
  const t = usePlay.getState().trial, r = runOf(t); if (!t || !r || !words.trim()) return; const waits = r.waitsForReply && r.left[0]?.id;
  store().hear(t.contactId, words); hush(); if (waits) patch({ done: { ...t.done, [waits]: 'Answered' } });
  if (t.state === 'waits' && (runOf(t)?.endedAt || (runOf(t)?.at ?? 0) <= Date.now())) await goOn(++turn, pace);
}
/** The customer or one of us does something else: gives stars, pays, writes back. What waited for it goes on. */
export async function does(f: () => void, pace = 700) {
  const t = usePlay.getState().trial, waits = runOf(t)?.waitsForReply && runOf(t)?.left[0]?.id; if (!t) return; f(); hush();
  if (waits && !runOf(t)?.waitsForReply) { patch({ done: { ...t.done, [waits]: 'Answered' } }); await goOn(++turn, pace); }
}
/** Big on the canvas nobody waits for a real minute: what somebody like that writes back, short enough to read from two steps away. */
const BACK: [RegExp, string][] = [[/^birthday/, 'Thank you!'], [/^(deal|estimate|document)/, 'Oh, I forgot! Can you call me?'], [/^appointment\.before/, 'C'], [/^appointment\.(noshow|cancelled)/, 'Sorry! Next week is good.'], [/^call/, 'Yes, can somebody come this week?'], [/^invoice/, "Oh sorry, I'll pay it today."], [/^ticket/, 'Yes, please.']];
/** Does that text want something from him? "Congratulations!" doesn't. */
export const wants = (text = '') => /\?|\b(still|send (us|me)|reply|write|pay|checking|bring)\b/i.test(text);
const backTo = (kind: string, text = '') => (!wants(text) ? 'Thank you!' : /yes or no|do you (still )?want|write yes/i.test(text) ? 'Yes, please.' : /\b(send (us|me)|bring)\b/i.test(text) ? 'Okay, you get it today.' : BACK.find(([re]) => re.test(kind))?.[1] ?? 'Thank you!');
/** All of it with one customer, from the first box to the last: the waits go by, and he answers by himself, or with these words. */
export async function playThrough(workflowId: ID, contactId: ID, o: { pace?: number; says?: string; signal?: AbortSignal; at?: number; /** What he writes at the beginning. */ said?: string; so?: Cond[]; /** What he answers on the way, when it isn't his own words: '' is nothing. */ back?: string; /** Nobody here answers for the customer, and nobody waits for it: he answers by himself, at once. */ alone?: boolean } = {}): Promise<void> {
  const pace = o.pace ?? 520, near = usePlay.getState().near === workflowId, flow = store().workflows.find((w) => w.id === workflowId), kind = flow?.triggers?.[0]?.kind ?? ''; let says = o.says || (o.back !== undefined ? o.back : near || o.alone ? backTo(kind, allSteps(flow?.steps).find((x) => wentOut(STEP_LABEL[x.kind]) && x.text)?.text) : ''), waited = !!o.says; const own = await startTrial(workflowId, contactId, pace, o.said, near, o.at, o.so);
  const once = new Set<string>();
  // only its own run: somebody else may have started the next one with another customer meanwhile
  for (let i = 0; i < 9 && own && usePlay.getState().trial?.runId === own && usePlay.getState().trial?.state === 'waits' && !o.signal?.aborted; i++) {
    const okay = runOf(usePlay.getState().trial)?.left[0]; if (okay?.kind === 'wait' && okay.test?.of === 'tag' && !okay.test.not && okay.test.value) { await rest(pace * 2); await does(() => store().addTagToContacts([contactId], okay.test!.value!), pace); if (usePlay.getState().trial?.state === 'waits') { store().pretend(own, [okay.test]); await goOn(++turn, pace); } continue; }
    if (okay?.kind === 'wait' && okay.test && flow?.stopOnReply === false && own) { await goBy(turn, true); store().pretend(own, [okay.test]); await goOn(++turn, pace); continue; } // the bill gets paid, the paper gets signed
    // "if it isn't paid yet" after a wait: the first time it isn't, the second time it is
    const due = runOf(usePlay.getState().trial), nx = okay?.kind === 'if' && due && due.at > Date.now() ? okay.test : undefined; if (nx?.not && ['paid', 'signed', 'booked', 'done'].includes(nx.of) && flow?.stopOnReply === false && own) { const at = due!.at; await goBy(turn, true); store().pretend(own, [once.has(nx.of) ? { ...nx, not: undefined } : nx]); once.add(nx.of); store().goAhead(at, true); await goOn(++turn, pace); continue; }
    const mine = turn, r = runOf(usePlay.getState().trial), quiet = r?.log[r.log.length - 1]?.step === 'Quiet time', out = !!r?.log.some((l) => wentOut(l.step));
    if (says && out && waited && !quiet) { if (near) await rest(1500); if (mine !== turn) return; await answer(says, pace); says = ''; }
    else if ((near || o.alone) && says && out && !quiet && (r?.waitsForReply || flow?.stopOnReply)) { await (near ? goBy(mine, true) : rest(1300)); if (mine !== turn) return; await answer(says, pace); says = ''; } else if (quiet || near || o.alone || !(await hears(pace))) { waited ||= !quiet; await jump(pace); }
  }
}
/** Closes the test. When the clock was moved for it, it goes back, and only the run stays in the history. */
export function endTrial() { const t = usePlay.getState().trial; turn++; lent.id = null; if (!t) return; store().letGo(); store().backToNow([t.runId]); set({ trial: null, days: null }); }

/** Something else moved it on while it waited, like stars he gave by himself: the boxes follow. */
useStore.subscribe((s, was) => {
  if (s.runs === was.runs) return; const t = usePlay.getState().trial, r = runOf(t), old = was.runs.find((x) => x.id === t?.runId); if (!t || t.state !== 'waits' || !r || r === old || (!r.endedAt && (r.waitsForReply || r.at > Date.now()))) return;
  const mine = turn, box = old?.left[0]?.id; setTimeout(() => { const now = usePlay.getState().trial; if (mine !== turn || now?.state !== 'waits') return; if (box) patch({ done: { ...now.done, [box]: 'Answered' } }); void goOn(++turn, 700); }, 260);
});

/** Another business or a new start: nothing goes on playing. */
useStore.subscribe((s, was) => { if (s.demoRevision !== was.demoRevision) { turn++; lent.id = null; set({ trial: null, building: false, remarks: null, eye: null, whole: null, near: null, days: null }); } });

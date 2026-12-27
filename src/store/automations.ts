import { due as sequenceDue } from './sequence';
import { mailingDue } from './mailing';
import { postsDue } from './posting';
import { adsDue } from './advertising';
import { findingDue } from './finding';
import { eventsDue } from './gatherings';
import { learningDue } from './learning';
import { reviewsDue } from './asking';
import { num } from '@/assistant/num';
import { given, ownThing } from './ai';
import type { Cond, Opportunity, Contact, FocusKind, Hours, ID, Invoice, Message, OwnList, Run, Show, Step, Trigger, TriggerKind, Workflow } from '@/types';
import { clockOffset, setClock } from '@/data/clock';
import { inPlace } from '@/data/conds';
import { abouts, givenTo, isLead, noted, whoseTurn, zipOf } from './leads';
import { resting } from '@/data/rests';
import { boardsDue } from './boards';
import { quietOf, quietUntil, senderOf } from '@/data/quiet';
import { ANY, behind, DAY, HOUR, isOpen, MIN, nextOpen, OPEN, openLine, overRest, remindAt, theirs } from '@/data/hours';
import { allSteps, mapSteps, spell, STEP_LABEL, stepsFromWords, triggerFromWords } from '@/data/rules';
import { testLabel } from '@/data/spoken';
import { trade } from '@/data/industries/fits';
import { GOES_OUT } from '@/data/moreSteps';
import { isMade, newId, nowIso, replace, spoken, usd, type Get, type Set } from './base';
import { depositOn, lateAt, repeatsDue } from './money';
import { notesDue } from './calNotes';
import { ACTS, decides } from './moreActs';
import { found, keyOf, more as moreConds } from './conds';
import { folks } from './starts';
import type { StoreState } from './useStore';
import { whose, tellWords } from './whose';

const ASK = 'Hi {first}, a place just opened up. Can you? Answer yes or no.';
/**
 * "A deal moves to Signed" is about his jobs, also when his changes have a step called Signed: a change for $5,600 that got signed sent the first payment of the whole house (PLAYED.md, 9). Only when two boards have a step with that name
 * it matters which one is meant: the one whose name is in the rule's own words ("A change moves to Signed"), otherwise his first one.
 */
function itsBoard(s: { pipelines: { id: ID; name: string; stages: { name: string }[] }[]; opportunities: { id: ID; pipelineId: ID }[] }, t: { kind: TriggerKind; only?: string; label?: string; name?: string }, x: Happening): boolean {
  if (t.kind !== 'deal.stage' || !t.only || x.ref?.kind !== 'opportunity') return true; const his = s.opportunities.find((o) => o.id === x.ref!.id)?.pipelineId, l = s.pipelines.filter((p) => p.stages.some((y) => y.name.toLowerCase() === t.only!.toLowerCase())); if (!his || l.length < 2) return true;
  const what = `${t.label ?? ''} ${t.name ?? ''}`.toLowerCase().match(/\b(?:an?|the|some|every) (?:[a-z]+ )?([a-z]+?)s? (?:moves?|gets?|is|are|comes?|waits?|goes)\b/)?.[1] ?? '', at = what && what !== 'deal' ? l.find((p) => p.name.toLowerCase().includes(what)) : undefined; return (at ?? l[0]).id === his;
}
export interface Happening { /** What brought him in, when it isn't a start. */ from?: string; contactId: ID; only?: string; ref?: { kind: FocusKind; id: ID }; vars?: Record<string, string> }
/** So a person can watch: that customer's steps come one after the other, ms apart, instead of all in the same moment. */
export interface Pace { ms: number; who?: ID; stop?: boolean }
/** Where a step goes in. */
export interface Where { after?: ID; inside?: ID; branch?: 'yes' | 'no'; first?: boolean }
export interface AutomationSlice {
  lastTick: number;
  /** The run that's being tried by hand, box by box. The clock leaves it alone. */
  held: ID | null;
  pace: Pace;
  setPace: (p: Partial<Pace>) => void;
  addWorkflow: (input: { name: string; when?: string; triggers?: Trigger[]; steps?: Step[] | string[] | string; on?: boolean; /** null = at any hour */ hours?: Hours | null; show?: Show }) => Workflow;
  updateWorkflow: (id: ID, patch: Partial<Workflow>) => void;
  removeWorkflow: (id: ID) => void;
  copyWorkflow: (id: ID) => Workflow | undefined;
  switchWorkflow: (id: ID, on: boolean) => void;
  /** Puts a step in: after that step, inside its yes or no (first = in front there), in front of everything, or at the end. */
  addStep: (workflowId: ID, step: Step | string, where?: Where) => Step;
  /** The same step once more, right below. */
  copyStep: (workflowId: ID, stepId: ID) => Step | undefined;
  updateStep: (workflowId: ID, stepId: ID, patch: Partial<Step>) => void;
  removeStep: (workflowId: ID, stepId: ID) => void;
  moveStep: (workflowId: ID, stepId: ID, by: 1 | -1) => void;

  /** Something happened. Every automation that's on and waits for exactly this starts. */
  emit: (kind: TriggerKind, x: Happening) => void;
  /** The customer wrote: what waits for an answer goes on or stops, and the AI in the chats has its turn. */
  heard: (contactId: ID, m: Message) => void;
  /** What a customer could write so that this one starts. */
  sampleFor: (w: Workflow) => string;
  /** Sends one customer through an automation now, also when it's off. real: with its waits and quiet times, like when it happens by itself. slow: nothing happens yet, each `stepRun` does one step, waits are real and end when the clock gets there. */
  /** In a try: as if these were so, like that the bill was paid. */
  pretend: (runId: ID, conds: Cond[]) => void;
  /** What somebody writes or says so that this one starts, '' = it doesn't start with words. */
  wouldSay: (workflowId: ID, contactId: ID) => string;
  tryWorkflow: (workflowId: ID, contactId: ID, o?: { real?: boolean; slow?: boolean; ref?: Run['ref']; vars?: Run['vars']; from?: string }) => Run | undefined;
  /** Would this one start for him by itself, as far as its filters go? Undefined when it would, otherwise what's in the way. */
  keptOut: (workflowId: ID, contactId: ID) => string | undefined;
  /** What this step would do with this customer right now: which way, until when. For the ones that only decide or wait. */
  stepSays: (step: Step, contactId: ID, workflowId?: ID) => string;
  /** Doesn't wait any longer at this step: "Move to next step". */
  hurryRun: (runId: ID) => void;
  /** A few steps for somebody, outside of an automation's own run: what happens with the one who was taken. */
  runSteps: (steps: Step[], x: { contactId: ID; name: string; ref?: Run['ref']; vars?: Run['vars'] }) => void;
  /** Does the next step of a run, only this one, when it's due. */
  stepRun: (runId: ID) => void;
  letGo: () => void;
  /** The words as this customer gets them: {first}, {amount} and so on filled in. */
  wordsFor: (contactId: ID, words: string, workflowId?: ID) => string;
  stopRun: (runId: ID, why?: string) => void;
  /** Does everything that's due by now. Runs by itself once a second. */
  tick: () => void;
  /** The next moment something falls due, for moving the clock. */
  nextDue: () => number | undefined;
  /** Lets time go by, like `moveClock`, and remembers how everything stood before. */
  goAhead: (to: number, /** Only the run that's being tried: nothing else falls due meanwhile. */ alone?: boolean) => void;
  /** A run is tried and the clock stands ahead for it alone. */
  onlyHeld: boolean;
  /** Back to today: what only happened in the days ahead hasn't happened. Automations changed on the way stay changed, and so do the runs named here. */
  backToNow: (keep?: ID[]) => void;
}

/** What days going by can change. */
const MOVES = ['contacts', 'conversations', 'messages', 'opportunities', 'appointments', 'runs', 'tasks', 'tickets', 'invoices', 'estimates', 'papers', 'reviews', 'reviewRequests', 'calls', 'notifications', 'campaigns', 'requests', 'jobs', 'visits', 'timeEntries', 'forms', 'lists', 'sessions', 'gaps', 'crowds'] as const;

/** What somebody writes for a rule that has no words of its own to show: a whole sentence, the way people write. */
const SAMPLES: Record<string, string> = { certificate: 'Hi, I need a certificate of insurance for a job. Can I get it today?', hurts: 'Hi, my tooth hurts since last night. Can I come in?', 'need help': 'Hi, we need a little help this month', 'where is my': 'Hi, where is my order?' };
const low = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
/** "Hi, we need 2 packers for Thursday at 7. Can you?" gives "2 packers for Thursday at 7". */
export const gist = (words: string): string => {
  const first = words.replace(/^[^:\n]{0,24}\?:\s*/, '').replace(/\bhow much (is|are|does|do|would)( it)?( cost)?\s+/i, 'I need ').split(/(?<=[.!?])\s+|\n/).map((x) => x.replace(/^(hi|hello|hey|good (morning|afternoon))\b[^a-z]*(this is [^,.]+[,.]\s*)?/i, '').trim()).find((x) => x.length > 5) ?? words;
  return first.replace(/^(can|could|do) you (please )?(send|get|give|find|do|have|make)?\s*(me|us)?\s*/i, '').replace(/^(please|we|i|we're|i'm|we are|i am)\s+/i, '').replace(/^(need|want|would like|looking for|look for|have|am looking for)\s+(to (get|have|do)\s+)?/i, '').replace(/[?.!\s]+$/, '').slice(0, 60);
};
/** "We thought about it again. Can the sink go into the island?" becomes "Sink into the island", the way it stands on a paper. */
const wish = (said: string): string => { const l = said.split(/(?<=[.?!])\s+/).filter(Boolean), it = (l.find((x) => /\b(can|could|instead|move|bigger|smaller|another|one more|change)\b/i.test(x)) ?? l[l.length - 1] ?? '').replace(/[.?!]+$/, '').replace(/^(hi|hey|and|also|so)[,\s]+/i, '').replace(/^(can|could|may) (you |we |i )?(please |also |still |maybe )*(have |get |do )?/i, '').replace(/^(the|a|an) /i, '').replace(/\b(go|goes|be) (?=in|into|to|on|over|bigger|smaller|wider)/i, ''); return it ? it[0].toUpperCase() + it.slice(1) : ''; };
/** "looking for work or need a job": one of these stands in what he wrote. */
/** What he answers when he means yes, and when he means no: "I'll be there", "can't make it". */
const NO = /\b(no|nope|not (coming|today|tomorrow|this time)|can'?t|cannot|won'?t|sorry|sick)\b/i, YES = /\b(yes|yeah|yep|sure|ok(ay)?|of course|coming|i'?ll be there|c|good|fine|on my way)\b/i;
export const anyOf = (words: string, said: string): boolean => (/^(yes|no)$/i.test(words.trim()) ? (NO.test(said.replace(/[\u2018\u2019]/g, "'").replace(/no problem/gi, 'sure')) ? 'no' : YES.test(said) ? 'yes' : '') === words.trim().toLowerCase() : words.toLowerCase().split(/\s*,\s*|\s+or\s+/).some((x) => !!x && said.toLowerCase().includes(x)));
const dayWord = (d: string) => { const n = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / DAY); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : new Date(d).toLocaleDateString('en-US', { weekday: 'long' }); };
/** "At 6:30, call the ones who didn't answer": the next half past six. */
/** No heat, no power: somebody goes now. The next half hour that's at least an hour away, also before the office opens, never from Friday noon until Sunday. */
const soonest = (): number | undefined => { const t = Math.ceil((Date.now() + 60 * 60_000) / 18e5) * 18e5, d = new Date(t); return d.getDay() === 6 || (d.getDay() === 5 && d.getHours() >= 12) ? undefined : t; };
const dueFrom = (text: string): number | undefined => { if (/\bnow\b/i.test(text)) return Date.now() + 10 * 60_000; const m = text.match(/^at (\d{1,2}):(\d\d)\b/i); if (!m) return undefined; for (const h of [Number(m[1]) % 12, (Number(m[1]) % 12) + 12]) { const t = new Date().setHours(h, Number(m[2]), 0, 0); if (t > Date.now()) return t; } return undefined; };
const freshIds = (l: Step[]): Step[] => l.map((s) => ({ ...s, id: newId('st'), ...(s.yes ? { yes: freshIds(s.yes) } : {}), ...(s.no ? { no: freshIds(s.no) } : {}) }));
/** An if with several branches: the last of them holds what everybody else gets. */
const lastWay = (s?: Step): ID | undefined => (s && s.no?.length === 1 && s.no[0].elseIf ? lastWay(s.no[0]) : s?.id);
const same = (a?: string, b?: string) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();

export const automationSlice = (set: Set, get: Get): AutomationSlice => {
  const edit = (id: ID, f: (l: Step[]) => Step[]) => set((s) => ({ workflows: s.workflows.map((w) => (w.id === id ? { ...w, steps: f(w.steps ?? []), lastUpdatedAt: nowIso() } : w)) }));
  const patchRun = (id: ID, patch: Partial<Run>) => set((s) => ({ runs: replace(s.runs, id, patch) }));
  const open = (r: Run) => !r.endedAt;
  const count = (id: ID) => set((s) => ({ workflows: s.workflows.map((w) => (w.id === id ? { ...w, activeEnrolled: s.runs.filter((r) => r.workflowId === id && open(r)).length } : w)) }));
  const busy = new Set<ID>(), paced = (r: Run) => get().pace.ms > 0 && get().pace.who === r.contactId;
  /** Goes on with this run a moment later, and not while somebody said stop. */
  const later = (id: ID, ms: number) => { busy.add(id); setTimeout(() => { if (get().pace.stop) return later(id, 150); busy.delete(id); go(id); }, ms); };
  const finish = (r: Run, why?: string) => { patchRun(r.id, { endedAt: nowIso(), left: [], waitsForReply: false, ended: why }); count(r.workflowId); };

  let within: ID = '', /** in whose name this one went out, when it isn't the usual one */ as: string | undefined;
  function start(w: Workflow, x: Happening, rush?: boolean, slow?: boolean): Run {
    if (within && within !== w.id) x = { ...x, vars: { ...x.vars, with: within } }; const r: Run = { id: newId('run'), workflowId: w.id, contactId: x.contactId, startedAt: nowIso(), left: w.steps ?? [], at: Date.now(), log: [], ref: x.ref, vars: x.vars, rush, from: x.from };
    set((s) => ({ runs: [r, ...s.runs], workflows: replace(s.workflows, w.id, { enrolled: w.enrolled + 1 }) })); count(w.id); if (slow) set({ held: r.id }); else if (paced(r)) later(r.id, get().pace.ms); else go(r.id); return get().runs.find((y) => y.id === r.id)!;
  }
  /** Runs the steps that are due, until it has to wait. */
  function go(id: ID) { for (let i = 0; i < 60 && !busy.has(id) && one(id); i++); }
  /** The workflow was changed while he stood in a wait: he goes on in it the way it is now. */
  function caughtUp(w: Workflow, r: Run): Run {
    const last = r.log[r.log.length - 1], all = w.lastUpdatedAt && last && +new Date(w.lastUpdatedAt) > +new Date(last.at) ? allSteps(w.steps) : []; if (!all.length || all.some((x) => x.kind === 'loop')) return r;
    const from = (l: Step[], id: ID, after: Step[]): Step[] | undefined => { for (let i = 0; i < l.length; i++) { if (l[i].id === id) return [...l.slice(i), ...after]; for (const b of [l[i].yes, l[i].no]) { const n = b && from(b, id, [...l.slice(i + 1), ...after]); if (n) return n; } } return undefined; };
    const stood = last!.id ? all.find((x) => x.id === last!.id && x.kind === 'wait') : undefined, next = r.left.find((x) => all.some((y) => y.id === x.id)), left = stood && r.waitsAt !== stood.id ? from(w.steps ?? [], stood.id, [])?.slice(1) : next ? from(w.steps ?? [], next.id, []) : []; if (!left) return r; patchRun(r.id, { left }); return { ...r, left };
  }
  /** One step. True when there may be more to do right now. */
  function one(id: ID): boolean {
    const s = get(), was = s.runs.find((x) => x.id === id), w0 = was && s.workflows.find((x) => x.id === was.workflowId), c = was && s.contacts.find((x) => x.id === was.contactId), w = w0 && c && w0.zone === 'contact' && behind(c.phone) ? { ...w0, hours: theirs(w0.hours ?? s.account.hours ?? OPEN, c.phone) } : w0;
    if (!was || was.endedAt) return false; if (!w || !c) { finish(was, 'Gone'); return false; } if (was.at > Date.now()) return false;
    const r = caughtUp(w, was);
    const step = r.left[0], byHand = s.held === id, rush = r.rush && !byHand, mins = step?.minutes ?? 1440, log = (did: string, name?: string, ref?: Run['ref'], why?: string) => [...r.log, { at: nowIso(), step: name ?? step.label, did, id: step.id, ref, ...(why ? { why } : {}) }]; if (!step) { finish(r); return false; }
    if (step.off) { patchRun(id, { left: r.left.slice(1), log: log('Paused, so it goes past it', STEP_LABEL[step.kind]) }); return true; }
    // "at any hour" is for the answer right away, what comes days later goes out in the day
    const times = s.account.hours ?? OPEN, talks = ['sms', 'email', 'whatsapp', 'review', 'book', 'invoice', 'estimate', 'document', 'crowd'].includes(step.kind) || GOES_OUT.has(step.kind) || (step.kind === 'task' && /^call\b/i.test(step.text ?? 'call') && !!w.hours?.some((d, i) => !d && times[i])) /* "call him, but not on Friday" */, days = +new Date(r.startedAt) < Date.now() - 6 * HOUR, opens = isOpen(Date.now(), r.vars?.with && !days ? ANY : w.hours ?? (days ? times : ANY)) ? 0 : nextOpen(Date.now(), w.hours ?? times);
    if (talks && !rush && opens > Date.now()) { patchRun(id, { at: opens, log: [...r.log, { at: nowIso(), step: 'Quiet time', did: `Waits until ${spoken(opens)}` }] }); return false; }
    // the quiet hours that count for all rules
    const hush = GOES_OUT.has(step.kind) || (talks && step.kind !== 'task') ? quietUntil(s) : 0, once = rush && r.log.some((l) => l.step === 'Quiet hours'); if (hush > Date.now() && !once) {
      if (rush) { patchRun(id, { log: [...r.log, { at: nowIso(), step: 'Quiet hours', did: quietOf(s).then === 'drop' ? "It's quiet now, so for real this isn't sent. Skipped in a try." : `Here it waits until ${spoken(hush)}. Skipped in a try.` }] }); return true; }
      if (quietOf(s).then === 'drop') { patchRun(id, { left: r.left.slice(1), log: [...r.log, { at: nowIso(), step: 'Quiet hours', did: `"${step.label || STEP_LABEL[step.kind]}" isn't sent in this time, so it goes on`, id: step.id }] }); return true; }
      patchRun(id, { at: hush, log: [...r.log, { at: nowIso(), step: 'Quiet hours', did: `Nothing goes out now. Waits until ${spoken(hush)}` }] }); return false;
    }
    // one automation set off another in the same breath, and the first one already writes to him: one text is enough
    if (['sms', 'email', 'whatsapp'].includes(step.kind) && r.vars?.with && !days && allSteps(s.workflows.find((x) => x.id === r.vars!.with)?.steps).some((x) => ['sms', 'email', 'whatsapp', 'book'].includes(x.kind))) { patchRun(id, { left: r.left.slice(1), log: [...r.log, { at: nowIso(), step: STEP_LABEL[step.kind], did: 'He heard from us already, so no second text', id: step.id }] }); return true; }
    if (step.kind === 'wait' && step.test) {
      const so = test(step, r, c), done = (did: string) => patchRun(id, { left: r.left.slice(1), waitsAt: undefined, at: Date.now(), log: log(did, undefined, undefined, so ? sees(step, r, c) : undefined) });
      if (so || rush || r.waitsAt === step.id) { done(so ? 'It is so, goes on' : rush ? 'Here it waits. Skipped in a try.' : "It didn't happen in time, goes on"); return true; }
      const until = step.minutes ? overRest(Date.now() + mins * MIN) : Date.now() + 3650 * DAY; patchRun(id, { waitsAt: step.id, at: until, log: log(step.minutes ? `Until it happens, at most until ${spoken(until)}` : 'Until it happens') }); return false;
    }
    if (rush && (step.kind === 'wait' || step.kind === 'wait.reply')) { patchRun(id, { left: r.left.slice(1), log: log(`Here it waits ${spell(mins)}. Skipped in a try.`, STEP_LABEL[step.kind]) }); return true; }
    if (step.kind === 'wait' && step.before) { const a = comes(r, c), due = a ? remindAt(+new Date(a.startTime), mins, w.hours ?? times) : 0; if (due <= Date.now() || rush) { patchRun(id, { left: r.left.slice(1), log: log(a ? 'It\'s that close already' : 'Nothing on the calendar, so it goes on') }); return true; } patchRun(id, { left: r.left.slice(1), at: due, log: log(`Until ${spoken(due)}`) }); return false; }
    if (step.kind === 'wait' && (step.until || step.after)) {
      const a = step.after ? comes(r, c) ?? get().appointments.find((x) => x.id === (r.vars?.booked ?? (r.ref?.kind === 'appointment' ? r.ref.id : undefined))) : undefined, due0 = step.until ? +new Date(step.until) : a ? +new Date(a.endTime) + mins * MIN : 0, due = due0 > Date.now() ? inTime(step, overRest(due0)) : 0;
      patchRun(id, { left: r.left.slice(1), ...(due ? { at: due } : {}), log: log(due ? `Until ${spoken(due)}` : step.after && !a ? 'Nothing on the calendar, so it goes on' : 'That time is over, so it goes on') }); return !due;
    }
    if (step.kind === 'wait') { const until = inTime(step, mins < 360 && !w.hours ? overRest(Date.now() + mins * MIN) : nextOpen(Date.now() + mins * MIN, w.hours ?? times)); patchRun(id, { left: r.left.slice(1), at: until, log: log(`Until ${spoken(until)}`) }); return false; }
    if (step.kind === 'wait.reply') {
      if (r.waitsForReply) { patchRun(id, { waitsForReply: false, left: r.left.slice(1), log: log('No answer') }); return true; }
      // he was faster than the box: his answer is here already
      const asked = [...r.log].reverse().find((l) => (['sms', 'whatsapp', 'email', 'book', 'review'] as const).some((k) => l.step === STEP_LABEL[k])), his = new Set(s.conversations.filter((x) => x.contactId === c.id).map((x) => x.id)), quick = forReview(r) ? undefined : asked && s.messages.filter((m) => his.has(m.conversationId) && m.direction === 'inbound' && m.channel !== 'call' && +new Date(m.createdAt) > +new Date(asked.at)).pop();
      if (forReview(r) && reviewOf(r, c)) { patchRun(id, { left: r.left.slice(1), log: log(reviewOf(r, c)!.text.slice(0, 80), 'Answer') }); return true; }
      if (quick) { patchRun(id, { vars: { ...r.vars, answer: quick.body }, left: r.left.slice(1), log: log(quick.body.slice(0, 80), 'Answer') }); if (w.stopOnReply && !goesOn(r.left)) { finish(get().runs.find((x) => x.id === id)!, 'Customer answered'); return false; } return true; }
      const until = overRest(Date.now() + mins * MIN); patchRun(id, { waitsForReply: true, at: until, log: log(`Up to ${spoken(until)}`) }); return false;
    }
    if (step.kind === 'if') { const yes = test(step, r, c), next = (yes ? step.yes : step.no) ?? []; patchRun(id, { left: [...next, ...r.left.slice(1)], log: log(yes ? 'Yes' : 'No', step.way ? `${step.name || 'If / else'}: ${step.way}` : undefined, undefined, sees(step, r, c)) }); return true; }
    if (step.kind === 'stop') { finish(r, 'Reached the end'); return false; }
    if (step.kind === 'goal') {
      if (step.miss === 'end') { patchRun(id, { log: log("Didn't happen yet, so it ends here") }); finish(get().runs.find((x) => x.id === id)!, 'Goal not reached'); return false; }
      if (step.miss === 'wait' && !rush) { if (r.waitsAt !== step.id) patchRun(id, { waitsAt: step.id, at: Date.now() + 3650 * DAY, log: log('Waits here until it happens') }); return false; }
      patchRun(id, { left: r.left.slice(1), log: log("Didn't happen yet, so it goes on") }); return true;
    }
    if (step.kind === 'goto' || step.kind === 'loop') {
      const went = r.log.filter((l) => l.id === step.id).length, row = rowOf(w.steps ?? [], step.id), i = row.findIndex((x) => x.id === step.id);
      if (step.kind === 'loop') { const n = Math.min(12, Math.max(1, num(step.text) || 2)), again = went < n - 1 && i > 0; patchRun(id, { left: again ? [...row.slice(0, i), ...r.left] : r.left.slice(1), log: log(again ? `Once more, ${went + 2} of ${n}` : `Done ${n} times`) }); return true; }
      const to = goesTo(w, step), again = to >= 0 && went < 3; patchRun(id, { left: again ? w.steps!.slice(to) : r.left.slice(1), log: log(again ? `Goes to "${w.steps![to].label}"` : to < 0 ? 'Nowhere to go, so it goes on' : 'Was there three times, so it goes on') }); return true;
    }
    if (step.kind === 'drip') {
      const many = num(step.text?.match(/\d+/)?.[0]) || 20, each = step.minutes ?? 60, since = Date.now() - each * MIN, now = s.runs.filter((x) => x.workflowId === w.id && x.log.some((l) => l.id === step.id && +new Date(l.at) > since)).length;
      if (now < many || rush) { patchRun(id, { left: r.left.slice(1), log: log(`Goes right on, ${Math.min(now + 1, many)} of ${many}`) }); return true; } patchRun(id, { at: overRest(Date.now() + each * MIN) }); return false;
    }
    // what this step sets off (a deal that moves, a new order) is part of the same answer and goes out with it
    made = undefined; as = undefined; const before = within; within = w.hours && !r.vars?.with ? '' : w.id; const did = act(step, r, w, c); within = before; patchRun(id, { left: r.left.slice(1), log: log(did, STEP_LABEL[step.kind], made, as) });
    // it couldn't get out: the workflow wants to be looked at, and the admins hear about it
    if (/so nothing went out$/.test(did) && !r.rush && w.status === 'published') { const first = !w.needsReview, why = `${`${c.firstName} ${c.lastName}`.trim()}: ${did[0].toLowerCase()}${did.slice(1)}`; set((x) => ({ workflows: replace(x.workflows, w.id, { needsReview: true, lastError: why }) })); if (first && get().prefs.find((p) => p.id === 'automation.tell')?.value !== false) get().tell({ type: 'task', title: `"${w.name}" needs a look`, body: why, link: `/automations/workflow/${w.id}` }); }
    if (paced(r) && !byHand) { later(id, get().pace.ms); return false; } return true;
  }
  /** "Only go on inside these hours": the next moment that lies in them. */
  const inTime = (step: Step, t: number) => (step.window?.some(Boolean) ? nextOpen(t, step.window) : t);
  const condsOf = (step: Step): Cond[] => [step.test, ...(step.tests ?? [])].filter((x): x is Cond => !!x);
  /** What it looked at and found, for the log. */
  const sees = (step: Step, r: Run, c: Contact) => { const l = [...new Set(condsOf(step).map((t) => found(get(), t, r, c)).filter(Boolean))]; return l.length ? l.join(' · ') : undefined; };
  /** The row this step stands in: the main way, or one side of a yes or no. */
  const rowOf = (l: Step[], id: ID): Step[] => { if (l.some((x) => x.id === id)) return l; for (const x of l) for (const b of [x.yes, x.no]) { const r = b && rowOf(b, id); if (r?.length) return r; } return []; };
  /** "To the beginning", or the step by its name. */
  const goesTo = (w: Workflow, step: Step): number => { const l = w.steps ?? [], to = (step.what ?? '').trim().toLowerCase(); if (!to || /^(the )?(beginning|start|top|first)/.test(to)) return l[0]?.id === step.id ? -1 : 0; return l.findIndex((x) => x.id !== step.id && (x.id === step.what || x.label.toLowerCase() === to || STEP_LABEL[x.kind].toLowerCase() === to || `${x.label} ${x.text ?? ''}`.toLowerCase().includes(to))); };
  /** The appointment it's about: the one that started it, otherwise his next one. */
  const comes = (r: Run, c: Contact) => { const s = get(), own = r.vars?.booked ?? (r.ref?.kind === 'appointment' ? r.ref.id : undefined); return s.appointments.find((a) => a.id === own && +new Date(a.startTime) > Date.now()) ?? s.appointments.filter((a) => a.contactId === c.id && a.status === 'confirmed' && +new Date(a.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime))[0]; };
  /** The review it's about: the one that started it, or the one he left since. */
  const reviewOf = (r: Run, c: Contact) => { const s = get(); return r.ref?.kind === 'review' ? s.reviews.find((x) => x.id === r.ref!.id) : s.reviews.find((x) => x.contactId === c.id && (!r.startedAt || +new Date(x.createdAt) >= +new Date(r.startedAt) - 5)); };
  /** There's a way on after his answer, so it doesn't stop there: what he said decides, or "if he answers, ...". */
  const goesOn = (left: Step[]) => allSteps(left).some((x) => x.kind === 'if' && condsOf(x).some((t) => t.of === 'says' || (t.of === 'answered' && (!t.not || !!x.no?.length))));
  const forReview = (r: Run) => r.left[1]?.kind === 'if' && r.left[1].test?.of === 'stars';
  /** "<4", ">=4", ">500" */
  const size = (how: string, n: number) => { const m = how.match(/^([<>]=?|=)\s*([\d.]+)/); if (!m) return false; const x = Number(m[2]); return m[1] === '<' ? n < x : m[1] === '>' ? n > x : m[1] === '<=' ? n <= x : m[1] === '>=' ? n >= x : n === x; };
  /** All of its conditions, or one of them. */
  function test(step: Step, r: Run, c: Contact): boolean { const l = condsOf(step); return !l.length || (step.any ? l.some((t) => holds(t, step, r, c)) : l.every((t) => holds(t, step, r, c))); }
  function holds(t: Cond, step: Step, r: Run, c: Contact): boolean {
    const s = get(), since = +new Date(r.startedAt), rest = moreConds(s, t, r, c); if (rest !== undefined) return t.not ? !rest : rest;
    if (t.of === 'half') { const before = s.runs.filter((x) => x.workflowId === r.workflowId && x.id !== r.id).map((x) => [...x.log].reverse().find((l) => l.id === step.id)?.did).filter(Boolean).length, part = t.share ?? 0.5; return Math.ceil((before + 1) * part - 1e-6) > Math.ceil(before * part - 1e-6); }
    if (t.of === 'ai') { const his = new Set(s.conversations.filter((x) => x.contactId === c.id).map((x) => x.id)), said = r.vars?.said ?? s.messages.filter((m) => his.has(m.conversationId) && m.direction === 'inbound' && !m.event).pop()?.body ?? ''; s.spendAi('AI decides', 0.01); return decides(t.value ?? '', said) !== !!t.not; }
    const mine = new Set(s.conversations.filter((x) => x.contactId === c.id).map((x) => x.id)), wrote = s.messages.filter((m) => mine.has(m.conversationId) && m.direction === 'inbound' && m.channel !== 'call' && +new Date(m.createdAt) > since);
    const review = reviewOf(r, c), v = (t.value ?? '').toLowerCase(), yes = t.of === 'answered' ? wrote.length > 0 : t.of === 'town' ? (c.town ?? '').toLowerCase() === v || inPlace(c, t.value) || (!!c.zip && zipOf(v) === c.zip) : t.of === 'about' ? abouts(v, [r.vars?.said, r.vars?.service, ...(c.notes ?? []).map((n) => n.body), ...c.tags, ...Object.values(c.customFields).map(String), ...s.opportunities.filter((o) => o.contactId === c.id).map((o) => o.name), ...s.messages.filter((m) => mine.has(m.conversationId) && m.direction === 'inbound').map((m) => m.body)]) : t.of === 'paid' ? (r.ref?.kind === 'invoice' ? s.invoices.find((x) => x.id === r.ref!.id)?.status === 'paid' : !s.invoices.some((x) => x.contactId === c.id && (x.status === 'overdue' || x.status === 'sent'))) : t.of === 'tag' ? v.split(/\s*,\s*/).some((y) => c.tags.some((x) => x.toLowerCase() === y)) : t.of === 'source' ? c.source.toLowerCase() === v : t.of === 'stars' ? !!review && size(v, review.rating) : t.of === 'amount' ? size(v, (r.ref?.kind === 'invoice' ? s.invoices.find((x) => x.id === r.ref!.id)?.total : r.ref?.kind === 'estimate' ? s.estimates.find((x) => x.id === r.ref!.id)?.total : undefined) ?? s.opportunities.find((x) => (r.ref?.kind === 'opportunity' ? x.id === r.ref.id : x.contactId === c.id && x.status === 'open'))?.monetaryValue ?? 0) : t.of === 'booked' ? s.appointments.some((x) => x.contactId === c.id && x.status === 'confirmed' && +new Date(x.startTime) > Date.now()) : t.of === 'signed' ? (r.ref?.kind === 'document' ? s.papers.find((x) => x.id === r.ref!.id)?.status === 'completed' : !s.papers.some((x) => x.contactId === c.id && x.status === 'waiting') && s.papers.some((x) => x.contactId === c.id && x.status === 'completed')) : t.of === 'us' ? s.messages.some((m) => mine.has(m.conversationId) && m.direction === 'outbound' && !m.draft && !m.event && m.auto !== s.workflows.find((x) => x.id === r.workflowId)?.name && +new Date(m.createdAt) > since) : t.of === 'done' ? (r.ref?.kind === 'job' ? ((j) => !!j && (!!j.closed || (s.visits.some((x) => x.jobId === j.id) && s.visits.every((x) => x.jobId !== j.id || x.status === 'completed'))))(s.jobs.find((x) => x.id === r.ref!.id)) : r.ref?.kind === 'ticket' ? ['resolved', 'archived'].includes(s.tickets.find((x) => x.id === r.ref!.id)?.stage ?? 'resolved') : !s.tickets.some((x) => x.contactId === c.id && !['resolved', 'archived'].includes(x.stage))) : t.of === 'closed' ? !isOpen(Date.now(), s.account.hours ?? OPEN) : t.of === 'new' ? !s.opportunities.some((x) => x.contactId === c.id && +new Date(x.createdAt) < since - 5) && !s.appointments.some((x) => x.contactId === c.id && +new Date(x.startTime) < since) : t.of === 'says' ? (/^(yes|no)$/.test(v) ? wrote.slice(-1).map((m) => m.body) : [r.vars?.said ?? '', ...wrote.map((m) => m.body)]).some((x) => anyOf(v, x)) : [...c.tags, ...Object.values(c.customFields).map(String), ...(c.notes ?? []).map((n) => n.body)].some((x) => v && x.toLowerCase().includes(v));
    return t.not ? !yes : yes;
  }
  /** His work, by the name it has on the board or in the field, or by his own. */
  const jobOf = (c: Contact) => { const s = get(), o = s.opportunities.find((x) => x.contactId === c.id && x.status === 'open'); return s.jobs.find((x) => x.contactId === c.id && !x.closed)?.title ?? (o ? o.name.split(', ').slice(1).join(', ') || o.name : undefined) ?? (c.street ? `${c.lastName}, ${c.street}` : c.lastName); };
  /** Two texts in five minutes: only the first one says hello. */
  function helloOnce(id: ID, text: string): string { if (!/^Hi [^,!]{1,30}[,!] /.test(text)) return text; const s = get(), mine = new Set(s.conversations.filter((v) => v.contactId === id).map((v) => v.id)), had = s.messages.some((m) => mine.has(m.conversationId) && m.direction === 'outbound' && !m.draft && !m.event && /^Hi\b/.test(m.body) && Date.now() - +new Date(m.createdAt) < 3e5); return had ? text.replace(/^Hi [^,!]{1,30}[,!] /, '').replace(/^./, (x) => x.toUpperCase()) : text; }
  function fill(words: string, r: Run, c: Contact): string {
    const s = get(), review = reviewOf(r, c), next = comes(r, c), bill = r.ref?.kind === 'invoice' ? s.invoices.find((x) => x.id === r.ref!.id) : s.invoices.find((x) => x.contactId === c.id && x.status !== 'paid' && x.status !== 'draft');
    const said = r.vars?.said ?? '', wants = s.products.find((x) => said.toLowerCase().includes(x.name.toLowerCase()))?.name ?? gist(said), v: Record<string, string> = { first: c.firstName || c.lastName, last: c.lastName, wish: wish(said), wants: wants || low(s.products[0]?.name ?? 'an appointment'), name: `${c.firstName} ${c.lastName}`.trim(), business: s.account.name, address: `${s.account.street}, ${s.account.town}`, hours: openLine(s.account.hours), phone: s.account.phone, owner: s.account.owner, when: next ? spoken(next.startTime) : 'soon', amount: bill ? usd(bill.total) : '', ...(review ? { stars: `${review.rating} star${review.rating === 1 ? '' : 's'}`, review: review.text } : {}), pay: `${s.account.website}/pay`, link: `${s.account.website}/book`, book: `${s.account.website}/book`, ...(said ? { message: r.vars?.answer ?? said } : r.vars?.answer ? { message: r.vars.answer } : {}), ...(c.town ? { city: c.town } : {}), late: (() => { const l = s.invoices.filter((x) => x.status === 'overdue' || x.status === 'sent'), who = [...new Set(l.map((x) => x.contactId))].map((id) => s.contacts.find((x) => x.id === id)).filter(Boolean).map((x) => x!.lastName || x!.firstName); return l.length ? `${l.length} bills are open, ${usd(l.reduce((n, x) => n + x.total - (x.payments ?? []).reduce((m, y) => m + y.amount, 0), 0))}: ${who.slice(0, 4).join(', ')}${who.length > 4 ? ` and ${who.length - 4} more` : ''}` : 'Nobody owes us anything'; })(), service: (r.ref?.kind === 'estimate' ? s.estimates.find((x) => x.id === r.ref!.id)?.name : undefined) ?? next?.title.toLowerCase() ?? '', worker: s.users.find((u) => u.field)?.name.split(' ')[0] ?? 'Somebody', ...r.vars };
    /** {order} and {start}: what stands on his line of a list, under that name. */
    const onLine = (k: string) => { const who = s.contacts.find((x) => x.id === r.contactId) ?? c; for (const l of s.lists) { const f = l.fields.find((x) => same(x.name, k)), row = f && lineOf(l, who, r); if (f && row) { const x = row.values[f.id]; return f.type === 'date' ? dayWord(String(x)) : f.type === 'customer' ? s.contacts.find((y) => y.id === x)?.firstName : String(x); } } return undefined; };
    if (/\{(address|when)\}/.test(words) && s.workflows.find((w) => w.id === r.workflowId)?.triggers?.some((t) => t.kind === 'list.date')) { const firm = s.lists.map((l) => { const f = l.fields.find((x) => x.name === 'Client'), row = f && l.fields.some((x) => x.type === 'customer') && lineOf(l, s.contacts.find((x) => x.id === r.contactId) ?? c, r); return row ? row.values[f!.id] : undefined; }).find(Boolean), co = s.companies.find((x) => x.name === firm || x.id === firm), at = s.contacts.find((x) => (x.id === firm || (co && x.companyId === co.id)) && x.street); if (at) v.address = `${at.street}${at.town ? `, ${at.town}` : ''}`; if (v.when === 'soon') { const from = onLine('from') ?? onLine('starts'); if (from) v.when = `at ${from}`; } }
    /* what we don't know about him is left out, the whole sentence, never a hole */ const known = words.replace(/\{([\w ]+)\}/g, (all, k: string) => v[k] ?? onLine(k) ?? (k === 'job' ? jobOf(c) : /^(?:client|customer)$/.test(k) && !s.lists.some((l) => l.fields.some((x) => same(x.name, k) && x.type !== 'customer')) /* where workers are sent out, the client is somebody else */ ? `${c.firstName} ${c.lastName}`.trim() || undefined : undefined) ?? all).replace(/\b(today|tomorrow),?( at)? (today|tomorrow) at\b/gi, '$3 at').replace(/\bat at\b/g, 'at').replace(/\bat (?=(?:today|tomorrow|(?:Sun|Mon|Tues|Wednes|Thurs|Fri)day)\b.* at \d)/g, '').replace(/([^.])\.\.(?=\s|$)/g, '$1.' /* "Soap Co." at the end of a sentence */); return known.split(/(?<=[.!?])\s+/).filter((x) => !/\{(?!sum\})[\w ]+\}/.test(x)).join(' ').trim() || known.replace(/[\s:,]*\{(?!sum\})[\w ]+\}/g, '').trim() || words;
  }
  /** Somebody wrote and that started it: the answer goes back where he wrote. */
  const wroteOn = (r: Run) => { const id = r.ref?.kind === 'conversation' ? r.ref.id : undefined; return id && get().messages.filter((m) => m.conversationId === id && m.direction === 'inbound').pop()?.channel; };
  /** What the last step made or changed. */
  let made: Run['ref'];
  const on = (kind: FocusKind, x: { id: ID } | undefined) => { made = x && { kind, id: x.id }; };
  /** The line of a list this customer stands on: as its customer, or by name in one of its fields. The next one that's still ahead first. */
  function lineOf(l: OwnList, c: Contact, r?: Run) {
    const who = l.fields.filter((f) => f.type === 'customer').map((f) => f.id), date = l.fields.find((f) => f.type === 'date')?.id, given = l.rows.find((x) => x.id === (r?.rows?.[l.id] ?? (r?.ref?.kind === 'row' ? r.ref.id : undefined)));
    if (given) return given;
    const mine = l.rows.filter((x) => who.some((f) => x.values[f] === c.id) || (c.lastName && Object.values(x.values).some((v) => typeof v === 'string' && new RegExp(`\\b${c.lastName.replace(/\W/g, '')}\\b`).test(v))));
    const t = (x: OwnList['rows'][number]) => (date ? +new Date(String(x.values[date])) : 0), ahead = mine.filter((x) => t(x) > Date.now() - DAY / 2).sort((a, b) => t(a) - t(b)), hit = ahead[0] ?? mine[0]; if (hit && r?.id && get().runs.some((x) => x.id === r.id)) patchRun(r.id, { rows: { ...get().runs.find((x) => x.id === r.id)!.rows, [l.id]: hit.id } }); return hit;
  }
  const listCalled = (name?: string) => { const n = (name ?? '').trim().toLowerCase(), l = get().lists; return n ? l.find((x) => x.many.toLowerCase() === n || x.one.toLowerCase() === n) ?? l.find((x) => x.many.toLowerCase().includes(n)) : undefined; };
  /** "Tag: free", "Workers: Free = Yes", "Orders: Client" (the customer on that line), "Who fits" (the ones the trade says can take his place). */
  function whom(words: string, c: Contact, r?: Run): Contact[] {
    const s = get(); if (/^who fits/i.test(words)) return (trade.whoFits?.(c.id, Object.values(r?.rows ?? {})) ?? []).map((id) => s.contacts.find((x) => x.id === id)).filter((x): x is Contact => !!x);
    const [head, rest = ''] = words.split(/:\s*/), l = listCalled(head); if (!l) return s.audience(words).filter((x) => x.id !== c.id);
    const who = l.fields.find((f) => f.type === 'customer'), [name, value] = rest.split(/\s*=\s*/), f = l.fields.find((x) => same(x.name, name)); if (value === undefined) { const id = lineOf(l, c, r)?.values[(f ?? who)?.id ?? '']; return s.contacts.filter((x) => x.id === id); }
    const yes = (v: unknown) => (typeof v === 'boolean' ? v === /^(yes|true)$/i.test(value) : same(String(v ?? ''), value)), ids = l.rows.filter((x) => f && who && yes(x.values[f.id])).map((x) => x.values[who!.id]); return ids.map((id) => s.contacts.find((x) => x.id === id)).filter((x): x is Contact => !!x && x.id !== c.id);
  }
  /** The job's own invoice, else what he has open, else a new one for what he had done. */
  function billOf(r: Run, c: Contact): Invoice | undefined {
    const s = get(), jobId = r.ref?.kind === 'job' ? r.ref.id : r.ref?.kind === 'visit' ? s.visits.find((x) => x.id === r.ref!.id)?.jobId : undefined /* the visit is done: the bill is for its job, with everything that was put on it */, job = s.jobs.find((x) => x.id === jobId), his = job && s.invoices.find((x) => x.jobId === job.id && x.status !== 'paid' && !x.voidAt && !x.depositOf && !x.jobPart); if (his) return his; const made = job?.lines.some((l) => l.rate > 0) && s.invoiceJob(job.id); if (made) return made;
    const open = s.invoices.find((x) => x.contactId === c.id && x.status !== 'paid' && !x.voidAt); if (open) return open; const what = forWhat(r, c); return what && s.addInvoice({ contactId: c.id, ...what });
  }
  /** What it's about when there's no invoice and no estimate yet: this job, his deal, or what he asked for. */
  function forWhat(r: Run, c: Contact): { name: string; items: { productId?: ID; name: string; qty?: number; unitPrice: number }[] } | undefined {
    const s = get(), said = (r.vars?.said ?? '').toLowerCase(), deal = (r.ref?.kind === 'opportunity' ? s.opportunities.find((x) => x.id === r.ref!.id) : undefined) ?? s.opportunities.find((x) => x.contactId === c.id && x.status !== 'lost' && x.monetaryValue > 0), was = r.ref?.kind === 'appointment' ? s.appointments.find((x) => x.id === r.ref!.id)?.title.toLowerCase() : undefined /* what he was here for */, asked = s.products.find((p) => p.price > 0 && (said.includes(p.name.toLowerCase()) || was === p.name.toLowerCase())),
      called = deal && (deal.name.split(', ').slice(1).join(', ') || deal.name), name = called && ![c.lastName, c.firstName, `${c.firstName} ${c.lastName}`].some((x) => same(x, called)) ? called : undefined /* a card with only his name on it says nothing about the work */, p = asked ?? (deal?.monetaryValue && name ? undefined : s.products.find((x) => x.price > 0));
    if (p) return { name: p.name, items: [{ productId: p.id, name: p.name, unitPrice: p.price }] }; return deal && name ? { name, items: [{ name, unitPrice: deal.monetaryValue }] } : undefined;
  }
  function act(step: Step, r: Run, w: Workflow, c: Contact): string {
    const s = get(), ours = ['notify', 'task', 'note', 'ticket', 'sheet', 'slack', 'webhook'].includes(step.kind), text = fill(ours ? (step.text ?? '').replace(/\{phone\}/g, c.phone || 'no phone number').replace(/\{address\}/g, c.street ? `${c.street}, ${c.town}` : '{address}') : step.text ?? '', r, c), person = s.users.find((u) => step.userId === u.id) ?? s.users.find((u) => u.name.toLowerCase().split(' ').some((n) => n.length > 2 && `${step.label} ${text}`.toLowerCase().includes(n))), auto = w.name;
    switch (step.kind) {
      case 'sms': case 'email': case 'whatsapp': if (c.dnd) return "Doesn't want messages, left out"; if (step.kind === 'email' ? !c.email : !c.phone) return `No ${step.kind === 'email' ? 'email address' : 'phone number'} on the card, so nothing went out`; if (ownThing.newHis?.(c.id) && !isMade(r.workflowId) && s.workflows.find((w) => w.id === r.workflowId)?.triggers?.[0]?.kind === 'deal.created') return 'The AI answers already'; if (/^Hi [^,]*, thanks for writing to .*hear from us today\.$/.test(text)) { const mine = new Set(s.conversations.filter((v) => v.contactId === c.id).map((v) => v.id)); if (s.messages.some((m) => mine.has(m.conversationId) && m.direction === 'outbound' && m.auto && !m.draft && Date.now() - +new Date(m.createdAt) < 2e4)) return 'Another rule answered already'; } const say = step.kind === 'email' ? text : helloOnce(c.id, text), by = senderOf(s, w, c); if (by.why || by.name !== s.account.name || w.sender || by.number !== (s.phoneNumbers[0]?.number ?? s.account.phone) || by.email !== s.account.email) as = by.why ?? `From ${by.name}, ${step.kind === 'email' ? by.email : by.number}`; const went = s.write(c.id, say || `Hi ${c.firstName}, this is ${s.account.name}. What can we do for you?`, { channel: step.kind === 'sms' && /^(whatsapp|instagram|facebook)$/.test(wroteOn(r) ?? '') ? wroteOn(r) || undefined : step.kind /* who writes on Instagram gets the answer there */, auto, subject: step.kind === 'email' ? (step.subject && fill(step.subject, r, c)) || by.name : undefined, attachments: step.files, as: as ? { name: by.name, at: step.kind === 'email' ? by.email : by.number } : undefined }); on('message', went); if (w.read && went) s.setConversationUnread(went.conversationId, false); return text;
      case 'review': if (c.dnd) return "Doesn't want messages, left out"; if (s.reviewRequests.some((x) => x.contactId === c.id && Date.now() - +new Date(x.at) < 30 * DAY)) return 'Was asked this month already, so not twice'; s.requestReview(c.id, { words: text || undefined, auto }); on('review', get().reviewRequests[0]); return text || 'Asked for a review';
      case 'book': if (c.dnd) return "Doesn't want messages, left out"; on('message', s.write(c.id, text || `Hi ${c.firstName}, pick a time that's good for you: ${s.account.website}/book`, { auto, ref: { kind: 'day', id: 'book' } })); return text || 'Sent the booking link';
      case 'invoice': {
        const what = step.what && fill(step.what, r, c), part = what?.match(/^(.*?)[,:]?\s*(\d+)\s*%/), yes = s.estimates.find((x) => (r.ref?.kind === 'estimate' ? x.id === r.ref.id : x.contactId === c.id && x.status === 'accepted') && !x.invoiceId) /* the bill for all of it grows out of this deposit later */, from = !part ? undefined : ((r.ref?.kind === 'estimate' ? s.estimates.find((x) => x.id === r.ref!.id)?.total : (s.opportunities.find((x) => r.ref?.kind === 'opportunity' && x.id === r.ref.id) ?? s.opportunities.find((x) => x.contactId === c.id && x.status !== 'lost'))?.monetaryValue) || num(r.vars?.amount) || s.estimates.find((x) => x.contactId === c.id)?.total || s.papers.find((x) => x.contactId === c.id)?.value || s.products.find((x) => x.price > 0)?.price) || undefined;
        const fee = Number(what?.match(/\$\s?([\d,.]*\d)/)?.[1].replace(/,/g, '')) || undefined, v = fee ? s.addInvoice({ contactId: c.id, name: what!.split(',')[0] || 'Fee', items: [{ name: what!.split(',')[0] || 'Fee', unitPrice: fee }], dueInDays: 3 }) : from ? s.addInvoice({ contactId: c.id, name: part![1] || 'Deposit', items: [{ name: part![1] || 'Deposit', unitPrice: (from * Number(part![2])) / 100 }], dueInDays: 3, ...(yes && !depositOn(s.invoices, yes.id) ? { depositOf: yes.id, jobId: yes.jobId, ...(yes.tax ? { tax: null } : {}) } : {}) }) : billOf(r, c); if (!v) return 'No open invoice'; s.sendInvoice(v.id, { words: text ? text.replace(/\{sum\}/g, usd(v.total)) : undefined, auto }); on('invoice', v); return `Sent ${v.number}, ${usd(v.total)}`;
      }
      case 'estimate': { const e = s.estimates.find((x) => x.contactId === c.id && (x.status === 'draft' || x.status === 'sent')) ?? (() => { const what = forWhat(r, c); return what && s.addEstimate({ contactId: c.id, ...what }); })(); if (!e) return 'No open estimate'; s.sendEstimate(e.id, { words: text || undefined, auto }); on('estimate', e); return `Sent ${e.number}`; }
      case 'document': { const name = step.what && fill(step.what, r, c), d = s.papers.find((x) => x.contactId === c.id && x.status !== 'completed' && (!name || same(x.title, name))) ?? (name || r.vars?.trying || !s.papers.some((x) => x.contactId === c.id) ? s.addPaper({ contactId: c.id, title: name || `${s.account.name}, agreement`, body: fill(step.body ?? '', r, c), value: r.ref?.kind === 'estimate' ? s.estimates.find((x) => x.id === r.ref!.id)?.total : undefined }) : undefined); if (!d) return 'No paper to sign'; s.sendPaper(d.id, { words: text || undefined, auto }); on('document', d); return `Sent "${d.title}"`; }
      case 'notify': { const said = text || 'Please have a look'; s.tell({ type: 'task', title: (step.subject && fill(step.subject, r, c)) || w.name, body: r.vars?.alone || text.includes(`${c.firstName} ${c.lastName}`.trim()) ? said : `${c.firstName} ${c.lastName}: ${said}`, link: '/conversations' }); on('notification', get().notifications[0]); const way = step.what === 'email' ? 'Email' : step.what === 'sms' ? 'Text' : ''; return way ? `${way} to ${person?.name ?? 'everybody'}: ${said}` : person ? `${person.name.split(' ')[0]} hears: ${said}` : said; }
      case 'task': { const t = s.addTask({ title: text || `Call ${c.firstName} ${c.lastName}`, description: step.body ? fill(step.body, r, c) : undefined, dueDate: new Date(step.minutes ? nextOpen(Date.now() + step.minutes * MIN, w.hours ?? OPEN) : dueFrom(text) ?? nextOpen(Date.now() + 60 * MIN, w.hours ?? OPEN)).toISOString(), contactId: c.id, assigneeId: person?.id ?? c.ownerId }); on('task', t); return t.title; }
      case 'assign': if (step.set?.only === 'free' && c.ownerId && s.users.some((u) => u.id === c.ownerId)) return `Stays with ${s.users.find((u) => u.id === c.ownerId)!.name}, somebody has this customer already`; if (isLead(step)) {
          const had = givenTo(s, c.id), id = step.what === 'next' ? whoseTurn(s, step.userIds ?? [], had) : step.userId ?? whoseTurn(s, step.userIds ?? []), u = s.users.find((x) => x.id === id); if (!u) return 'Nobody is there to take it'; const mine = (o: Opportunity) => o.contactId === c.id && o.status === 'open';
          set((x) => ({ prefs: noted(x, c.id, u.id), contacts: replace(x.contacts, c.id, { ownerId: u.id }), conversations: x.conversations.map((v) => (v.contactId === c.id ? { ...v, assignedTo: u.id } : v)), opportunities: x.opportunities.map((o) => (mine(o) ? { ...o, ownerId: u.id } : o)) })); on('contact', c); return `${step.what === 'next' ? 'Goes on' : 'Goes'} to ${u.name}`;
        }
        if (!person) return `Nobody called ${text}`; { const g = givenTo(s, c.id), u = g !== person.id && Date.now() - +new Date(c.createdAt) < 36e5 ? s.users.find((x) => x.id === g) : undefined; if (u) return `Stays with ${u.name}, who got it by the rule for new ones`; }
        s.updateContact(c.id, { ownerId: person.id }); set((x) => ({ conversations: x.conversations.map((v) => (v.contactId === c.id ? { ...v, assignedTo: person.id } : v)) })); on('contact', c); return `Goes to ${person.name}`;
      case 'tag': { const l = text.split(/\s*,\s*/).filter(Boolean); if (!l.length) return 'No tag is chosen yet'; l.forEach((x) => get().addTagToContacts([c.id], x)); on('contact', c); return `Tag "${l.join('", "')}"`; }
      case 'untag': { const l = text.split(/\s*,\s*/).filter(Boolean), has = l.filter((x) => c.tags.some((y) => same(x, y))); has.forEach((x) => get().removeTagFromContacts([c.id], x)); on('contact', c); return has.length ? `Took off "${has.join('", "')}"` : `Nothing to take off, "${l.join('", "')}" isn't on the card`; }
      case 'note': s.addContactNote(c.id, text); on('contact', c); return text;
      case 'deal.add': { const p = s.pipelines.find((x) => same(x.name, step.what)) ?? s.pipelines[0], o = s.addOpportunity({ name: `${`${c.firstName} ${c.lastName}`.trim()}${text ? `, ${text}` : ''}`, contactId: c.id, pipelineId: p.id, stageId: (p.stages.find((x) => same(x.name, step.set?.Stage)) ?? p.stages[0]).id, source: c.source, ownerId: givenTo(s, c.id), monetaryValue: num(step.set?.Value) || Number(r.vars?.worth) || s.products.find((x) => text && x.price && !/\bper (hour|day|month)\b|\ba (day|month)\b/i.test(x.about ?? '') && text.toLowerCase().includes(x.name.toLowerCase()))?.price }); on('opportunity', o); if (step.set?.Status && step.set.Status !== 'open') s.updateOpportunity(o.id, { status: step.set.Status as Opportunity['status'] }); return `${o.name}${step.set?.Stage ? `, in ${step.set.Stage}` : ''}${step.set?.Value ? `, ${usd(o.monetaryValue)}` : ''}`; }
      case 'deal.move': {
        const stage = (id: ID) => s.pipelines.find((p) => p.id === id)?.stages.find((x) => same(x.name, text) || x.name.toLowerCase().includes(text.toLowerCase())), set1 = step.set ?? {}, more = !!(set1.Status || set1.Value || set1.Name), did: string[] = [];
        const open1 = s.opportunities.filter((x) => (r.ref?.kind === 'opportunity' ? x.id === r.ref.id : x.contactId === c.id && x.status === 'open')), o = text ? open1.find((x) => stage(x.pipelineId)) ?? (more ? open1[0] : undefined) : open1[0], to = o && text ? stage(o.pipelineId) : undefined; if (!o || (!to && !more)) return 'No deal to move';
        if (to) { s.moveOpportunity(o.id, to.id); did.push(`To ${to.name}`); }
        if (more) { const worth = num(set1.Value), called = set1.Name && fill(set1.Name, r, c); s.updateOpportunity(o.id, { ...(worth ? { monetaryValue: worth } : {}), ...(set1.Status ? { status: set1.Status as Opportunity['status'] } : {}), ...(called ? { name: called } : {}) }); if (called) did.push(`called ${called}`); if (worth) did.push(`worth ${usd(worth)}`); if (set1.Status) did.push(set1.Status); }
        on('opportunity', o); const all = did.join(', '); return all[0].toUpperCase() + all.slice(1);
      }
      case 'ticket': {
        // what he wrote on WhatsApp has opened one already, or opens one in a moment: it's the same, with a better name
        const way = wroteOn(r) === 'whatsapp' ? 'whatsapp' as const : undefined, his = way && s.tickets.find((x) => x.contactId === c.id && x.channel === way && +new Date(x.createdAt) >= +new Date(r.startedAt) - 5000); if (his) { s.updateTicket(his.id, { title: text || his.title }); on('ticket', his); return `${his.number}, ${text || his.title}`; }
        const t = s.addTicket({ ...(way ? { channel: way } : {}), title: text || `${c.firstName} ${c.lastName}`, contactId: c.id }); on('ticket', t); return `${t.number}, ${t.title}`; }
      case 'ai': s.write(c.id, s.answerFor(c.id) ?? `Hi ${c.firstName}, thanks for writing. Somebody gets back to you today.`, { auto: 'AI', draft: true }); return 'Wrote an answer, waits for you';
      case 'draft': { const to = step.who ? whom(step.who, c, r)[0] : c; if (!to) return 'Nobody to write to'; const his = new Set(s.conversations.filter((v) => v.contactId === to.id).map((v) => v.id)); s.messages.filter((m) => m.draft && m.auto === auto && his.has(m.conversationId)).forEach((m) => s.dropDraft(m.id)); const ch = step.who ? 'email' as const : wroteOn(r) || ('email' as const), words = fill(step.text ?? '', r, to); /* he wrote a text, he gets a text */ on('message', s.write(to.id, ch === 'email' ? words : helloOnce(to.id, words), { auto, draft: true, channel: ch, subject: ch === 'email' ? s.account.name : undefined })); return `To ${`${to.firstName} ${to.lastName}`.trim()}: waits for you to press Send`; }
      case 'appointment': {
        if (/^cancel\b/i.test(text)) { const his = s.appointments.find((x) => x.id === r.vars?.booked) ?? s.appointments.filter((x) => x.contactId === c.id && x.status === 'confirmed' && +new Date(x.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime))[0]; if (!his || his.status === 'cancelled') return 'Nothing to cancel'; s.updateAppointment(his.id, { status: 'cancelled' }); on('appointment', his); /* whoever takes his place gets this hour, with the same person */ if (!r.vars?.free) patchRun(r.id, { vars: { ...r.vars, free: String(+new Date(his.startTime)), freeOf: his.userId ?? '' } }); return `Cancelled: ${his.title}, ${spoken(his.startTime)}`; }
        const [, day, what] = text.match(/^(.*?), for (.+)$/) ?? [undefined, text] /* "New units, for {service}": on that calendar, called what it's about */, today = /,?\s*\b(today|now|right away)$/i.test(day!), name = day!.replace(/,?\s*\b(today|now|right away)$/i, ''), soon = today ? soonest() : undefined, cal = s.calendars.find((x) => name && x.name.toLowerCase().includes(name.toLowerCase())) ?? s.calendars[0], hole = r.vars?.taken && Number(r.vars.free) > Date.now(), said = Number(hole ? r.vars!.free : r.vars?.time), t = soon ?? (said > Date.now()) ? soon ?? said : s.freeTimes(cal?.id, 8).find((x) => x > Date.now() + 1.1 * DAY) ?? s.freeTimes(cal?.id, 1)[0]; if (!t || !cal) return 'No free time';
        const goes = s.users.find((u) => u.field && allSteps(w.steps).some((x) => `${x.label} ${x.text ?? ''}`.includes(u.name.split(' ')[0]))); /* "Yossi is with you": then it stands on Yossi's calendar */
        const a = s.addAppointment({ ...(hole && r.vars?.freeOf ? { userId: r.vars.freeOf } : goes ? { userId: goes.id } : {}), calendarId: cal.id, contactId: c.id, title: what || name || cal.name, startTime: new Date(t).toISOString(), endTime: new Date(t + 45 * MIN).toISOString(), location: c.street ? `${c.street}, ${c.town}` : undefined }); on('appointment', a); patchRun(r.id, { vars: { ...r.vars, booked: a.id } }); /* what this one says from here on is about this time, not about another one he has */ return `${a.title}, ${spoken(t)}`;
      }
      case 'list': {
        const l = listCalled(step.list);
        if (l && step.add) { const v: Record<ID, string | number | boolean> = {}; l.fields.forEach((f) => { const how = Object.entries(step.set ?? {}).find(([k]) => same(k, f.name))?.[1]; if (how !== undefined) { const to = fill(how, r, c); v[f.id] = to === 'today' ? nowIso() : f.type === 'number' || f.type === 'money' ? Number(to) || 0 : to; } else if (f.type === 'customer') v[f.id] = c.id; }); const made = s.addRow(l.id, v); on('row', made); return `New in ${l.many}: ${Object.values(step.set ?? {}).slice(0, 2).map((x) => fill(x, r, c)).join(', ')}`; }
        const row = l && lineOf(l, c, r); if (l && !row && step.what === 'or new') { const v: Record<ID, string | number | boolean> = {}; l.fields.forEach((f) => { const how = Object.entries(step.set ?? {}).find(([k]) => same(k, f.name))?.[1]; if (how !== undefined) v[f.id] = fill(how, r, c).replace(/^[=+]\s*/, ''); else if (f.type === 'customer') v[f.id] = c.id; }); const made = s.addRow(l.id, v); on('row', made); return `New on ${l.many}: ${Object.values(step.set ?? {}).slice(0, 2).map((x) => fill(x, r, c).replace(/^[=+]\s*/, '')).join(', ') || c.lastName}`; }
        if (!l || !row) return step.list ? `Not on ${step.list}` : 'No list is chosen yet'; const did: string[] = [], values: Record<ID, string | number | boolean> = {};
        for (const [name, how] of Object.entries(step.set ?? {})) {
          const f = l.fields.find((x) => same(x.name, name)); if (!f) continue; const old = row.values[f.id], to = fill(how, r, c), num = to.match(/^([+-])\s*(\d+(?:\.\d+)?)$/);
          if (num) values[f.id] = Math.max(0, Number(old || 0) + Number(num[2]) * (num[1] === '-' ? -1 : 1)); else if (/^[+-]/.test(to)) { const names = String(old ?? '').split(/,\s*/).filter((x) => x && !same(x, to.slice(1))); values[f.id] = (to[0] === '+' ? [...names, to.slice(1).trim()] : names).join(', '); } else values[f.id] = to.replace(/^=\s*/, '');
          did.push(num ? `${f.name} ${old} \u2192 ${values[f.id]}` : /^[+-]/.test(to) ? `${to.slice(1).trim()} is ${to[0] === '+' ? 'on' : 'off'}` : `${f.name}: ${values[f.id]}`);
        }
        s.updateRow(l.id, row.id, values); on('row', row); return did.join(', ');
      }
      case 'crowd': {
        // "ask who can", without words of its own: asked the way this business asks, and first he comes off the list
        const own = !text && !step.then ? s.workflows.map((x) => allSteps(x.steps)).find((l) => l.some((x) => x.kind === 'crowd' && x.text)) : undefined, mine = own?.find((x) => x.kind === 'crowd'); if (own && mine) { own.slice(0, own.indexOf(mine)).filter((x) => x.kind === 'list').forEach((x) => act(x, r, w, c)); return act({ ...mine, id: step.id, max: step.max ?? mine.max, ...(step.who ? { who: step.who } : {}) }, get().runs.find((x) => x.id === r.id) ?? r, w, c); }
        const l = s.lists.find((x) => lineOf(x, c, r) && x.fields.some((f) => f.type === 'date')), row = l && lineOf(l, c, r), to = whom(step.who ?? (trade.whoFits?.(c.id, Object.values(r.rows ?? {})).length ? 'Who fits' : 'Tag: free'), c, r).filter((x) => !x.dnd).slice(0, step.max ?? 8); if (!to.length) return 'Nobody is free';
        const crowd = { id: newId('crowd'), runId: r.id, by: w.name, stepId: step.id, contactId: c.id, text: fill((step.text || ASK).replace(/\{first\}/g, '\u0001'), r, c).replace(/\u0001/g, '{first}') /* the name is another one for each of them */, at: nowIso(), asked: to.map((x) => x.id), then: step.then, others: step.others, ...(l && row ? { rowRef: { listId: l.id, rowId: row.id } } : {}) }; set((x) => ({ crowds: [crowd, ...x.crowds] }));
        to.forEach((x) => s.write(x.id, fill(step.text || ASK, r, x), { channel: 'sms', auto, ref: { kind: 'crowd', id: crowd.id } })); on('crowd', crowd); return `${to.length} asked: ${to.map((x) => x.firstName || x.lastName).join(', ')}`;
      }
      default: { const f = ACTS[step.kind as keyof typeof ACTS]; return f ? f({ s, set, get, step, text, what: fill(step.what ?? '', r, c), run: r, w, c, person: step.userId ? person : undefined, on, give: (v) => { if (r.id) patchRun(r.id, { vars: { ...get().runs.find((x) => x.id === r.id)?.vars, result: v } }); } }) : ''; }
    }
  }
  /** Not new: he wrote before, or we wrote to him first. */
  const spoke = (l: Message[]) => { const now = l.map((m) => m.direction).lastIndexOf('inbound'); return now > 0; };
  /** Were we there in the last six weeks? On the calendar, or on a list of his with a day ("What we did"). */
  const wasThere = (id: ID) => { const s = get(), late = (v: unknown) => { const t = +new Date(String(v)); return t < Date.now() && t > Date.now() - 45 * DAY; }; return s.appointments.some((a) => a.contactId === id && a.status !== 'cancelled' && a.status !== 'no_show' && late(a.startTime)) || s.lists.some((l) => { const who = l.fields.find((f) => f.type === 'customer')?.id, day = l.fields.find((f) => f.type === 'date')?.id; return !!who && !!day && l.rows.some((x) => x.values[who] === id && late(x.values[day])); }); };
  /** Its filters: what has to be so for him. */
  function passes(t: Trigger, x: Happening): boolean {
    const c = t.filters?.length ? get().contacts.find((y) => y.id === x.contactId) : undefined; if (!t.filters?.length) return true; if (!c) return false;
    const r: Run = { id: '', workflowId: '', contactId: x.contactId, startedAt: nowIso(), left: [], at: 0, log: [], ref: x.ref, vars: x.vars }, is = (f: Cond) => holds(f, { id: '', kind: 'if', label: '' }, r, c); return t.any ? t.filters.some(is) : t.filters.every(is);
  }
  /** "Wrote" can be narrowed: to words that stand in it, and to somebody new. */
  function fits(t: Trigger, x: Happening): boolean {
    const s = get(); if (!passes(t, x)) return false; if (t.kind === 'score' && t.only) { const n = Number(t.only.replace(/\D/g, '')); return Number(x.vars?.from ?? 0) <= n && Number(x.vars?.to ?? 0) > n; } if (t.closed && isOpen(Date.now(), s.account.hours ?? OPEN)) return false; if (t.kind === 'ticket.created' && /after a visit/i.test(t.only ?? '')) return wasThere(x.contactId); if (t.fresh) { const his = new Set(s.conversations.filter((v) => v.contactId === x.contactId).map((v) => v.id)); if (s.opportunities.some((o) => o.contactId === x.contactId && o.status === 'open') || spoke(s.messages.filter((m) => his.has(m.conversationId) && m.channel !== 'call'))) return false; } if (!t.says) return true;
    // "A customer asks for a change" isn't the plumber who writes that he can move the sink
    if (t.kind === 'message.in' && /^an? (customer|client|tenant|buyer)\b/i.test(t.label) && /^(sub|supplier|worker|maker|parts store|partner)$/i.test(String(s.contacts.find((c) => c.id === x.contactId)?.customFields.type ?? ''))) return false;
    const flat = (v: string) => v.toLowerCase().replace(/[\u2018\u2019]/g, "'"), said = flat(`${x.vars?.said ?? ''} ${x.vars?.service ?? ''}`); return t.says.split(/,\s*/).some((k) => k && said.includes(flat(k)));
  }
  /** Things that fall due by the clock alone, between two moments. */
  /** The moment that's being done, when time went by in one go. */
  let atNow = 0;
  /** "Allow re-entry" is off and he went through already. With an appointment or an invoice he comes in again all the same, like in the real one. */
  const beenIn = (w: Workflow, id: ID) => (!!w.oneDeal && !!w.triggers?.some((t) => t.kind.startsWith('deal')) && get().runs.some((r) => r.workflowId === w.id && r.contactId === id && !r.rush)) || !!w.once && !w.triggers?.some((t) => /^(appointment|invoice)/.test(t.kind)) && get().runs.some((r) => r.workflowId === w.id && r.contactId === id && !r.rush);
  /** Unless it rests then. */
  const begin = (w: Workflow, x: Happening, t?: Trigger) => { if (t && !passes(t, x)) return; if (!resting(get(), w.id, atNow || Date.now()) && !beenIn(w, x.contactId)) start(w, { ...x, from: x.from ?? (t ? t.name || t.label : undefined) }); };
  function* clocked(from: number, to: number): Generator<{ at: number; run: () => void }> {
    yield* repeatsDue(get, from, to); yield* notesDue(get, set, from, to);
    const s = get(), on = s.workflows.filter((w) => w.status === 'published'), before = on.flatMap((w) => (w.triggers ?? []).filter((t) => t.kind === 'appointment.before').map((t) => ({ w, t, m: t.minutes ?? 1440 })));
    const inside = (t: number) => t > from && t <= to;
    for (const a of s.appointments) {
      if (a.status !== 'confirmed' || a.blocked) continue; const st = +new Date(a.startTime), en = +new Date(a.endTime);
      for (const { w, m, t } of before) { const due = remindAt(st, m, w.hours ?? s.account.hours ?? OPEN); if (inside(due) && (!a.createdAt || +new Date(a.createdAt) < due)) yield { at: due, run: () => { begin(w, { contactId: a.contactId, ref: { kind: 'appointment', id: a.id }, vars: { when: spoken(a.startTime), service: a.title } }, t); } }; }
      if (inside(en)) yield { at: en, run: () => get().updateAppointment(a.id, { status: 'showed' }) };
    }
    for (const v of s.invoices) if (v.late && !v.lateFee && (v.status === 'sent' || v.status === 'overdue') && inside(lateAt(v))) yield { at: lateAt(v), run: () => get().chargeLate(v.id) };
    for (const v of s.invoices) if (v.status === 'sent' && v.total > 0 && inside(+new Date(v.dueAt))) yield { at: +new Date(v.dueAt), run: () => { set((x) => ({ invoices: replace(x.invoices, v.id, { status: 'overdue' }) })); get().emit('invoice.overdue', { contactId: v.contactId, ref: { kind: 'invoice', id: v.id }, vars: { amount: usd(v.total) } }); } };
    for (const w of on) for (const t of w.triggers ?? []) {
      if (t.kind === 'invoice.overdue' && t.minutes) for (const v of s.invoices) { const at = +new Date(v.dueAt) + t.minutes * MIN; if ((v.status === 'sent' || v.status === 'overdue') && inside(at)) yield { at, run: () => { if (get().invoices.find((x) => x.id === v.id)?.status !== 'paid') begin(w, { contactId: v.contactId, ref: { kind: 'invoice', id: v.id }, vars: { amount: usd(v.total) } }, t); } }; }
      if (t.kind === 'birthday') for (const c of s.contacts) { const b = new Date(String(c.customFields.Birthday ?? '')), at = +new Date(new Date(to).getFullYear(), b.getMonth(), b.getDate(), 10) - (t.minutes ?? 0) * MIN; if (at && inside(at)) yield { at, run: () => { begin(w, { contactId: c.id }, t); } }; }
      if (t.kind === 'deal.still') for (const o of s.opportunities) { if (t.only && !s.pipelines.some((p) => p.stages.some((x) => x.id === o.stageId && same(x.name, t.only!)))) continue; const at = +new Date(o.updatedAt) + (t.minutes ?? 10080) * MIN; if (o.status === 'open' && inside(at)) yield { at, run: () => { begin(w, { contactId: o.contactId, ref: { kind: 'opportunity', id: o.id } }, t); } }; }
      if (t.kind === 'list.date') for (const l of s.lists) for (const f of l.fields.filter((x) => x.type === 'date' && (!t.only || same(x.name, t.only)))) for (const r of l.rows) { const at = +new Date(String(r.values[f.id])) - (t.minutes ?? 30 * 1440) * MIN, who = l.fields.find((x) => x.type === 'customer'); if (at && inside(at) && who && r.values[who.id]) yield { at, run: () => { begin(w, { contactId: String(r.values[who.id]), ref: { kind: 'row', id: r.id }, vars: { when: new Date(String(r.values[f.id])).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) } }, t); } }; }
    }
    // the rest of what comes by the clock: every Thursday, a task that's due, a customer nobody answered
    for (const w of on) for (const t of w.triggers ?? []) {
      if (t.kind === 'clock') for (let d = new Date(from).setHours(0, 0, 0, 0); d <= to; d = new Date(d).setDate(new Date(d).getDate() + 1)) { const day = new Date(d).getDay(), at = d + (t.minutes ?? 540) * MIN, right = !t.only || t.only === 'day' ? day !== 6 : t.only.startsWith('year:') ? (() => { const [mo, da] = t.only!.slice(5).split('-').map(Number), x = new Date(new Date(d).getFullYear(), mo - 1, da); if (x.getDay() === 6) x.setDate(x.getDate() + 1); return x.toDateString() === new Date(d).toDateString(); })() : t.only === 'month' ? new Date(d).getDate() === (new Date(new Date(d).setDate(1)).getDay() === 6 ? 2 : 1) : new Date(d).toLocaleDateString('en-US', { weekday: 'long' }) === t.only; if (right && inside(at)) yield { at, run: () => { const l = t.who ? folks(get(), t.who) : get().contacts.slice(0, 1); l.forEach((c) => begin(w, { contactId: c.id, vars: t.who ? undefined : { alone: 'yes' } }, t)); } }; }
      if (t.kind === 'task.due') for (const x of s.tasks) if (x.contactId && x.status === 'open' && inside(+new Date(x.dueDate))) yield { at: +new Date(x.dueDate), run: () => { if (get().tasks.find((y) => y.id === x.id)?.status === 'open') begin(w, { contactId: x.contactId!, ref: { kind: 'task', id: x.id }, vars: { service: x.title } }, t); } };
      if (t.kind === 'coupon.over' && !t.only) for (const x of s.coupons) if (x.ends && inside(+new Date(x.ends))) for (const v of s.invoices.filter((y) => y.coupon === x.id)) yield { at: +new Date(x.ends), run: () => { begin(w, { contactId: v.contactId }, t); } };
      if (t.kind === 'ticket.late') for (const x of s.tickets) if (x.contactId && x.dueAt && x.stage !== 'resolved' && x.stage !== 'archived') { const at = +new Date(x.dueAt) - (t.only === 'soon' ? HOUR : 0); if (inside(at)) yield { at, run: () => { const now = get().tickets.find((y) => y.id === x.id); if (now && now.stage !== 'resolved' && now.stage !== 'archived') begin(w, { contactId: x.contactId!, ref: { kind: 'ticket', id: x.id } }, t); } }; }
      if (t.kind === 'chat.waits') for (const v of s.conversations) { const l = s.messages.filter((m) => m.conversationId === v.id && !m.event && !m.draft), z = l[l.length - 1], at = z ? +new Date(z.createdAt) + (t.minutes ?? 60) * MIN : 0; if (z?.direction === 'inbound' && z.channel !== 'call' && inside(at)) yield { at, run: () => { const n = get().messages.filter((m) => m.conversationId === v.id && !m.event && !m.draft); if (n[n.length - 1]?.id === z.id) begin(w, { contactId: v.contactId, ref: { kind: 'conversation', id: v.id }, vars: { said: z.body } }, t); } }; }
    }
    for (const l of s.lists) if (l.tell) for (const r of l.rows) { const at = +new Date(String(r.values[l.tell.fieldId])) - l.tell.days * DAY, tell = l.tell, id = whose(s, l, r); if (at && inside(at)) yield { at, run: () => { const c = get().contacts.find((x) => x.id === id), words = tellWords(get(), l, r); if (!words) return; if (tell.to === 'customer' && c) { /* the way he writes himself, not the way the last bill went out */ const v = new Set(get().conversations.filter((x) => x.contactId === c.id).map((x) => x.id)), his = get().messages.filter((m) => v.has(m.conversationId) && m.direction === 'inbound' && m.channel !== 'call' && !m.event).pop()?.channel; get().write(c.id, words, { auto: l.many, channel: his ?? 'sms' }); } else get().tell({ type: 'task', title: l.many, body: words, link: `/lists/${l.id}` }); } }; }
    yield* sequenceDue(s, from, to);
    yield* mailingDue(get, set, from, to);
    yield* postsDue(get, set, from, to);
    yield* reviewsDue(get, set, from, to);
    yield* learningDue(get, set, from, to);
    yield* adsDue(get, set, from, to);
    yield* eventsDue(get, set, from, to);
    yield* findingDue(get, from, to);
    yield* boardsDue(get, from, to);
    for (const c of s.campaigns) if (c.status === 'scheduled' && c.sendAt && inside(+new Date(c.sendAt))) yield { at: +new Date(c.sendAt), run: () => { get().sendCampaign(c.id); } };
  }

  /** What somebody could have written, so that this one starts. */
  const sample = (w: Workflow): string => { const t = w.triggers?.[0], word = t?.says?.split(/,\s*/)[0], asks = get().plan.asks; if (t?.kind === 'message.in' && w.show?.words) return w.show.words; if (asks && w.steps?.some((x) => x.kind === 'deal.add')) return asks; const own = SAMPLES[word ?? '']; if (own) return own; if (word && /^(?:need|looking|price|help|want\w*|how much|interested)$/.test(word)) { const p = get().products.find((x) => x.price > 0); if (asks || p) return asks ?? `Hi, how much is ${low(p!.name)}?`; } if (word && word.split(' ').length > 2) return `Hi, ${/^(?:is|do|does|can|could|what|when|where|how|are)\b/.test(word) ? `${word}?` : `${word}.`}`; return !word ? 'Hi, can somebody help me today?' : word === 'price' ? 'Hi, what\'s the price?' : /^(not|un|up|ang)/.test(word) ? `Hi, I'm ${word} with how it went.` : `Hi, I have a question about ${word}.`; };
  /** What a try is about: the customer's own bill, appointment or deal, as if it had just happened. */
  function about(w: Workflow, contactId: ID): Pick<Happening, 'ref' | 'vars'> {
    const s = get(), kind = w.triggers?.[0]?.kind ?? '', mine = <T extends { contactId: ID }>(l: T[]) => l.filter((x) => x.contactId === contactId), price = s.products.find((p) => p.price > 0)?.price ?? 100;
    if (kind.startsWith('invoice')) { const v = mine(s.invoices).find((x) => x.status === 'overdue' || x.status === 'sent') ?? mine(s.invoices)[0]; return { ref: v && { kind: 'invoice', id: v.id }, vars: { amount: usd(v?.total ?? price) } }; }
    if (kind.startsWith('estimate')) { const e = mine(s.estimates)[0]; return { ref: e && { kind: 'estimate', id: e.id }, vars: { amount: usd(e?.total ?? price) } }; }
    if (kind.startsWith('appointment') || kind.startsWith('visit')) { const l = mine(s.appointments), a = l.find((x) => +new Date(x.startTime) > Date.now() && x.status === 'confirmed') ?? l[0]; return a ? { ref: { kind: 'appointment', id: a.id }, vars: { when: spoken(a.startTime), service: a.title } } : { vars: { when: spoken(nextOpen(Date.now() + DAY, OPEN)), service: s.calendars[0]?.name ?? '' } }; }
    if (kind === 'review.received') { const t = w.triggers![0], fits = (x: { rating: number }) => !t.only || String(x.rating) === t.only, v = s.reviews.find((x) => x.contactId === contactId && fits(x)) ?? s.reviews.find(fits) ?? s.reviews[0]; return { ref: v && { kind: 'review', id: v.id } }; }
    if (kind === 'message.in') return { vars: { said: sample(w) } };
    if (kind === 'job.status') { const l = mine(s.jobs), j = l.find((x) => x.lines.some((y) => y.rate > 0)) ?? l[0]; if (j) return { ref: { kind: 'job', id: j.id }, vars: { service: j.title } }; }
    if (kind === 'list.date') { const only = w.triggers![0].only; for (const l of s.lists) { const f = l.fields.find((x) => x.type === 'date' && (!only || same(x.name, only))), who = l.fields.find((x) => x.type === 'customer'), at = (r: { values: Record<string, unknown> }) => +new Date(String(r.values[f!.id])); if (!f || !who) continue; const own = l.rows.filter((r) => r.values[who.id] === contactId && at(r)).sort((a, b) => at(a) - at(b)), r = own.find((x) => at(x) > Date.now()) ?? own[0]; if (r) return { ref: { kind: 'row', id: r.id }, vars: { when: new Date(at(r)).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) } }; } return {}; }
    if (/^(order|subscription|coupon|refund|cart)/.test(kind)) { const v = mine(s.invoices).find((x) => x.order) ?? mine(s.invoices)[0]; return { ref: v && { kind: 'invoice', id: v.id }, vars: { amount: usd(v?.total ?? price) } }; }
    if (kind.startsWith('ticket')) { const t = s.tickets.find((x) => x.contactId === contactId); return { ref: t && { kind: 'ticket', id: t.id }, vars: { said: t?.title ?? '' } }; }
    if (kind === 'call.done' || kind === 'transcript') { const k = mine(s.calls)[0]; return { ref: k && { kind: 'call', id: k.id }, vars: { said: k?.lines?.filter((l) => l.who === 'caller').map((l) => l.text).join(' ') ?? k?.summary ?? '' } }; }
    if (kind.startsWith('task')) { const t = s.tasks.find((x) => x.contactId === contactId); return { ref: t && { kind: 'task', id: t.id }, vars: { service: t?.title ?? '' } }; }
    if (kind === 'clock' && !w.triggers![0].who) return { vars: { alone: 'yes' } };
    if (kind.startsWith('deal')) { const o = mine(s.opportunities)[0]; return { ref: o && { kind: 'opportunity', id: o.id } }; }
    return {};
  }
  /** What waits until something is so: is it? */
  function wake() { for (const r of get().runs) { const x = r.waitsAt && open(r) ? r.left[0] : undefined, c = x?.kind === 'wait' && x.test ? get().contacts.find((y) => y.id === r.contactId) : undefined; if (!x || !c || !test(x, r, c)) continue; patchRun(r.id, { at: Date.now() }); if (get().held !== r.id) go(r.id); } }
  let before: Partial<StoreState> | null = null;

  return {
    lastTick: Date.now(),
    held: null, onlyHeld: false,
    pace: { ms: 0 },
    setPace: (p) => set((s) => ({ pace: { ...s.pace, ...p } })),
    addWorkflow: (x) => {
      const steps = !x.steps ? [] : typeof x.steps === 'string' ? stepsFromWords(x.steps) : (x.steps as (Step | string)[]).map((s) => (typeof s === 'string' ? stepsFromWords([s])[0] : s)).filter(Boolean), triggers = x.triggers ?? (x.when ? [triggerFromWords(x.when)] : []);
      const w: Workflow = { id: newId('wf'), name: x.name, status: x.on ? 'published' : 'draft', enrolled: 0, activeEnrolled: 0, trigger: triggers[0]?.label ?? '', triggers, steps, stopOnReply: true, hours: x.hours === null ? undefined : x.hours ?? OPEN, show: x.show, createdAt: nowIso(), lastUpdatedAt: nowIso() };
      set((s) => ({ workflows: [w, ...s.workflows] })); return w;
    },
    updateWorkflow: (id, patch) => set((s) => ({ workflows: s.workflows.map((w) => (w.id === id ? { ...w, ...patch, id, trigger: patch.triggers ? patch.triggers[0]?.label ?? '' : patch.trigger ?? w.trigger, lastUpdatedAt: nowIso() } : w)) })),
    removeWorkflow: (id) => set((s) => ({ workflows: s.workflows.filter((w) => w.id !== id), runs: s.runs.filter((r) => r.workflowId !== id) })),
    copyWorkflow: (id) => { const w = get().workflows.find((x) => x.id === id); if (!w) return undefined; const c: Workflow = { ...w, id: newId('wf'), name: `${w.name}, copy`, status: 'draft', enrolled: 0, activeEnrolled: 0, steps: freshIds(w.steps ?? []), createdAt: nowIso(), lastUpdatedAt: nowIso() }; set((s) => ({ workflows: [c, ...s.workflows] })); return c; },
    switchWorkflow: (id, on) => { set((s) => ({ workflows: replace(s.workflows, id, { status: on ? 'published' : 'draft', lastUpdatedAt: nowIso() }) })); if (!on) get().runs.filter((r) => r.workflowId === id && open(r)).forEach((r) => finish(r, 'Switched off')); },
    addStep: (id, x, where = {}) => {
      const step: Step = typeof x === 'string' ? stepsFromWords([x])[0] ?? { id: newId('st'), kind: 'stop', label: STEP_LABEL.stop } : { ...x, id: x.id || newId('st') };
      if (where.inside && where.branch === 'no') where = { ...where, inside: lastWay(allSteps(get().workflows.find((w) => w.id === id)?.steps).find((s) => s.id === where.inside)) ?? where.inside };
      edit(id, (l) => { if (where.first && !where.inside) return [step, ...l]; const b = where.branch ?? 'yes'; if (where.inside) return mapSteps(l, (s) => (s.id === where.inside ? { ...s, [b]: where.first ? [step, ...(s[b] ?? [])] : [...(s[b] ?? []), step] } : s)); if (where.after && allSteps(l).some((s) => s.id === where.after)) return mapSteps(l, (s) => (s.id === where.after ? [s, step] : s)); return [...l, step]; }); return step;
    },
    copyStep: (id, stepId) => { const s = allSteps(get().workflows.find((w) => w.id === id)?.steps).find((x) => x.id === stepId); return s && get().addStep(id, freshIds([s])[0], { after: stepId }); },
    updateStep: (id, stepId, patch) => edit(id, (l) => mapSteps(l, (s) => (s.id === stepId ? { ...s, ...patch, id: stepId } : s))),
    removeStep: (id, stepId) => edit(id, (l) => mapSteps(l, (s) => (s.id === stepId ? null : s))),
    moveStep: (id, stepId, by) => { const swap = (l: Step[]): Step[] => { const i = l.findIndex((s) => s.id === stepId), j = i + by; if (i < 0) return l.map((s) => ({ ...s, ...(s.yes ? { yes: swap(s.yes) } : {}), ...(s.no ? { no: swap(s.no) } : {}) })); if (j < 0 || j >= l.length) return l; const n = [...l]; [n[i], n[j]] = [n[j], n[i]]; return n; }; edit(id, swap); },

    emit: (kind, x) => {
      if (kind === 'review.received') for (const r of get().runs) if (r.contactId === x.contactId && open(r) && r.waitsForReply && forReview(r)) { const v = get().reviews.find((y) => y.contactId === x.contactId); patchRun(r.id, { waitsForReply: false, left: r.left.slice(1), at: Date.now(), log: [...r.log, { at: nowIso(), step: 'Answer', did: v ? `${v.rating} stars: ${v.text.slice(0, 70)}` : 'A review' }] }); if (get().held !== r.id) go(r.id); }
      // "as soon as he books, jump here"
      for (const r of get().runs) if (r.contactId === x.contactId && open(r) && r.workflowId !== within) { const i = r.left.findIndex((y) => y.kind === 'goal' && y.what === kind && (!y.only || (!!x.only && same(y.only, x.only)))); if (i < 0) continue; patchRun(r.id, { waitsForReply: false, waitsAt: undefined, left: r.left.slice(i + 1), at: Date.now(), log: [...r.log, { at: nowIso(), step: 'Goal', did: 'It happened, so he jumps right here', id: r.left[i].id }] }); if (get().held !== r.id) go(r.id); }
      if (!get().contacts.some((c) => c.id === x.contactId)) return; if (kind === 'ticket.created' && within) return; // an automation opened it, so it's taken care of already
      // he answers what a rule just wrote him: that doesn't start the same rule over, whatever words are in it
      const said = kind === 'message.in' && x.ref ? get().messages.filter((m) => m.conversationId === x.ref!.id && m.direction === 'outbound' && !m.event && !m.draft).slice(-1)[0] : undefined, his = said?.auto && Date.now() - +new Date(said.createdAt) < 15 * 60_000 ? said.auto : undefined;
      for (const w of get().workflows) { if (/* the visitor writes himself: he gets an answer to every word (people/his.ts), only rules he made here go with it */ kind === 'message.in' && ownThing.newHis?.(x.contactId) && !isMade(w.id)) continue; if (w.status !== 'published' || (his && w.name === his) || resting(get(), w.id, atNow || Date.now())) continue; const t = w.triggers?.find((y) => y.kind === kind && !(kind === 'invoice.overdue' && y.minutes) && fits(y, x) && (!y.only || !x.only || same(y.only, x.only) || x.only.toLowerCase().includes(y.only.toLowerCase())) && itsBoard(get(), y, x)); if (!t || get().runs.some((r) => r.workflowId === w.id && r.contactId === x.contactId && open(r) && (!x.ref || !r.ref || r.ref.id === x.ref.id || x.ref.kind === 'call')) || beenIn(w, x.contactId)) continue; start(w, { ...x, from: t.name || t.label }); }
    },
    heard: (contactId, m) => {
      if (given.has(contactId)) return;
      const s = get(), waiting = s.runs.filter((r) => r.contactId === contactId && open(r));
      let forks = false; for (const r of waiting) { const w = s.workflows.find((x) => x.id === r.workflowId), fork = r.waitsForReply && goesOn(r.left); if (r.waitsForReply && forReview(r)) continue; /* it waits for his stars, not for a word */ forks ||= !!fork; if (r.waitsForReply && (!w?.stopOnReply || fork)) { patchRun(r.id, { vars: { ...r.vars, answer: m.body }, waitsForReply: false, left: r.left.slice(1), at: Date.now(), log: [...r.log, { at: nowIso(), step: 'Answer', did: m.body.slice(0, 80) }] }); if (s.held !== r.id) go(r.id); } else if (w?.stopOnReply && (r.log.some((l) => /text|email|whatsapp|review|link/i.test(l.step)) || r.waitsForReply)) { patchRun(r.id, { log: [...r.log, { at: nowIso(), step: 'Answer', did: m.body.slice(0, 80) }] }); finish(get().runs.find((x) => x.id === r.id)!, 'Customer answered'); } }
      { const s = get(), l = s.messages.filter((x) => x.conversationId === m.conversationId && x.direction === 'outbound' && !x.event && !x.draft), q = l[l.length - 1]; if (q && (q.ref?.kind === 'crowd' || q.auto === 'Who can?') && Date.now() - +new Date(q.createdAt) < 9e5) return; if (forks) { if (m.body.includes('?')) get().agentTurn(contactId, m); return; } /* he answered what a rule asked him, and that rule knows what to do with a yes and with a no. A question back that the rule says nothing to gets its answer all the same: agentTurn only speaks when nobody did meanwhile */ } // he answers "who can come?": the office picks, no agent and no other automation jumps in
      get().emit('message.in', { contactId, only: m.channel, ref: { kind: 'conversation', id: m.conversationId }, vars: { said: m.body } }); get().agentTurn(contactId, m);
    },
    pretend: (id, conds) => { const r = get().runs.find((x) => x.id === id); if (r) patchRun(id, { vars: { ...r.vars, sure: [...(r.vars?.sure ? [r.vars.sure] : []), ...conds.map((t) => `${t.not ? '-' : '+'}${keyOf(t)}`)].join('|') }, at: Date.now() }); },
    wouldSay: (id, contactId) => { const w = get().workflows.find((x) => x.id === id); return (w?.triggers?.[0]?.kind === 'message.in' && about(w, contactId).vars?.said) || ''; },
    tryWorkflow: (id, contactId, o) => { const w = get().workflows.find((x) => x.id === id); return w ? start(w, { contactId, from: o?.from ?? (o?.real ? 'Added by hand' : 'Test'), ...(o?.ref ? { ref: o.ref, vars: o.vars } : { ...about(w, contactId), ...(o?.vars ? { vars: { ...about(w, contactId).vars, ...o.vars } } : {}) }) }, !o?.real, o?.slow) : undefined; },
    keptOut: (id, contactId) => {
      const s = get(), w = s.workflows.find((x) => x.id === id), l = w?.triggers ?? []; if (!w || !l.length) return undefined; if (beenIn(w, contactId)) return 'Went through already, and re-entry is off';
      const x = { contactId, ...about(w, contactId) }; if (l.some((t) => passes(t, x))) return undefined; const c = s.contacts.find((y) => y.id === contactId), t = l[0]; return t.filters?.length && c ? `Doesn't fit the filters: ${t.filters.filter((f) => !holds(f, { id: '', kind: 'if', label: '' }, { id: '', workflowId: '', contactId, startedAt: nowIso(), left: [], at: 0, log: [], ref: x.ref, vars: x.vars }, c)).map((f) => testLabel(f)).join(t.any ? ' or ' : ' and ')}` : undefined;
    },
    stepSays: (step, contactId, workflowId) => {
      const s = get(), c = s.contacts.find((x) => x.id === contactId), w = s.workflows.find((x) => x.id === workflowId); if (!c) return ''; const r: Run = { id: '', workflowId: workflowId ?? '', contactId, startedAt: nowIso(), left: [], at: 0, log: [], ...(w ? about(w, contactId) : {}) }, sees1 = (x: Step) => { const l = sees(x, r, c); return l ? ` ${l}.` : ''; };
      if (step.kind === 'if') { for (let x: Step | undefined = step, i = 1; x; i++) { if (test(x, r, c)) return `Goes the way of "${x.way || (step.no?.[0]?.elseIf ? `Branch ${i}` : 'Yes')}".${sees1(x)}`; const n: Step | undefined = x.no?.length === 1 && x.no[0].elseIf ? x.no[0] : undefined; if (!n) return `Goes the way of "${x.other || (i > 1 ? 'None' : 'No')}".${sees1(step)}`; x = n; } return ''; }
      if (step.kind === 'wait' && step.test) return test(step, r, c) ? `It is so already, so it goes right on.${sees1(step)}` : `Waits until it is so.${sees1(step)}`;
      const mins = step.minutes ?? 1440, a = step.before || step.after ? comes(r, c) : undefined; if ((step.before || step.after) && !a) return 'Nothing on the calendar, so it goes right on.'; const t = step.until ? +new Date(step.until) : step.after ? +new Date(a!.endTime) + mins * MIN : step.before ? remindAt(+new Date(a!.startTime), mins, w?.hours ?? s.account.hours ?? OPEN) : nextOpen(Date.now() + mins * MIN, mins < 360 && !w?.hours ? ANY : w?.hours ?? s.account.hours ?? OPEN), due = inTime(step, t);
      return due <= Date.now() ? 'That time is over, so it goes right on.' : step.kind === 'wait.reply' ? `Waits for an answer, at most until ${spoken(due)}.` : `Waits until ${spoken(due)}.`;
    },
    hurryRun: (id) => { const r0 = get().runs.find((x) => x.id === id), w = get().workflows.find((x) => x.id === r0?.workflowId); if (!r0 || !open(r0)) return; const r = w ? caughtUp(w, r0) : r0; const waits = r.waitsForReply || r.waitsAt; patchRun(id, { at: Date.now(), waitsForReply: false, waitsAt: undefined, ...(waits ? { left: r.left.slice(1) } : {}), log: [...r.log, { at: nowIso(), step: 'Moved to the next step', did: 'By hand, before the time was up' }] }); go(id); },
    stepRun: (id) => { one(id); },
    letGo: () => { const r = get().runs.find((x) => x.id === get().held); if (r && open(r)) finish(r, 'Test closed'); set({ held: null }); },
    sampleFor: (w) => sample(w),
    wordsFor: (contactId, words, workflowId) => { const s = get(), c = s.contacts.find((x) => x.id === contactId), w = s.workflows.find((x) => x.id === workflowId); return c ? fill(words, { contactId, ...(w ? about(w, contactId) : {}) } as Run, c) : words; },
    runSteps: (steps, x) => {
      const w: Workflow = { id: '', name: x.name, status: 'published', enrolled: 0, trigger: '', steps };
      steps.forEach((step) => { const c = get().contacts.find((y) => y.id === x.contactId); if (c) act(step, { id: '', workflowId: '', contactId: c.id, startedAt: nowIso(), left: [], at: 0, log: [], ref: x.ref, vars: x.vars }, w, c); });
    },
    stopRun: (id, why) => { const r = get().runs.find((x) => x.id === id); if (r && open(r)) finish(r, why ?? 'Stopped by hand'); },
    tick: () => {
      wake(); if (get().onlyHeld) return; const now = Date.now(), from = get().lastTick; if (now < from) { set({ lastTick: now }); return; }
      const due = now > from ? [...clocked(from, now)].sort((a, b) => a.at - b.at) : []; if (now > from) (get() as { lastTick: number }).lastTick = now; /* on purpose without set: a second going by is no reason to draw anything again */ due.forEach((d) => { atNow = d.at; try { d.run(); } finally { atNow = 0; } });
      get().runs.filter((r) => open(r) && r.at <= now && r.id !== get().held && !busy.has(r.id)).sort((a, b) => a.at - b.at).forEach((r) => go(r.id));
    },
    nextDue: () => {
      const now = Date.now(), runs = get().runs.filter((r) => open(r) && r.id !== get().held && !busy.has(r.id) && r.at < now + 1000 * DAY).map((r) => r.at), later = [...clocked(Math.max(now, get().lastTick), now + 120 * DAY)].map((d) => d.at), all = [...runs, ...later]; return all.length ? Math.max(now, Math.min(...all)) : undefined;
    },
    goAhead: (to, alone) => { const s = get(); if (!s.clock || !before) before = Object.fromEntries([...MOVES, 'plan' as const].map((k) => [k, s[k]])); if (!alone) { s.moveClock(overRest(to)); return; } setClock(overRest(to)); set({ clock: clockOffset(), lastTick: Date.now(), onlyHeld: true }); },
    backToNow: (keep = []) => {
      const s = get(), was = before; before = null; if (!s.clock) return;
      if (was?.plan === s.plan) { const runs = [...s.runs.filter((r) => keep.includes(r.id)), ...was.runs!.filter((r) => !keep.includes(r.id))]; set({ ...was, runs, workflows: s.workflows.map((w) => ({ ...w, activeEnrolled: runs.filter((r) => r.workflowId === w.id && open(r)).length })), held: null }); }
      get().moveClock();
    },
  };
};

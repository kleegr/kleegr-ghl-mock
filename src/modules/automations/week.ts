/** A week goes by: the clock runs from one due moment to the next, and what the automations do is shown, day by day. */
import { create } from 'zustand';
import { addDays, dayKey, isOpen, MIN, nextOpen, OPEN, overRest, startOfDay } from '@/data/hours';
import { ANY_HOUR as WEEKDAYS } from './hours';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { hush, rest } from './play';
import { answerTo, weekEvents, type Event } from './weekPlan';
import { wentOut } from './words';

export interface WeekLine { id: string; at: number; who?: ID; text: string; /** came = the customer did it, out = went out by itself, team = lands with his people, quiet = waits because it's closed. */ kind: 'came' | 'out' | 'team' | 'quiet'; by?: string; step?: string; /** Counts, but nobody waits for it: enough stood there that day. */ quick?: true }
export interface Week {
  /** One automation, or null for all that are on. */
  workflowId: ID | null;
  from: number; to: number;
  /** The clock as it's shown. */
  now: number;
  state: 'going' | 'stopped' | 'over';
  lines: WeekLine[];
  /** How many came up between Friday afternoon and Sunday morning and waited. */
  held: number;
}
export const useWeek = create<{ week: Week | null }>(() => ({ week: null }));
const store = () => useStore.getState(), get = () => useWeek.getState().week;
const patch = (p: Partial<Week>) => { const w = get(); if (w) useWeek.setState({ week: { ...w, ...p } }); };

let turn = 0, line = 0, held = 0, events: Event[] = [], waiting: Event[] = [], seen = new Map<ID, number>(), stopped = new Set<ID>(), answers = 0;

/** The AI in the chats takes a few seconds to answer. In a week that runs by, that would land days later, so it stays out of it. */
const alone = (f: () => string) => { const { chatAgents } = store(); useStore.setState({ chatAgents: [] }); try { return f(); } finally { useStore.setState({ chatAgents }); } };
/** Nothing went out: he doesn't want messages, or was asked for a review already. */
const STAYED = /left out$|not twice$|^No /;
/** Reads out of the runs what's new since the last look. */
function news(week: Week): WeekLine[] {
  const s = store(), out: WeekLine[] = [];
  for (const r of s.runs) {
    const w = s.workflows.find((x) => x.id === r.workflowId), from = seen.get(r.id) ?? 0; if (!w || (week.workflowId && w.id !== week.workflowId) || r.log.length === from) continue; seen.set(r.id, r.log.length);
    for (const l of r.log.slice(from)) {
      const base = { id: `l${++line}`, at: +new Date(l.at), who: r.contactId, by: w.name, step: l.step };
      // from Friday afternoon to Sunday nothing is shown: it only counts what waited
      if (l.step === 'Quiet time') { if (isOpen(+new Date(l.at), WEEKDAYS)) out.push({ ...base, kind: 'quiet', text: l.did }); else held++; }
      else if (wentOut(l.step) && STAYED.test(l.did)) continue;
      else if (wentOut(l.step)) { out.push({ ...base, kind: 'out', text: l.did }); if (!r.endedAt || w.stopOnReply) reply(r.contactId, w.triggers?.[0]?.kind, r.id, r.waitsForReply); }
      else if (/^(Tell|Make|Open|Give|Write|Move|Start|Add|Remove|AI)/.test(l.step)) out.push({ ...base, kind: 'team', text: !l.step.startsWith('Tell') ? `${l.step}: ${l.did}` : / hears: /.test(l.did) ? l.did : `Your people hear: ${l.did}` });
    }
  }
  return out.sort((a, b) => a.at - b.at);
}
/** Every second customer answers, within the hour or when it opens again. */
function reply(who: ID, kind: Parameters<typeof answerTo>[0], runId: ID, waits?: boolean) {
  if (!waits || stopped.has(runId) || answers++ % 2) return; stopped.add(runId); const words = answerTo(kind, answers), soon = Date.now() + (24 + (answers % 4) * 7) * MIN, at = nextOpen(soon, OPEN) === soon ? soon : nextOpen(soon, OPEN) + 25 * MIN;
  waiting.push({ at, who, run: () => { store().hear(who, words); const r = store().runs.find((x) => x.id === runId); return `Answered: "${words}"${r?.ended === 'Customer answered' ? ' So it stopped.' : ''}`; } }); waiting.sort((a, b) => a.at - b.at);
}

/** `most`: so many things a day stand there long enough to be read, what goes out and who answers. The rest only counts. */
async function run(mine: number, pace: number, most = Infinity) {
  let today = '', shown = 0;
  for (let i = 0; i < 900; i++) {
    const w = get(); if (!w || mine !== turn) return;
    const midnight = addDays(startOfDay(w.now), 1), s = store(), due = s.nextDue(), first = [events[0], waiting[0]].filter(Boolean).sort((a, b) => a.at - b.at)[0], next = Math.min(w.to, overRest(Math.min(due && due > w.now ? due : due ? w.now + 1 : Infinity, first?.at ?? Infinity, midnight))), newDay = dayKey(next) !== dayKey(w.now);
    s.goAhead(next); hush(); const add: WeekLine[] = news(w);
    if (first && first.at <= next) { (first === events[0] ? events : waiting).shift(); const text = alone(first.run) + (first.off ? ` Nothing goes out, "${first.off}" is off.` : ''); hush(); add.push({ id: `l${++line}`, at: next, who: first.who, kind: 'came', text }, ...news(w)); }
    patch({ now: next, held }); if (mine !== turn) return;
    for (const l of add) {
      if (most < Infinity) { const d = dayKey(l.at); if (d !== today) { today = d; shown = 0; } if (shown >= most || !(l.kind === 'out' || l.text.startsWith('Answered'))) { patch({ lines: [...(get()?.lines ?? []), { ...l, quick: true }] }); continue; } shown++; }
      patch({ lines: [...(get()?.lines ?? []), l] }); await rest(pace * (l.kind === 'quiet' ? 0.6 : 1)); if (mine !== turn) return; }
    if (next >= w.to) { patch({ state: 'over' }); return; }
    if (newDay) await rest(next - w.now > 30 * 60 * MIN ? pace * 2.2 : pace * 0.7);
  }
  patch({ state: 'over' });
}

/** How long one line stands before the next: more goes on when all of them are on. */
const paceOf = (id: ID | null) => (id ? 760 : 430);
export async function startWeek(workflowId: ID | null, pace = paceOf(workflowId), most?: number) {
  endWeek(); const mine = ++turn, s = store(), from = Date.now(), flows = s.workflows.filter((w) => (workflowId ? w.id === workflowId : w.status === 'published'));
  s.goAhead(from + 1000); // keeps how everything stands now
  if (workflowId && flows[0]?.status !== 'published') s.switchWorkflow(workflowId, true), (lent = workflowId);
  seen = new Map(store().runs.map((r) => [r.id, r.log.length])); stopped = new Set(); answers = 0; held = 0; waiting = []; events = weekEvents(workflowId ? store().workflows.filter((w) => w.id === workflowId) : store().workflows, !!workflowId);
  useWeek.setState({ week: { workflowId, from, to: overRest(addDays(startOfDay(from), 7) + 19 * 60 * MIN), now: Date.now(), state: 'going', lines: [], held: 0 } }); await rest(pace); await run(mine, pace, most);
}
/** A draft is switched on only for the week that's played. */
let lent: ID | null = null;
export function stopWeek() { if (get()?.state !== 'going') return; turn++; patch({ state: 'stopped' }); }
export async function goOnWeek(pace = paceOf(get()?.workflowId ?? null)) { if (get()?.state !== 'stopped') return; patch({ state: 'going' }); await run(++turn, pace); }
/** Back to today, in one go. What happened in the week that was played hasn't happened. */
export function endWeek() { turn++; if (!get()) return; store().backToNow(); giveBack(); hush(); useWeek.setState({ week: null }); }
const giveBack = () => { const id = lent; lent = null; if (id) store().switchWorkflow(id, false); };

export const count = (w: Week) => ({ out: w.lines.filter((l) => l.kind === 'out').length, answered: w.lines.filter((l) => l.kind === 'came' && l.text.startsWith('Answered')).length, team: w.lines.filter((l) => l.kind === 'team').length, waited: w.lines.filter((l) => l.kind === 'quiet').length });
/** Somebody else put the clock back, or it all starts over: then the week is over here too. */
useStore.subscribe((s, was) => { if (!get() || (s.demoRevision === was.demoRevision && !(was.clock && !s.clock))) return; turn++; useWeek.setState({ week: null }); if (s.demoRevision !== was.demoRevision) lent = null; else giveBack(); });

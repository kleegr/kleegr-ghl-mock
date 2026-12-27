/** What the talking assistant can do with automations. The same store actions and the same players as the buttons. */
import { meant } from '@/assistant/one';
import { dayKey } from '@/data/hours';
import { REST, REST_DAYS, restsOf, type Rest } from '@/data/rests';
import { allSteps, minutesIn, spell, stepFromWords, STEP_LABEL } from '@/data/rules';
import { useLive } from '@/people/live';
import type { Step, Workflow, Trigger } from '@/types';
import { newId } from '@/store/base';
import { fullName } from '@/utils';
import { readDay, readTime } from '@/assistant/time';
import { Problem, type Args, type Command, type Ctx, type Done } from '@/assistant/types';
import { useCanvas } from '@/canvas/state';
import { build } from './BuildWithAi';
import { hoursLine } from './hours';
import { dayWord, fitting, momentFor, nextOnes } from './cast';
import { adjust, reshape } from './change';
import { START, WRITTEN } from './outline';
import { buildSlowly, endTrial, lookAt, playThrough, stands, usePlay } from './play';
import { changeByWords, findPlace, findSteps, hearParts, hearSteps, type Remark } from './understand';
import { oneOnly, those } from './many';
import { ask, eachOf, more, names } from './more.commands';
import { count, endWeek, startWeek, stopWeek, useWeek } from './week';
import { inWords, plain } from './words';

const str = (v: unknown) => String(v ?? '').trim(), yes = (v: unknown) => /^(y|on|true|sure)/i.test(str(v)), many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
const again = (c: Ctx, id: string) => c.store().workflows.find((w) => w.id === id)!;
const read = (c: Ctx, id: string) => { const w = again(c, id), h = hoursLine(w.hours); return `"${w.name}", ${w.status === 'published' ? "it's on" : 'a draft, not switched on yet'}: ${plain(inWords(w, c.store()))}${/not on/.test(h) ? `. It goes out ${h}` : ''}`; };
const said = (l: Remark[]) => (l.length ? `. ${l.map((r) => r.text).join(' ')}` : '');

/** The automation he means: by name, by what it's about, or the one that's open. */
function which(c: Ctx, name: unknown, rather: (w: Workflow) => boolean = () => false): Workflow {
  const it = meant(c.store().workflows); if (it) return it;
  const l = c.store().workflows, q = str(name).toLowerCase().replace(/^(the|that|this|my)\s+/, '').replace(/\s*(rule|workflow|automation)s?$/, ''), open = (useCanvas.getState().on ? l.find((w) => w.id === usePlay.getState().near) : undefined) ?? l.find((w) => w.id === usePlay.getState().open) ?? l.find((w) => c.store().focus?.kind === 'workflow' && w.id === c.store().focus!.id);
  if (!q || /^(it|this|that|one)$/.test(q)) { if (open) return open; if (l.length === 1) return l[0]; throw new Problem(`Which one? There's ${l.slice(0, 4).map((w) => w.name).join(', ')}.`); }
  const words = q.split(/\W+/).filter((x) => x.length > 2), score = (w: Workflow) => { const n = `${w.name} ${w.trigger}`.toLowerCase(); return (w.name.toLowerCase() === q ? 100 : 0) + (w.name.toLowerCase().includes(q) ? 50 : 0) + words.filter((x) => n.includes(x.replace(/s$/, ''))).length * 10 + (w === open ? 2 : 0) + (rather(w) ? 3 : 0); };
  const best = [...l].sort((a, b) => score(b) - score(a))[0]; if (!best || score(best) < 10) throw new Problem(`There's no rule called ${str(name)}. Should I make one?`); return best;
}
async function show(c: Ctx, id: string) { usePlay.setState({ near: id }); await c.go(`/automations/workflow/${id}`); c.store().setFocus('workflow', id); }
/** "The night before a shift": his trade counts from its own list, and one of its rules knows which date that is. */
function nightBefore(c: Ctx, when: string, t: Trigger | undefined, rest = ''): Trigger | undefined {
  if (!/\b(night|evening|day|hours?)\b.*\bbefore\b|\bbefore (they|he|she|every|each|a|the) (work|shift|order|start|come)/i.test(when) || /appointment|visit|interview|booking/i.test(when) ) return t; const work = /\b(shifts?|works?|working|workers?|orders?|starts?|they|crew|people)\b/i.test(`${when} ${rest}`), send = c.store().contacts.some((x) => x.customFields?.type === 'Worker'); if (!work && !send) return t; // "the night before" alone: what the text says tells whose night it is, and who sends people out means theirs
  const his = c.store().workflows.flatMap((w) => w.triggers ?? []).find((x) => x.kind === 'list.date' && x.only && (x.minutes ?? 0) <= 2880); return his ? { ...his, id: `trg_${Date.now()}`, label: when, minutes: 1440 } : t;
}
const lines = (v: unknown): string[] | string => { const s = str(v); return /[;\n]/.test(s) ? s.split(/\s*[;\n]\s*/).filter(Boolean) : s; };

/** "the text", "the wait": a step the way he'd call it. */
const called1 = (x: { kind: string; label: string }) => ({ sms: 'text', email: 'email', whatsapp: 'WhatsApp', wait: 'wait', 'wait.reply': 'wait', if: 'condition', notify: 'word to the team', task: 'task', review: 'ask for a review', tag: 'tag', untag: 'tag', note: 'note', book: 'booking link', invoice: 'invoice', estimate: 'estimate', document: 'paper', ticket: 'ticket', stop: 'stop' } as Record<string, string>)[x.kind] ?? `step "${x.label.toLowerCase()}"`;
const LIKE = (w: Workflow) => `There's ${allSteps(w.steps).map((s) => called1(s)).join(', ') || 'none yet'}.`;
/** One change on one rule. `did` empty = there was nothing to change it on. */
function change(a: Args, c: Ctx, w: Workflow): { did: string; at?: string; remarks?: Remark[]; why?: string } {
  const what = str(a.do).toLowerCase(), words = str(a.words), id = w.id, put = c.store(); if (words && !/note|remark|comment|copy|double|move|pause|skip|sleep|^off|switch|remove|delete|take|out|^on$/.test(what) && !(/^wait|days?|hours?$/i.test(str(a.step)) && minutesIn(words))) { const quick = adjust(id, words); if (quick?.did) return { did: quick.did, at: quick.at, remarks: quick.remarks }; }
  const l = findSteps(w, str(a.step) || (/^(add|put|say)/.test(what) ? '' : words)), n = l.length, called = n === 1 ? called1(l[0]) : n && l.every((x) => called1(x) === called1(l[0])) && !called1(l[0]).includes(' ') ? `${n} ${called1(l[0])}s` : `${n} steps`, none = { did: '', why: `I don't see that step. ${LIKE(w)}` };
  if (/copy|double|twice|again/.test(what)) { if (!n) return none; const other = str(a.where) && those(a.where).find((x) => x.id !== id && x.name.toLowerCase().includes(str(a.where).toLowerCase().replace(/^(into|to|in)\s+/, ''))); if (other) { l.forEach((x) => put.addStep(other.id, { ...x, id: newId('st') })); usePlay.setState({ near: other.id }); return { did: `copied the ${called} into "${other.name}"` }; } const y = l.map((x) => c.store().copyStep(id, x.id)); return { did: `copied the ${called}`, at: y[0]?.id }; }
  if (/pause|skip|sleep|^off|switch/.test(what) && !/on\b/.test(what)) { if (!n) return none; l.forEach((x) => c.store().updateStep(id, x.id, { off: true })); return { did: `paused the ${called}, it goes past ${n === 1 ? 'it' : 'them'} now`, at: l[0].id }; }
  if (/^(on|go on|resume|unpause|start)/.test(what)) { const off = l.filter((x) => x.off).length ? l.filter((x) => x.off) : allSteps(w.steps).filter((x) => x.off); if (!off.length) return { did: '', why: 'No step in it is paused.' }; off.forEach((x) => c.store().updateStep(id, x.id, { off: undefined })); return { did: `the ${off.length === 1 ? called1(off[0]) : `${off.length} steps`} ${off.length === 1 ? 'is' : 'are'} on again`, at: off[0].id }; }
  if (/note|remark|comment/.test(what)) { if (!n) return none; l.forEach((x) => c.store().updateStep(id, x.id, { remark: words || undefined })); return { did: words ? `a note on the ${called}: "${words}"` : `took the note off the ${called}`, at: l[0].id }; }
  if (/remove|delete|take|out/.test(what)) { if (!n) return none; l.forEach((x) => c.store().removeStep(id, x.id)); return { did: `took out the ${called}` }; }
  if (/move/.test(what)) {
    if (!n) return none; const to = str(a.where).toLowerCase(), x = l[0]; if (/^(up|down|higher|lower)/.test(to)) { put.moveStep(id, x.id, /up|higher/.test(to) ? -1 : 1); return { did: `moved the ${called} ${/up|higher/.test(to) ? 'up' : 'down'}`, at: x.id }; }
    const place = findPlace(w, to) ?? (/end|last|bottom/.test(to) ? {} : undefined), other = !place ? those(to.replace(/^(into|to|in)\s+(the )?/, '')).find((y) => y.id !== id) : undefined; if (other) { l.forEach((y) => { c.store().removeStep(id, y.id); c.store().addStep(other.id, y); }); usePlay.setState({ near: other.id }); return { did: `moved the ${called} into "${other.name}"` }; }
    if (!place || l.some((y) => y.id === place.after)) return { did: '', why: 'Where should it go? Before or after which step?' }; let at = place; for (const y of l) { c.store().removeStep(id, y.id); c.store().addStep(id, y, at); at = { after: y.id }; } return { did: `moved the ${called} ${to || 'to the end'}`, at: x.id };
  }
  if (/add|put|in\b|new/.test(what)) { const remarks: Remark[] = [], steps = hearSteps(lines(words || a.step), remarks, w.triggers?.[0]); if (!steps.length) return { did: '', why: remarks[0]?.text ?? 'What should the step do?' }; let at = findPlace(w, str(a.where)) ?? (/^(not|unless|only)\b/i.test(words) ? { first: true } : {}), one = ''; for (const x of steps) { const y = c.store().addStep(id, x, at); one ||= y.id; at = { after: y.id }; } return { did: `put in: ${steps.map((x) => (x.kind.startsWith('wait') ? `wait ${spell(x.minutes ?? 1440)}` : STEP_LABEL[x.kind].toLowerCase())).join(', ')}`, at: one, remarks }; }
  if (/change|make|edit|set/.test(what) && (a.step || words) && n) {
    const m = minutesIn(words); if (l.every((x) => x.kind.startsWith('wait')) && m) { l.forEach((x) => c.store().updateStep(id, x.id, { minutes: m })); return { did: `${n === 1 ? 'it waits' : `all ${n} waits are`} ${spell(m)} now`, at: l[0].id }; }
    if (words) { const same = !/^(text|send|email|whatsapp|tell|wait|tag|make|move|give|ask|call|if|stop)\b/i.test(words); for (const x of l) { if (same && x.kind !== 'if') c.store().updateStep(id, x.id, { text: words[0].toUpperCase() + words.slice(1) }); else { const [y] = hearSteps([words], [], w.triggers?.[0]); c.store().updateStep(id, x.id, { ...(y ?? stepFromWords(words)), id: x.id }); } } return { did: `changed the ${called}`, at: l[0].id }; }
  }
  const r = changeByWords(id, words || str(a.step)); return { did: r.did, at: r.at, remarks: r.remarks, why: r.remarks[0]?.text };
}
async function stepOf(a: Args, c: Ctx, w: Workflow): Promise<Done> { await show(c, w.id); const r = change(a, c, w); if (!r.did) throw new Problem(r.why ?? "I didn't get what should change."); if (r.at) lookAt(r.at); const now = usePlay.getState().near ?? w.id; return { did: `${r.did}. ${read(c, now)}${said(r.remarks ?? [])}`, ...(r.at ? { point: { id: r.at } } : {}) }; }

export const commands: Command[] = [
  { name: 'automation.make', does: 'makes a rule that runs by itself, step by step in front of him, or new steps for the one with that name; a draft until he says switch it on', needs: { 'name?': 'short', when: START, steps: `${WRITTEN}. Think it through like somebody who runs that business: everybody it is not meant for goes on as always (else), nobody is left without an answer, and put in the one thing he didn't say but needs, and tell him that one`, 'only?': 'for whom at all, as a condition', 'on?': 'yes, only when he said to switch it on' },
    async run(a, c) {
      const when = str(a.when).replace(/^(when(ever)?|if)\s+/i, ''), plan = hearParts(when, str(a.steps), { hire: true, only: str(a.only) || undefined }), steps = plan.steps, own = plan.whole ? plan.trigger : nightBefore(c, when, plan.trigger, `${str(a.steps)} ${str(a.name)}`), remarks = own !== plan.trigger ? plan.remarks.filter((r) => !/what starts it/.test(r.text)) : plan.remarks; plan.trigger = own; const old = a.name ? c.store().workflows.find((w) => w.name.toLowerCase() === str(a.name).toLowerCase()) : undefined;
      if (!steps.length) throw new Problem(remarks.length ? `${remarks[0].text} What should happen then?` : 'What should happen then?');
      if (old && plan.whole) { await show(c, old.id); c.store().updateWorkflow(old.id, { ...(plan.trigger ? { triggers: [plan.trigger] } : {}), ...(plan.goesOn ? { stopOnReply: false } : {}) }); const n = await reshape(old.id, steps, 420, c.signal); if (a.on !== undefined) c.store().switchWorkflow(old.id, yes(a.on)); return { did: `${n ? `changed ${many(n, 'step', 'steps')} in ` : 'it was that way already: '}${read(c, old.id)}${said(remarks)}` }; }
      if (old) { c.store().updateWorkflow(old.id, { steps: [], ...(plan.hours ? { hours: plan.hours } : {}), ...(plan.trigger ? { triggers: [plan.trigger] } : {}), ...(plan.goesOn ? { stopOnReply: false } : {}) }); await show(c, old.id); await buildSlowly(old.id, steps, 380, c.signal); await stands(old.id, a.on !== undefined ? yes(a.on) : false, c.signal); if (a.on !== undefined && !yes(a.on)) c.store().switchWorkflow(old.id, false); return { did: read(c, old.id) + said(remarks) }; }
      const deed = (l: Step[]): Step | undefined => { for (const x of l) { if (x.kind.startsWith('wait')) continue; if (x.kind !== 'if') return x; const y = deed(x.yes ?? []) ?? deed(x.no ?? []); if (y) return y; } return undefined; }, first = deed(steps) ?? steps[0], said1 = when && when.length <= 44 && !/[{}"]/.test(when) ? when[0].toUpperCase() + when.slice(1) : '';
      // his own words for what starts it are its name: "Somebody doesn't answer in two days, call"
      const name = str(a.name) || (plan.whole && /, /.test(plan.name) && !/^New workflow/.test(plan.name) && plan.trigger?.kind !== 'clock' ? plan.name : '') || `${said1 || (/^New workflow/.test(plan.name) && when ? when[0].toUpperCase() + when.slice(1, 40) : plan.name.split(',')[0])}, ${(first.kind === 'task' && /^(call|visit|send|order|check)\b/i.exec(first.text ?? '')?.[0] || first.label).replace(/^Send an? /, '').replace(/\s*[[{(][^\]})]*[\]})]?/g, '').trim().toLowerCase()}`, id = await build({ ...plan, steps }, str(a.when), (x) => show(c, x), { name, on: yes(a.on), pace: 380, signal: c.signal });
      const day = momentFor(again(c, id)); return { did: `rule ${read(c, id)}${said(remarks)}${day ? `. automation.try plays it as if it were ${dayWord(day)}` : ''}`, point: { id } };
    } },
  { name: 'automation.open', does: 'opens a rule and reads out what it does', needs: { 'name?': '' }, looks: true, async run(a, c) { const w = which(c, a.name); await show(c, w.id); return { did: `${read(c, w.id)}. ${w.stopOnReply ? 'It stops when the customer answers. ' : ''}It goes out ${hoursLine(w.hours)}` }; } },
  { name: 'automation.list', does: 'shows the rules there are, which are on and how many customers went through', needs: { 'which?': 'on, off, or a word that stands in it' }, screen: '/automations', looks: true, all: true,
    run(a, c) { const s = c.store(), q = str(a.which).toLowerCase(), l = s.workflows.filter((w) => !q || (/^(on|published)$/.test(q) ? w.status === 'published' : /^(off|drafts?)$/.test(q) ? w.status === 'draft' : `${w.name} ${inWords(w, s)}`.toLowerCase().includes(q))); if (!l.length) throw new Problem(`There's none${q ? ` with "${q}"` : ''} yet. Should I make one?`); return { ids: l.map((w) => w.id), did: `${many(l.length, 'rule', 'rules')}: ${l.slice(0, 8).map((w) => `${w.name}, ${w.status === 'published' ? 'on' : 'off'}, ${s.runs.filter((r) => r.workflowId === w.id).length} went through`).join('; ')}${l.length > 8 ? ` and ${l.length - 8} more` : ''}` }; } },
  { name: 'automation.step', does: 'changes steps of one, some or all rules: add, change, move, copy, pause, take out; also what starts it', needs: { 'name?': 'which rule or rules: a name, several with ; between, "all". None means the one that\'s open', do: 'add, change, move, copy, pause, on (go on after a pause), remove, note, or say for a whole sentence of his', 'step?': 'which one: "the text", "the second wait", "step 3", "all the texts", "everything after the wait"', 'words?': 'the new step or what is different, in his words: "wait 3 days", "tell Rivky", "only for new customers", "Wednesday instead", "over 10,000", "Yossi instead of Rivky", "by WhatsApp"', 'where?': '"before the text", "after the wait", "first", "at the end", "if yes", "if no", up or down, or the name of another rule' }, all: true,
    async run(a: Args, c) {
      const l = oneOnly(a.name) || !str(a.name) ? [which(c, a.name)] : ask(c, a.name); if (l.length === 1) return stepOf(a, c, l[0]);
      const done: Workflow[] = [], left: string[] = []; let what = ''; await eachOf(l, c, (w) => { const r = change(a, c, w); if (r.did) { done.push(w); what ||= r.did; } else left.push(w.name); }); if (!done.length) throw new Problem(`None of the ${l.length} has a step like that.`); usePlay.setState({ near: done[0].id });
      what = what.replace(/^(it waits|all \d+ waits are)/, 'the waits are'); return { did: `${what}, in ${done.length === l.length ? `all ${l.length} rules` : `${many(done.length, 'rule', 'rules')}: ${names(done)}`}${left.length ? `. The others don't have it: ${left.slice(0, 4).join(', ')}` : ''}`, point: { id: done[0].id } };
    } },
  { name: 'automation.try', does: 'runs a rule once with one customer, box by box, with the messages on a phone. The waits are jumped, and a rule about a day or an hour plays as if it were that day', needs: { 'name?': 'none means the one that\'s open', 'who?': 'a customer', 'answers?': 'what the customer answers, when he wants to see that', 'day?': 'as if it were this day or hour: "Monday", "Tuesday 8 PM", to show the other way too' },
    async run(a, c) {
      const w = which(c, a.name); if (!w.steps?.length) throw new Problem(`"${w.name}" has no step in it yet. What should happen?`);
      const day = str(a.day) ? momentFor(w, str(a.day)) : momentFor(w), p = a.who ? c.find(str(a.who)) : fitting(w, day), told = str(a.answers), was = useLive.getState().mine; if (told) useLive.setState({ mine: p.id }); /* he says what the customer answers, so the customer doesn't answer by himself too */
      try { await show(c, w.id); await playThrough(w.id, p.id, { says: told, signal: c.signal, at: day }); } finally { if (useLive.getState().mine === p.id) useLive.setState({ mine: was }); }
      const t = usePlay.getState().trial, r = t && c.store().runs.find((x) => x.id === t.runId); if (!r) throw new Problem('The test was closed before it was through.');
      return { did: `tried "${w.name}" with ${fullName(p)}${day ? `, as if it were ${dayWord(day)}` : ''}: ${r.log.map((l) => `${l.step}: ${l.did}`).join('; ').replace(/\.$/, '')}${r.ended === 'Customer answered' ? '. The customer answered, so it stopped' : '. That was all of it'}` };
    } },
  { name: 'automation.pause', does: 'lets rules rest for some days, like a vacation; afterwards they go on by themselves', needs: { 'from?': 'a day, or a day and a time, right now if he said nothing', 'to?': 'a day, or a day and a time', 'name?': 'only this rule, none means all of them', 'over?': 'yes' }, screen: '/automations?tab=global', all: true,
    run(a, c) {
      const s = c.store(), old = restsOf(s); if (yes(a.over)) { s.setPref(REST, ''); return { did: old.length ? 'the pause is out, everything runs again' : 'nothing was paused' }; }
      const at = (v: unknown, end: boolean) => { const d = readDay(str(v)), m = readTime(str(v)); if (!d && m === undefined) return undefined; const x = new Date(d ?? Date.now()); if (m === undefined) x.setHours(end ? 24 : 0, 0, 0, 0); else x.setHours(0, m, 0, 0); return x; };
      const from = at(a.from, false) ?? (a.to ? new Date(new Date().setSeconds(0, 0)) : undefined); if (!from) throw new Problem('From which day until which day should they rest?'); const to = at(a.to || a.from, (!!a.to && !!a.from) || (!a.to && readTime(str(a.from)) === undefined)) ?? new Date(+from + 864e5); if (!a.to && +to <= +from) to.setTime(+from + 864e5);
      if (+to <= +from) throw new Problem('That ends before it begins. Until which day?'); if (+to - +from > REST_DAYS * 864e5) throw new Problem(`At most ${REST_DAYS} days in one go. Until which day?`);
      const w = a.name ? which(c, a.name) : undefined, local = (d: Date) => `${dayKey(d)}T${d.toTimeString().slice(0, 5)}`, say = (d: Date) => d.toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      s.setPref(REST, JSON.stringify([...old.filter((r) => !(+new Date(r.from) < +to && +new Date(r.to) > +from)), { id: newId('rest'), from: local(from), to: local(to), which: w ? [w.id] : [] } satisfies Rest])); return { did: `${w ? `"${w.name}" rests` : 'all the rules rest'} from ${say(from)} until ${say(to)}` };
    } },
  { name: 'automation.week', does: 'lets a week go by, so he sees what goes out by itself while he\'s away', needs: { 'name?': 'only this rule, none means all that are on', 'back?': 'yes, back to today' }, looks: true,
    async run(a, c) {
      if (yes(a.back)) { const was = !!c.store().clock; endTrial(); endWeek(); c.store().backToNow(); return { did: was ? "it's today again, and nothing of that week has happened" : "it's today" }; }
      const w = a.name ? which(c, a.name) : undefined; if (!w && !c.store().workflows.some((x) => x.status === 'published')) throw new Problem('No rule is on. Which one should I switch on?'); if (w) await show(c, w.id); else await c.go('/automations');
      c.signal.addEventListener('abort', stopWeek, { once: true }); await (useCanvas.getState().on ? startWeek(w?.id ?? null, 950, 3) : startWeek(w?.id ?? null)); c.signal.removeEventListener('abort', stopWeek); const week = useWeek.getState().week; if (!week) throw new Problem('The week was closed before it was over.'); const n = count(week), from = c.store().contacts, line = week.lines.filter((l) => l.kind === 'came' && l.text.startsWith('Answered'))[0], p = from.find((x) => x.id === line?.who);
      return { did: `${week.state === 'over' ? 'a week went by' : 'stopped in the middle of the week'}: ${many(n.out, 'message', 'messages')} went out by ${n.out === 1 ? 'itself' : 'themselves'}, ${many(n.answered, 'customer', 'customers')} answered and there it stopped${p ? ` (${fullName(p)}: ${line.text.replace(/^Answered: | So it stopped\.$/g, '')})` : ''}, ${many(n.team, 'thing', 'things')} went to his people, ${many(n.waited + week.held, 'message', 'messages')} waited until it was open again. Nothing on Friday afternoon and Saturday. Say back when he wants today again` };
    } },
  ...more,
];

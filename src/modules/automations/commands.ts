/** What the talking assistant can do with automations. The same store actions and the same players as the buttons. */
import { dayKey } from '@/data/hours';
import { REST, REST_DAYS, restsOf, type Rest } from '@/data/rests';
import { allSteps, minutesIn, spell, stepFromWords, STEP_LABEL } from '@/data/rules';
import { useLive } from '@/people/live';
import type { Step, Workflow, Trigger } from '@/types';
import { newId } from '@/store/base';
import { fullName } from '@/utils';
import { readDay, readTime } from '@/assistant/time';
import { Problem, type Args, type Command, type Ctx } from '@/assistant/types';
import { build } from './BuildWithAi';
import { hoursLine } from './hours';
import { answer, buildSlowly, endTrial, hears, jump, lookAt, seeAll, startTrial, usePlay } from './play';
import { changeByWords, findPlace, findStep, hearParts, hearSteps, type Remark } from './understand';
import { count, endWeek, startWeek, stopWeek, useWeek } from './week';
import { inWords } from './words';

const str = (v: unknown) => String(v ?? '').trim(), yes = (v: unknown) => /^(y|on|true|sure)/i.test(str(v)), many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
const again = (c: Ctx, id: string) => c.store().workflows.find((w) => w.id === id)!;
const read = (c: Ctx, id: string) => { const w = again(c, id); return `"${w.name}", ${w.status === 'published' ? "it's on" : 'a draft, not switched on yet'}: ${inWords(w, c.store())}`; };
const said = (l: Remark[]) => (l.length ? `. ${l.map((r) => r.text).join(' ')}` : '');

/** The automation he means: by name, by what it's about, or the one that's open. */
function which(c: Ctx, name: unknown, rather: (w: Workflow) => boolean = () => false): Workflow {
  const l = c.store().workflows, q = str(name).toLowerCase().replace(/^(the|that|this|my)\s+/, '').replace(/\s*(rule|workflow|automation)s?$/, ''), open = l.find((w) => w.id === usePlay.getState().open) ?? l.find((w) => c.store().focus?.kind === 'workflow' && w.id === c.store().focus!.id);
  if (!q || /^(it|this|that|one)$/.test(q)) { if (open) return open; if (l.length === 1) return l[0]; throw new Problem(`Which one? There's ${l.slice(0, 4).map((w) => w.name).join(', ')}.`); }
  const words = q.split(/\W+/).filter((x) => x.length > 2), score = (w: Workflow) => { const n = `${w.name} ${w.trigger}`.toLowerCase(); return (w.name.toLowerCase() === q ? 100 : 0) + (w.name.toLowerCase().includes(q) ? 50 : 0) + words.filter((x) => n.includes(x.replace(/s$/, ''))).length * 10 + (w === open ? 2 : 0) + (rather(w) ? 3 : 0); };
  const best = [...l].sort((a, b) => score(b) - score(a))[0]; if (!best || score(best) < 10) throw new Problem(`There's no rule called ${str(name)}. Should I make one?`); return best;
}
async function show(c: Ctx, id: string) { await c.go(`/automations/workflow/${id}`); c.store().setFocus('workflow', id); }
/** "The night before a shift": his trade counts from its own list, and one of its rules knows which date that is. */
function nightBefore(c: Ctx, when: string, t: Trigger | undefined, rest = ''): Trigger | undefined {
  if (!/\b(night|evening|day|hours?)\b.*\bbefore\b|\bbefore (they|he|she|every|each|a|the) (work|shift|order|start|come)/i.test(when) || /appointment|visit|interview|booking/i.test(when) ) return t; const work = /\b(shifts?|works?|working|workers?|orders?|starts?|they|crew|people)\b/i.test(`${when} ${rest}`), send = c.store().contacts.some((x) => x.customFields?.type === 'Worker'); if (!work && !send) return t; // "the night before" alone: what the text says tells whose night it is, and who sends people out means theirs
  const his = c.store().workflows.flatMap((w) => w.triggers ?? []).find((x) => x.kind === 'list.date' && x.only && (x.minutes ?? 0) <= 2880); return his ? { ...his, id: `trg_${Date.now()}`, label: when, minutes: 1440 } : t;
}
const firstOnes = (n: { ids: string[]; day: string } | undefined) => (n?.ids.length ? `. ${many(n.ids.length, 'worker gets', 'workers get')} it the evening before ${n.day}` : '');
/** Who stands on the next day of that list: the ones who get it first. */
function nextOnes(c: Ctx, w: Workflow): { ids: string[]; day: string } | undefined {
  const t = w.triggers?.find((x) => x.kind === 'list.date' && x.only); if (!t) return undefined;
  for (const l of c.store().lists) { const f = l.fields.find((x) => x.type === 'date' && x.name === t.only), who = l.fields.find((x) => x.type === 'customer'); if (!f || !who) continue; const said = l.fields.find((x) => x.name === 'Said'), ahead = l.rows.filter((r) => +new Date(String(r.values[f.id])) > Date.now() && (!said || r.values[said.id] === 'Yes')).sort((a, b) => +new Date(String(a.values[f.id])) - +new Date(String(b.values[f.id]))); if (!ahead.length) continue; const day = String(ahead[0].values[f.id]).slice(0, 10); return { ids: [...new Set(ahead.filter((r) => String(r.values[f.id]).slice(0, 10) === day).map((r) => String(r.values[who.id])))], day: new Date(`${day}T12:00`).toLocaleDateString('en-US', { weekday: 'long' }) }; }
  return undefined;
}
const lines = (v: unknown): string[] | string => { const s = str(v); return /[;\n]/.test(s) ? s.split(/\s*[;\n]\s*/).filter(Boolean) : s; };

export const commands: Command[] = [
  { name: 'automation.make', does: 'makes a rule that runs by itself, box by box in front of his eyes, or changes the steps of the one with that name. A new one is a draft until he says switch it on', needs: { 'name?': 'short', when: 'what starts it, his words', steps: 'every step he said, in his order, with ; between. A text to a customer is always a whole good text that you write, never his order repeated, and {first} {when} {client} {from} {address} fill themselves in, each with his own: "text: Hi {first}, we got it. What can we do for you?; wait 2 hours for an answer; if he didn\'t answer, task for Rivky: Call {first}; wait 2 hours for an answer; if he still didn\'t answer, tell Yossi: Didn\'t answer us, please call". Also: "if less than 4 stars, tell me: ...", "if he says yes, ...", "otherwise ...", "unless it\'s an emergency", "ask for a review", "invoice for 50%", "book him on the calendar", "wait 1 year"', 'on?': 'yes, only when he said to switch it on' },
    async run(a, c) {
      const when = str(a.when).replace(/^(when(ever)?|if)\s+/i, ''), plan = hearParts(when, str(a.steps)), steps = plan.steps, own = nightBefore(c, when, plan.trigger, `${str(a.steps)} ${str(a.name)}`), remarks = own !== plan.trigger ? plan.remarks.filter((r) => !/what starts it/.test(r.text)) : plan.remarks; plan.trigger = own; const old = a.name ? c.store().workflows.find((w) => w.name.toLowerCase() === str(a.name).toLowerCase()) : undefined;
      if (!steps.length) throw new Problem(remarks.length ? `${remarks[0].text} What should happen then?` : 'What should happen then?');
      if (old) { c.store().updateWorkflow(old.id, { steps: [], ...(plan.hours ? { hours: plan.hours } : {}), ...(plan.trigger ? { triggers: [plan.trigger] } : {}), ...(plan.goesOn ? { stopOnReply: false } : {}) }); await show(c, old.id); await buildSlowly(old.id, steps, 380, c.signal); seeAll(old.id); if (a.on !== undefined) c.store().switchWorkflow(old.id, yes(a.on)); return { did: read(c, old.id) + said(remarks) }; }
      const first = steps.find((x) => !x.kind.startsWith('wait')) ?? steps[0], name = str(a.name) || `${/^New workflow/.test(plan.name) && when ? when[0].toUpperCase() + when.slice(1, 40) : plan.name.split(',')[0]}, ${first.label.replace(/^Send an? /, '').toLowerCase()}`, id = await build({ ...plan, steps }, str(a.when), (x) => show(c, x), { name, on: yes(a.on), pace: 380, signal: c.signal });
      return { did: `rule ${read(c, id)}${said(remarks)}`, point: { id } };
    } },
  { name: 'automation.switch', does: 'switches a rule on or off', needs: { 'name?': 'none means the one that\'s open', on: 'yes or no' }, screen: '/automations',
    run(a, c) { const on = yes(a.on), w = which(c, a.name, (x) => (x.status === 'published') !== on); if (on && !w.triggers?.length) throw new Problem(`"${w.name}" doesn't know yet when it starts. When should it?`); if (on && !w.steps?.length) throw new Problem(`"${w.name}" has no step in it yet. What should happen?`); const going = c.store().runs.filter((r) => r.workflowId === w.id && !r.endedAt).length; c.store().switchWorkflow(w.id, on); const now = again(c, w.id); return { did: `"${now.name}" is ${now.status === 'published' ? 'on' : 'off'}${!on && going ? `, and it stopped for ${many(going, 'customer', 'customers')} who ${going === 1 ? 'was' : 'were'} in it` : ''}${on ? firstOnes(nextOnes(c, now)) : ''}`, point: { id: w.id } }; } },
  { name: 'automation.open', does: 'opens a rule and reads out what it does', needs: { 'name?': '' }, looks: true, async run(a, c) { const w = which(c, a.name); await show(c, w.id); return { did: `${read(c, w.id)}. ${w.stopOnReply ? 'It stops when the customer answers. ' : ''}It goes out ${hoursLine(w.hours)}` }; } },
  { name: 'automation.list', does: 'shows the rules there are, which are on and how many customers went through', needs: { 'which?': 'on, off, or a word that stands in it' }, screen: '/automations', looks: true,
    run(a, c) { const s = c.store(), q = str(a.which).toLowerCase(), l = s.workflows.filter((w) => !q || (/^(on|published)$/.test(q) ? w.status === 'published' : /^(off|drafts?)$/.test(q) ? w.status === 'draft' : `${w.name} ${inWords(w, s)}`.toLowerCase().includes(q))); if (!l.length) throw new Problem(`There's none${q ? ` with "${q}"` : ''} yet. Should I make one?`); return { did: `${many(l.length, 'rule', 'rules')}: ${l.slice(0, 8).map((w) => `${w.name}, ${w.status === 'published' ? 'on' : 'off'}, ${s.runs.filter((r) => r.workflowId === w.id).length} went through`).join('; ')}${l.length > 8 ? ` and ${l.length - 8} more` : ''}` }; } },
  { name: 'automation.step', does: 'changes one step of a rule: puts one in, changes it, moves it, takes it out. Also the hours, or what else starts it', needs: { 'name?': 'none means the one that\'s open', do: 'add, change, move, remove, or say for a whole sentence of his', 'step?': 'which one: "the text", "the second wait", "step 3"', 'words?': 'the new step or the new words: "wait 3 days", "tell Rivky", "not when it\'s family"', 'where?': '"before the text", "after the wait", "first", "at the end", "if yes", "if no", or up / down when it moves' },
    async run(a: Args, c) {
      const w = which(c, a.name), what = str(a.do).toLowerCase(), words = str(a.words), id = w.id, put = c.store(), here = (x: Step | undefined): Step => { if (x) return x; throw new Problem(`I don't see that step. There's ${allSteps(w.steps).map((s) => STEP_LABEL[s.kind].toLowerCase()).join(', ') || 'none yet'}.`); }; await show(c, id);
      if (/add|put|in\b|new/.test(what)) { const remarks: Remark[] = [], steps = hearSteps(lines(words || a.step), remarks, w.triggers?.[0]); if (!steps.length) throw new Problem(remarks[0]?.text ?? 'What should the step do?'); const where = findPlace(w, str(a.where)) ?? (/^(not|unless|only)\b/i.test(words) ? { first: true } : {}); let at = where, one = ''; for (const x of steps) { const y = c.store().addStep(id, x, at); one ||= y.id; at = { after: y.id }; } lookAt(one); return { did: read(c, id) + said(remarks), point: { id: one } }; }
      if (/remove|delete|take|out/.test(what)) { const x = here(findStep(w, str(a.step) || words)); put.removeStep(id, x.id); return { did: `took it out. ${read(c, id)}` }; }
      if (/move/.test(what)) {
        const x = here(findStep(w, str(a.step) || words)), to = str(a.where).toLowerCase(); if (/^(up|down|higher|lower)/.test(to)) put.moveStep(id, x.id, /up|higher/.test(to) ? -1 : 1); else { const place = findPlace(w, to) ?? (/end|last/.test(to) ? {} : undefined); if (!place || place.after === x.id) throw new Problem('Where should it go? Before or after which step?'); put.removeStep(id, x.id); put.addStep(id, x, place); }
        lookAt(x.id); return { did: read(c, id), point: { id: x.id } };
      }
      if (/change|make|edit/.test(what) && (a.step || words)) {
        const x = findStep(w, str(a.step)) ?? (a.step ? undefined : findStep(w, words)), m = minutesIn(words);
        if (x?.kind.startsWith('wait') && m) { put.updateStep(id, x.id, { minutes: m }); lookAt(x.id); return { did: `it waits ${spell(m)} now. ${read(c, id)}`, point: { id: x.id } }; }
        if (x && words) { const fresh = stepFromWords(words), same = !/^(text|send|email|whatsapp|tell|wait|tag|make|move|give|ask|if|stop)\b/i.test(words); if (same && x.kind !== 'if') put.updateStep(id, x.id, { text: words[0].toUpperCase() + words.slice(1) }); else { const [y] = hearSteps([words], [], w.triggers?.[0]); put.updateStep(id, x.id, { ...(y ?? fresh), id: x.id }); } lookAt(x.id); return { did: read(c, id), point: { id: x.id } }; }
      }
      const r = changeByWords(id, words || str(a.step)); if (!r.did) throw new Problem(r.remarks[0]?.text ?? "I didn't get what should change."); if (r.at) lookAt(r.at); return { did: `${r.did}. ${read(c, id)}${said(r.remarks)}`, ...(r.at ? { point: { id: r.at } } : {}) };
    } },
  { name: 'automation.try', does: 'runs a rule once with one customer, box by box, with the messages on a phone. The waits are jumped', needs: { 'name?': 'none means the one that\'s open', 'who?': 'a customer', 'answers?': 'what the customer answers, when he wants to see that' },
    async run(a, c) {
      const w = which(c, a.name), s = c.store(), kind = w.triggers?.[0]?.kind ?? ''; if (!w.steps?.length) throw new Problem(`"${w.name}" has no step in it yet. What should happen?`);
      const bill = kind.startsWith('invoice') ? s.invoices.find((v) => v.status === 'overdue' || v.status === 'sent')?.contactId : kind.startsWith('appointment') ? s.appointments.find((x) => x.status === 'confirmed' && !x.blocked && +new Date(x.startTime) > Date.now())?.contactId : undefined, next = nextOnes(c, w)?.ids, p = a.who ? c.find(str(a.who)) : s.contacts.find((x) => (next ? next.includes(x.id) : x.id === bill) && !x.dnd) ?? s.contacts.find((x) => !x.dnd)!;
      let told = str(a.answers); const was = useLive.getState().mine; if (told) useLive.setState({ mine: p.id }); /* he says what the customer answers, so the customer doesn't answer by himself too */
      try { await show(c, w.id); await startTrial(w.id, p.id, 520);
      for (let i = 0; i < 8 && usePlay.getState().trial?.state === 'waits' && !c.signal.aborted; i++) { const quiet = c.store().runs.find((r) => r.id === usePlay.getState().trial!.runId)?.log.slice(-1)[0]?.step === 'Quiet time'; if (told && !quiet) { await answer(told, 520); told = ''; } else if (quiet || !(await hears(520))) await jump(520); } } finally { if (useLive.getState().mine === p.id) useLive.setState({ mine: was }); }
      const t = usePlay.getState().trial, r = t && c.store().runs.find((x) => x.id === t.runId); if (!r) throw new Problem('The test was closed before it was through.');
      return { did: `tried "${w.name}" with ${fullName(p)}: ${r.log.map((l) => `${l.step}: ${l.did}`).join('; ').replace(/\.$/, '')}${r.ended === 'Customer answered' ? '. The customer answered, so it stopped' : '. That was all of it'}` };
    } },
  { name: 'automation.pause', does: 'lets the rules rest for some days, like a holiday or a vacation: nothing new starts then, and afterwards everything goes on by itself. With over: yes the pause is taken out', needs: { 'from?': 'a day, or a day and a time', 'to?': 'a day, or a day and a time', 'name?': 'only this rule, none means all of them', 'over?': 'yes' }, screen: '/automations?tab=global',
    run(a, c) {
      const s = c.store(), old = restsOf(s); if (yes(a.over)) { s.setPref(REST, ''); return { did: old.length ? 'the pause is out, everything runs again' : 'nothing was paused' }; }
      const at = (v: unknown, end: boolean) => { const d = readDay(str(v)), m = readTime(str(v)); if (!d && m === undefined) return undefined; const x = new Date(d ?? Date.now()); if (m === undefined) x.setHours(end ? 24 : 0, 0, 0, 0); else x.setHours(0, m, 0, 0); return x; };
      const from = at(a.from, false); if (!from) throw new Problem('From which day until which day should they rest?'); const to = at(a.to || a.from, !!a.to || readTime(str(a.from)) === undefined) ?? new Date(+from + 864e5); if (!a.to && +to <= +from) to.setTime(+from + 864e5);
      if (+to <= +from) throw new Problem('That ends before it begins. Until which day?'); if (+to - +from > REST_DAYS * 864e5) throw new Problem(`At most ${REST_DAYS} days in one go. Until which day?`);
      const w = a.name ? which(c, a.name) : undefined, local = (d: Date) => `${dayKey(d)}T${d.toTimeString().slice(0, 5)}`, say = (d: Date) => d.toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      s.setPref(REST, JSON.stringify([...old.filter((r) => !(+new Date(r.from) < +to && +new Date(r.to) > +from)), { id: newId('rest'), from: local(from), to: local(to), which: w ? [w.id] : [] } satisfies Rest])); return { did: `${w ? `"${w.name}" rests` : 'all the rules rest'} from ${say(from)} until ${say(to)}` };
    } },
  { name: 'automation.week', does: 'lets a week go by, so he sees what goes out by itself while he\'s away, day by day, quiet from Friday to Sunday. With back: yes it\'s today again', needs: { 'name?': 'only this rule, none means all that are on', 'back?': 'yes, back to today' }, looks: true,
    async run(a, c) {
      if (yes(a.back)) { const was = !!c.store().clock; endTrial(); endWeek(); c.store().backToNow(); return { did: was ? "it's today again, and nothing of that week has happened" : "it's today" }; }
      const w = a.name ? which(c, a.name) : undefined; if (!w && !c.store().workflows.some((x) => x.status === 'published')) throw new Problem('No rule is on. Which one should I switch on?'); if (w) await show(c, w.id); else await c.go('/automations');
      c.signal.addEventListener('abort', stopWeek, { once: true }); await startWeek(w?.id ?? null); c.signal.removeEventListener('abort', stopWeek); const week = useWeek.getState().week; if (!week) throw new Problem('The week was closed before it was over.'); const n = count(week), from = c.store().contacts, line = week.lines.filter((l) => l.kind === 'came' && l.text.startsWith('Answered'))[0], p = from.find((x) => x.id === line?.who);
      return { did: `${week.state === 'over' ? 'a week went by' : 'stopped in the middle of the week'}: ${many(n.out, 'message', 'messages')} went out by ${n.out === 1 ? 'itself' : 'themselves'}, ${many(n.answered, 'customer', 'customers')} answered and there it stopped${p ? ` (${fullName(p)}: ${line.text.replace(/^Answered: | So it stopped\.$/g, '')})` : ''}, ${many(n.team, 'thing', 'things')} went to his people, ${many(n.waited + week.held, 'message', 'messages')} waited until it was open again. Nothing on Friday afternoon and Saturday. Say back when he wants today again` };
    } },
];

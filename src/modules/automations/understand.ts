/** A rule or a change in his own words, turned into boxes, and what wasn't understood said plainly. Used by "Build using AI", by the panel in the builder and by the talking assistant. */
import { allSteps, minutesIn, partsOf, ruleName, spell, stepFromWords, stepsFromWords, STEP_LABEL } from '@/data/rules';
import { boxes, namesIn, readParts, readRule, startOf, type Around, type Heard } from '@/data/spoken';
import { OPEN } from '@/data/hours';
import type { Where } from '@/store/automations';
import { useStore } from '@/store/useStore';
import type { Hours, ID, Pipeline, Step, Trigger, Workflow } from '@/types';
import { ANY_HOUR, hoursLine } from './hours';
import { adjust } from './change';
import { readOutline } from './outline';
import { triggerLine, USUAL, whoGets, wordsFor } from './words';

/** Something to tell him. `hire` = a name nobody on the team has yet. */
export interface Remark { text: string; hire?: string }
export interface Plan { name: string; trigger?: Trigger; steps: Step[]; hours?: Hours; remarks: Remark[]; /** Something comes after "if he doesn't answer", so his answer doesn't end it. */ goesOn?: boolean; /** It was written down exactly, step by step (outline.ts): its name is good the way it is. */ whole?: boolean }

const store = () => useStore.getState();
const list = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0] ?? '');
const NOBODY = /^(me|us|my|the|him|her|them|everybody|everyone|somebody|someone|office|team|customers?|all|a|an|it|that|to|when|if|who)$/i;
/** "tell Shaindy", "give it to Moishy": the name in it. */
export const nameIn = (words: string) => { const m = words.match(/\b(?:tell|notify|let|remind|alert)\s+([A-Za-z'’-]{3,})/i); return m && !NOBODY.test(m[1]) ? m[1][0].toUpperCase() + m[1].slice(1) : undefined; };
const staff = (name: string) => store().users.find((u) => u.name.toLowerCase().split(' ').some((n) => n === name.toLowerCase()));
const stageOf = (name: string, l: Pipeline[]) => { const q = name.toLowerCase(), all = l.flatMap((p) => p.stages); return all.find((x) => x.name.toLowerCase() === q) ?? all.find((x) => x.name.toLowerCase().includes(q) || q.includes(x.name.toLowerCase())); };

/** For a rule that comes in finished boxes (write.ts): somebody of the team by name or by his work, and a step of his own board. */
export const staffNamed = (name: string): ID | undefined => (staff(name) ?? staff(name.split(' ')[0]) ?? store().users.find((u) => u.title?.toLowerCase().includes(name.toLowerCase().replace(/s$/, ''))))?.id;
export const stageNamed = (name: string): string | undefined => (name ? stageOf(name, store().pipelines)?.name : undefined);

/** Nothing in the list of steps fits these words, so nothing is guessed. */
const strange = (words: string) => stepFromWords(words).kind === 'sms' && !/\b(text|sms|say|write|answer|ask|tell|send|remind|message|thank|let (him|her|them))\b/i.test(words);
/** "Friday", "at night", "in office hours": when it may go out. */
export function hoursFrom(words: string): Hours | undefined {
  const w = ` ${words.toLowerCase().replace(/[.,;!]+/g, ' ').replace(/\s+/g, ' ').trim()} `, DAY = '(?:sundays?|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|weekdays?|(?:the )?weekends?)', LIST = `${DAY}(?:(?: and| or| nor|,)? (?:on )?${DAY})*`, no = (x: string) => ['sun', 'mon', 'tue', 'wed', 'thu', 'fri'].findIndex((d) => x.startsWith(d));
  const inList = (x: string) => (x.match(new RegExp(DAY, 'g')) ?? []).flatMap((d) => (d.startsWith('weekday') ? [0, 1, 2, 3, 4] : /weekend/.test(d) ? [] : [no(d)]));
  // the days: which stay out, which are the only ones
  const out = w.match(new RegExp(`\\b(?:not|never|nothing|except|but not|no|closed)\\b(?: \\w+){0,3}? (${LIST})`)), span = w.match(new RegExp(`(?:only |just |from )?(?:on )?(${DAY}) (?:to|through|till|until|-) (${DAY})`)), only = !out && !span && w.match(new RegExp(`\\b(?:only|just)\\b(?: \\w+){0,3}? (${LIST})`));
  let days: number[] | undefined; if (span && no(span[1]) >= 0 && no(span[2]) >= no(span[1])) days = [0, 1, 2, 3, 4, 5].filter((d) => d >= no(span[1]) && d <= no(span[2])); else if (only) days = inList(only[1]); if (out) { const l = inList(out[1]); days = (days ?? [0, 1, 2, 3, 4, 5]).filter((d) => !l.includes(d)); }
  // the hours: from, until, or both. "10 to 5" is in the day, "8 to 9" too
  const at = (h: string, m?: string, half?: string, late?: boolean) => { const n = Number(h) % 12, pm = half ? half === 'pm' : late ? n < 12 : n < 7; return (n + (pm ? 12 : 0)) * 60 + Number(m ?? 0); }, T = '(\\d{1,2})(?::(\\d\\d))? ?(am|pm)?';
  const both = w.match(new RegExp(`(?:\\b(?:only|just|from|between|hours|goes out)\\b |^ )(?:from |between )?${T} ?(?:to|until|till|and|-) ?${T}(?! ?(?:min|hour|day|week|month|times|stars|percent|%))`)), after = !both && w.match(new RegExp(`\\b(?:only after|not before|never before|from) ${T}(?! ?(?:min|hour|day|week|month|to |-|\\d))`)), before = !both && w.match(new RegExp(`\\b(?:only before|only until|not after|never after|not later than) ${T}(?! ?(?:min|hour|day|week|month))`));
  let from: number | undefined, to: number | undefined; if (both) { from = at(both[1], both[2], both[3]); to = at(both[4], both[5], both[6], true); if (to <= from) to += 720; } if (after) from = at(after[1], after[2], after[3]); if (before) to = at(before[1], before[2], before[3], true);
  if (!both && !after && !before) { const part = w.match(/\bonly (?:in |during )?(?:the )?(mornings?|afternoons?|evenings?)\b/)?.[1]; if (part) [from, to] = /^m/.test(part) ? [540, 720] : /^a/.test(part) ? [720, 1080] : [1020, 1260]; }
  const any = /\b(any hour|day and night|at night too|also at night|24 ?\/? ?7|24 hours|any time|always)\b/.test(w), open = /\b(office|working|business|opening) hours\b|only (when we're open|in the day|during the day)|not at night/.test(w); if (!days && from === undefined && to === undefined) return any ? ANY_HOUR : open ? OPEN : undefined;
  const base: Hours = any ? ANY_HOUR : OPEN, l = base.map((h, d) => { if (!h && d !== 5) return null; if (d > 5 || (days && !days.includes(d))) return null; const end = d === 5 ? 780 : 1440, a = from ?? h?.[0] ?? 540, b = Math.min(to ?? h?.[1] ?? 780, end); return b > a ? [a, b] : null; }) as Hours; return l.some(Boolean) ? l : undefined;
}

/** Puts his words and the account together: names that are on the team, steps that are on the board, and a sentence instead of "tell Rivky". */
function settle(l: Step[], remarks: Remark[], unanswered = false): Step[] {
  const s = store();
  return l.map((x) => {
    const y = { ...x, ...(x.yes ? { yes: settle(x.yes, remarks, x.test?.of === 'answered' && x.test.not) } : {}), ...(x.no ? { no: settle(x.no, remarks) } : {}) }, words = x.text ?? '';
    if (['notify', 'task', 'assign'].includes(x.kind)) {
      const name = x.kind === 'assign' ? words.replace(/^(to|the)\s+/i, '').split(' ')[0] : x.kind === 'task' ? words.match(/\bfor ([A-Z][a-z'’-]{2,})/)?.[1] : nameIn(words) ?? nameIn(x.label), who = name ? staff(name) : /\b(me|the owner|boss)\b/i.test(words) ? s.users.find((u) => u.isCurrentUser) : undefined;
      if (who) y.userId = who.id; else if (name) remarks.push({ text: `Nobody on your team is called ${name}.${x.kind === 'assign' ? '' : x.kind === 'task' ? ' So it goes to whoever has the customer.' : ' So everybody hears it.'}`, hire: name });
      if (x.kind === 'notify') { const said = words.replace(/^(please )?(tell|notify|let|remind|alert)\s+(?:my\s+|the\s+)?[\w'’-]+\s*(know\s*)?(that\s+|about\s+|to\s+)?[:,]?\s*/i, '').trim(); y.text = said ? said[0].toUpperCase() + said.slice(1) : unanswered ? "Didn't answer yet. Please call." : 'Please have a look.'; }
      if (x.kind === 'task' && words) { const t = words.replace(/\b(him|her|them|the customer)\b/i, '{first}').replace(/^make a (?:task|to.?do)(?: to| for| that)?:?\s*/i, '') || 'Call {first}'; y.text = t[0].toUpperCase() + t.slice(1); }
    }
    if (x.kind === 'deal.move') { const to = stageOf(words, s.pipelines); if (to) y.text = to.name; else remarks.push({ text: `There's no step called "${words}" on your board. There's ${list(s.pipelines[0].stages.map((z) => z.name))}.` }); }
    if (x.kind === 'whatsapp' || x.kind === 'sms' || x.kind === 'email') y.text = words.trim();
    return y;
  });
}

function starts(when: string, t: Trigger, remarks: Remark[], /** A condition on the stars stands right under it. */ sorted = false): Trigger | undefined {
  const s = store();
  if (t.kind === 'contact.created' && !/\b(new|first|adds?|added|joins?|signs? up|leads?|calls?|comes? in)\b/i.test(when)) { remarks.push({ text: `I didn't understand what starts it: "${when}". Pick it in the first box.` }); return undefined; }
  if (t.kind === 'deal.stage' && t.only) { const to = stageOf(t.only, s.pipelines); if (to) t.only = to.name; else { remarks.push({ text: `There's no step called "${t.only}" on your board, so it starts with every move for now. There's ${list(s.pipelines[0].stages.map((x) => x.name))}.` }); t.only = undefined; } }
  if (t.kind === 'review.received' && !t.only && !sorted && /\b(bad|angry|low|poor)\b/i.test(when)) remarks.push({ text: 'It starts with every review for now. Pick the stars in the first box.' });
  if (!t.label) t.label = triggerLine(t); return t;
}

/** Steps out of one or several lines. What isn't understood is left out and said. `kind`: what starts the one they go into. */
export function hearSteps(words: string | string[], remarks: Remark[], trigger?: Trigger): Step[] {
  const l = Array.isArray(words) ? words : [words];
  // "not when it's family", "only when he's new": everything after it hangs on it
  if (/^(not|unless|only)\b/i.test(l[0] ?? '')) { const good: string[] = []; for (const p of Array.isArray(words) ? words : partsOf(words)) if (/^(if|unless|only|not)\b/i.test(p) || !strange(p)) good.push(p); else remarks.push({ text: `I didn't understand "${p}", so I left it out.` }); return settle(stepsFromWords(good), remarks); }
  return stepsOut(readParts('', oneLine(l.join('; ')), around(), trigger), remarks);
}

export const around = (): Around => { const s = store(); return { team: s.users.map((u) => u.name.split(' ')[0]), owner: (s.users.find((u) => u.isCurrentUser) ?? s.users[0])?.name.split(' ')[0] ?? 'me' }; };
/** A rule the way he says it, in one breath. */
export const hearRule = (sentence: string): Plan => planOf(readRule(sentence, around()));
/** What starts it and what happens, already apart: "text them: Sorry we missed you; wait 1 hour; if they didn't answer, tell Rivky". */
/** `hire`: a name he says who isn't on the team comes onto it. `only`: for whom it's meant at all. */
export function hearParts(when: string, steps: string, o: { hire?: boolean; only?: string } = {}): Plan {
  const p = readOutline(when, steps, { ...o, loose: (w, t) => hearSteps(w, [], t) }); if (!p) return heardParts(when, steps);
  const t = p.trigger ?? { id: 'none', kind: 'contact.created' as const, label: '' }; if (!p.trigger) p.remarks.push({ text: `I didn't understand what starts it: "${when}". Pick it in the first box.` }); return { ...p, name: p.name || ruleName(t, p.steps), whole: true };
}
const heardParts = (when: string, steps: string): Plan => planOf(readParts(when && !/^(when|if|every|each|once|as soon|after|before|on|the|\d)/i.test(when) ? `When ${when}` : when, oneLine(steps), around()));
/** Lines with ; between and words after a colon, as one sentence with the words in quotes. */
function oneLine(steps: string): string {
  const l = steps.split(/\s*[;\n]\s*/).filter(Boolean), one = l.length > 1 || /^[^:"]{0,24}:/.test(steps) ? l.map((x) => x.replace(/^((?:then |and )?(?:if [^,:]+,\s*|otherwise,?\s*)?)(?:a )?task\b/i, '$1make a task').replace(/^((?:then |and )?(?:if [^,:]+,\s*|otherwise,?\s*)?)(?:an? )?invoice:?\s+(?!him|her|them)(?:for )?/i, '$1send him an invoice for ').replace(/^((?:then |and )?(?:if [^,:]+,\s*)?(?:text|message|write|e-?mail|whats ?app|tell|answer|send|say|ask|remind)\b[^:"]{0,40}):\s*(?!")(.+)$/i, '$1: "$2"').replace(/^((?:then |and )?(?:if [^,:]+,\s*|otherwise,?\s*)?make a task\b[^:"]{0,40}):\s*(?!")(.+)$/i, '$1: "$2"')).join('; ') : steps; return one;
}
/** The pieces put together with the account: who is on the team, which steps the board has, and what couldn't be understood, said plainly. */
export function planOf(h: Heard): Plan {
  const s = store(), remarks: Remark[] = [], trigger = h.trigger ? starts(h.when, h.trigger, remarks, h.nodes.some((n) => 'if' in n && n.if.of === 'stars')) : undefined;
  const steps = stepsOut(h, remarks), hours = h.hours ? hoursFrom(h.hours) : h.anyHour ? ANY_HOUR : undefined;
  if (!steps.some((x) => !x.kind.startsWith('wait')) && !remarks.length) remarks.push({ text: 'You didn\'t say what should happen. Add it with the +.' });
  const t: Trigger = trigger ?? { id: 'none', kind: 'contact.created', label: '' };
  return { name: trigger ? ruleName(t, steps) : steps.length ? `New workflow, ${(steps.find((x) => !x.kind.startsWith('wait')) ?? steps[0]).label.replace(/^Send an? /, '').toLowerCase()}` : 'New workflow', trigger, steps, hours, remarks, goesOn: steps.some((x, i) => i < steps.length - 1 && x.kind === 'if' && ['answered', 'stars', 'paid', 'booked', 'signed', 'us'].includes(x.test?.of ?? '') && steps.slice(i + 1).some((y) => y.kind !== 'if')) };
}
/** The pieces as boxes, with the people and the board there really are. */
function stepsOut(h: Heard, remarks: Remark[]): Step[] {
  const s = store(), person = (name: string): ID | undefined => { const role = name.match(/^my (.+)$/i)?.[1]; return (role ? s.users.find((u) => u.title?.toLowerCase().includes(role.toLowerCase().replace(/s$/, ''))) : staff(name))?.id; };
  for (const name of namesIn(h.nodes)) if (!person(name)) { const role = name.match(/^my (.+)$/i)?.[1]; remarks.push(role ? { text: `I don't see who your ${role} is, so it goes to whoever has the customer. Pick the person in that box.` } : { text: `Nobody on your team is called ${name}. So it goes to whoever has the customer.`, hire: name }); }
  h.notes.forEach((text) => remarks.push({ text })); return board(boxes(h.nodes, person), remarks);
}
/** The names of his own board. */
const board = (l: Step[], remarks: Remark[]): Step[] => l.map((x) => {
  const y = { ...x, ...(x.yes ? { yes: board(x.yes, remarks) } : {}), ...(x.no ? { no: board(x.no, remarks) } : {}) }; if (x.kind !== 'deal.move') return y;
  const to = stageOf(x.text ?? '', store().pipelines); if (to) y.text = to.name; else if (!/^(won|lost)$/i.test(x.text ?? '')) remarks.push({ text: `There's no step called "${x.text}" on your board. There's ${list(store().pipelines[0].stages.map((z) => z.name))}.` }); return y;
});

/** The step he means: "the text", "the second wait", "step 3", or words that stand in it. */
export function findStep(w: Workflow, words: string): Step | undefined {
  const all = allSteps(w.steps), q = words.toLowerCase().replace(/^(the|that|my)\s+/, ''), nth = ({ first: 0, second: 1, third: 2, fourth: 3 } as Record<string, number>)[q.match(/\b(first|second|third|fourth)\b/)?.[1] ?? ''] ?? 0, last = /\blast\b/.test(q), no = q.match(/\bstep\s*(\d+)/)?.[1] ?? q.match(/^(\d+)$/)?.[1];
  if (no) return all[Number(no) - 1];
  const KIND: [RegExp, Step['kind'][]][] = [[/\b(wait|days?|hours?|minutes?|time)\b/, ['wait', 'wait.reply']], [/\b(text|sms)\b/, ['sms']], [/e-?mail/, ['email']], [/whats/, ['whatsapp']], [/review/, ['review']], [/condition|\bif\b|unless/, ['if']], [/task|to.?do/, ['task']], [/\btag/, ['tag', 'untag']], [/invoice|bill/, ['invoice']], [/note/, ['note']], [/stop|end/, ['stop']], [/book|link/, ['book']], [/tell|team|office/, ['notify']], [/message/, ['sms', 'whatsapp', 'email']], [/ticket/, ['ticket']], [/deal|board/, ['deal.move', 'deal.add']]];
  const inIt = q.length > 2 ? all.find((s) => s.text?.toLowerCase().includes(q)) : undefined; if (inIt) return inIt;
  const kinds = KIND.find(([re]) => re.test(q))?.[1], fit = kinds ? all.filter((s) => kinds.includes(s.kind)) : /\b(first|second|third|fourth|last|step)\b/.test(q) ? all : all.filter((s) => q.split(/\W+/).some((x) => x.length > 3 && `${s.label} ${s.text ?? ''}`.toLowerCase().includes(x)));
  return last ? fit[fit.length - 1] : fit[nth];
}

/** All the steps he means: "all the texts", "both waits", "everything after the wait", "from the email on", or just one. */
export function findSteps(w: Workflow, words: string): Step[] {
  const all = allSteps(w.steps), q = words.toLowerCase().trim(), after = q.match(/^(?:all|everything|every(?: step)?|all (?:the )?steps?)?\s*(?:that comes )?(after|behind|below|from)\s+(.+?)(?:\s+(?:on|down|to the end))?$/);
  if (after) { const x = findStep(w, after[2]); if (!x) return []; const row = (l: Step[]): Step[] | undefined => { const i = l.findIndex((y) => y.id === x.id); if (i >= 0) return l.slice(after[1] === 'from' ? i : i + 1); for (const y of l) { const r = row(y.yes ?? []) ?? row(y.no ?? []); if (r) return r; } return undefined; }; return row(w.steps ?? []) ?? []; }
  if (/^(all|every|each|both)\b/.test(q)) { const rest = q.replace(/^(all|every|each|both)( of)?( the| them| its?)?\s*/, '').replace(/s$/, ''); if (!rest || /^(step|thing|box|them|it)/.test(rest)) return w.steps ?? []; const one = findStep(w, rest); if (!one) return []; const like = all.filter((x) => (one.kind.startsWith('wait') ? x.kind.startsWith('wait') : x.kind === one.kind || (/message/.test(rest) && ['sms', 'whatsapp', 'email'].includes(x.kind)))); return like; }
  const one = findStep(w, words); return one ? [one] : [];
}

/** Where he wants it: "before the text", "after the wait", "first", "at the end", "if yes". */
export function findPlace(w: Workflow, words = ''): Where | undefined {
  const q = words.toLowerCase(), steps = w.steps ?? [];
  const branch = q.match(/\b(?:if|when|under|in)\s+(?:the\s+)?(yes|no)\b/)?.[1] as 'yes' | 'no' | undefined, fork = allSteps(steps).find((s) => s.kind === 'if'); if (branch && fork) return { inside: fork.id, branch };
  const m = q.match(/\b(before|in front of|after|below|behind)\s+(.+)$/), at = m && findStep(w, m[2]);
  if (m && at) { if (/after|below|behind/.test(m[1])) return { after: at.id }; const seek = (l: Step[], first: Where): Where | undefined => { for (let i = 0; i < l.length; i++) { if (l[i].id === at.id) return i ? { after: l[i - 1].id } : first; for (const b of ['yes', 'no'] as const) { const r = seek(l[i][b] ?? [], { inside: l[i].id, branch: b, first: true }); if (r) return r; } } return undefined; }; return seek(steps, { first: true }); }
  if (/\b(first|top|beginning|start|before (that|everything|it))\b/.test(q)) return { first: true };
  return undefined;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], list_ = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);
/** "Not on Fridays" changed exactly that, and so it says exactly that. */
function hoursDiff(was: Hours, now: Hours): string { const off = DAY_NAMES.filter((_, i) => was[i] && !now[i]), on = DAY_NAMES.filter((_, i) => !was[i] && now[i]), i = now.findIndex((x, d) => x && was[d] && (x[0] !== was[d]![0] || x[1] !== was[d]![1])); return [off.length ? `nothing goes out on ${list_(off)} any more` : '', on.length ? `it goes out on ${list_(on)} too` : '', i >= 0 || (!off.length && !on.length) ? `it goes out ${hoursLine(now)}` : ''].filter(Boolean).join(', and '); }
/** What a change did, in a few words, and the box it happened at. */
export interface Changed { did: string; at?: ID; remarks: Remark[] }
/** Changes an automation the way he says it: "make it five days", "not when it's family", "take out the email", "then tell Rivky". */
export function changeByWords(id: ID, sentence: string): Changed {
  const quick = adjust(id, sentence); if (quick) return quick; const s = store(), w = s.workflows.find((x) => x.id === id)!, words = sentence.trim().replace(/[.!]+$/, '').replace(/^(please|and|then|also|ok|now|can you|could you|i want)\b[\s,]*/i, ''), low = words.toLowerCase(), remarks: Remark[] = [];
  const hours = hoursFrom(low); if (hours && !/\b(text|send|tell|write)\b/.test(low)) { const was = w.hours ?? s.account.hours ?? OPEN; s.updateWorkflow(id, { hours }); return { did: hoursDiff(was, hours), remarks }; }
  const called = words.match(/^(?:call it|name it|rename (?:it )?to)\s+(.+)$/i); if (called) { const name = called[1].replace(/^["“]|["”]$/g, ''); s.updateWorkflow(id, { name }); return { did: `it's called "${name}" now`, remarks }; }
  const out = low.match(/^(?:take (?:out|away|off)|remove|delete|without|drop|no)\s+(.+?)(?:\s+(?:out|away))?$/) ?? low.match(/^take\s+(.+?)\s+(?:out|away)$/);
  if (out) { const x = findStep(w, out[1]); if (!x) return { did: '', remarks: [{ text: `I don't see "${out[1]}" in here.` }] }; s.removeStep(id, x.id); return { did: `took out "${x.kind.startsWith('wait') ? `wait ${spell(x.minutes ?? 1440)}` : x.label}"`, remarks }; }
  const waits = allSteps(w.steps).filter((x) => x.kind.startsWith('wait')), m = minutesIn(low);
  if (m && waits.length && !/^(wait|text|send|tell|then|add|put|if|after)\b/.test(low) && !/\b(text|send|tell|write)\b/.test(low)) { const x = waits[/second/.test(low) ? 1 : /last/.test(low) ? waits.length - 1 : 0] ?? waits[0]; s.updateStep(id, x.id, { minutes: m }); return { did: `it waits ${spell(m)} now`, at: x.id, remarks }; }
  if (m && !waits.length && /^(make|change|set) (it|that|the wait)\b/.test(low)) return { did: '', remarks: [{ text: `There's no wait in it. Should I put one in, ${spell(m)}?` }] };
  const say = words.match(/^(?:change|make|let) (?:the )?(?:text|message|email|words?)(?: say| to| into|:)*\s+["“]?(.+?)["”]?$/i); if (say) { const x = allSteps(w.steps).find((y) => ['sms', 'whatsapp', 'email', 'review'].includes(y.kind)); if (x) { const text = say[1].replace(/^(say|to)\s+/i, ''); s.updateStep(id, x.id, { text: text[0].toUpperCase() + text.slice(1) }); return { did: `the ${STEP_LABEL[x.kind].replace(/^\w+ (an? )?/, '')} says "${text}" now`, at: x.id, remarks }; } }
  const more = words.match(/^(?:start (?:it )?(?:also )?)?(?:when(?:ever)?|also when)\s+(.+)$/i); if (more && !/,/.test(more[1])) { const t = starts(more[1], startOf(more[1])!, remarks); if (t) { s.updateWorkflow(id, { triggers: [...(w.triggers ?? []), t] }); return { did: `it also starts when ${more[1]}`, at: t.id, remarks }; } return { did: '', remarks }; }
  const lead = words.match(/^((?:before|after) (?:the|that|step) [\w\s]+?),\s*(.+)$/i); if (lead && findPlace(w, lead[1])) return changeByWords(id, `${lead[2]} ${lead[1]}`);
  const place = words.match(/\s*,?\s*\b((?:before|after|in front of)\s+(?:the|that|step)\s+[\w\s]+|at the (?:end|beginning|top)|first)$/i), body = (place && !/^(wait|if)/.test(low) ? words.slice(0, place.index) : words).replace(/^(add|put in|put|insert)\s+(a |an )?(step\s*)?[:,]?\s*/i, ''), where = findPlace(w, place?.[1]);
  const steps = hearSteps(/^(tag|text|email|note|task|wait|if|not|unless)/i.test(body) || !/^(add|put)/i.test(words) ? body : `make a ${body}`, remarks, w.triggers?.[0]); if (!steps.length) return { did: '', remarks: remarks.length ? remarks : [{ text: 'I didn\'t get what should change.' }] };
  for (const x of steps) if ((x.kind === 'sms' || x.kind === 'whatsapp' || x.kind === 'email') && (!x.text || x.text === USUAL[x.kind])) { const t = wordsFor(w); if (t) x.text = t; }
  const whole = (w.steps ?? []).length === 1 && w.steps![0].kind === 'if' && !w.steps![0].no?.length && w.triggers?.[0]?.kind !== 'ivr' ? w.steps![0] : undefined; /* it stands in "only when it isn't Friday": what comes in new holds only then too */ let at: Where = where ?? (/^(not|unless|only)\b/.test(low) ? { first: true } : whole ? { inside: whole.id, branch: 'yes' } : {}), first: ID | undefined;
  for (const x of steps) { const put = store().addStep(id, x, at); first ??= put.id; at = { after: put.id }; }
  const by = steps.length === 1 && { sms: 'a text', whatsapp: 'a WhatsApp', email: 'an email' }[steps[0].kind as 'sms']; if (by) return { did: `${whoGets(w)} gets ${by} now too`, at: first, remarks };
  return { did: `put in: ${steps.map((x) => (x.kind.startsWith('wait') ? `wait ${spell(x.minutes ?? 1440)}` : x.label.toLowerCase())).join(', ')}`, at: first, remarks };
}

/**
 * A rule in the owner's own words becomes real steps: "text him: ...", "wait 2 days",
 * "if he didn't answer, call him", "tell Rivky". Used by the ready rules, by "Build using AI"
 * and by the assistant, so all three make the same thing.
 */
import type { ID, Run, Step, StepKind, Trigger, TriggerKind, Workflow } from '@/types';
import type { PlanStep } from './business';
import { condWords } from './conds';
import { DAY, MIN, nextOpen, overRest } from './hours';
import { MORE_LABEL, moreInWords } from './moreSteps';
import { isMore, STARTS, startInWords } from './starts';

let seq = 0;
const id = (p: string) => `${p}_new_${Date.now().toString(36)}${(++seq).toString(36)}`;

export const TRIGGERS: { kind: TriggerKind; label: string; group: string; says: RegExp; beta?: boolean }[] = [
  { kind: 'call.missed', label: 'Missed call', group: 'Calls', says: /miss(es|ed)? (a |the |my |his |our )?call|call(s|ed)? (is |was |gets? )?missed|(nobody|no ?one|don'?t|didn'?t|can'?t|not) (picks?|pick(ed)?|answers?|answer(ed)?|get to)( up)?( the phone)?|unanswered call/i },
  { kind: 'appointment.noshow', label: "Didn't show up", group: 'Calendar', says: /no.?show|(didn'?t|doesn'?t|don'?t|not) (show|come)|forgot to come/i },
  { kind: 'appointment.before', label: 'Before an appointment', group: 'Calendar', says: /before (the |an |his |her |their |every )?(appointment|visit|booking|fitting|meeting)|(day|night|evening|hours?|minutes?) before|remind.*(appointment|booking)/i },
  { kind: 'appointment.cancelled', label: 'Appointment cancelled', group: 'Calendar', says: /cancel/i },
  { kind: 'appointment.done', label: 'Appointment done', group: 'Calendar', says: /(after|when) (the |an |his |every )?(appointment|visit|fitting|meeting)( is (over|done|finished))?|was here/i },
  { kind: 'appointment.booked', label: 'Appointment booked', group: 'Calendar', says: /\bbook(s|ed)?\b|makes? an appointment|appointment is made/i },
  { kind: 'visit.status', label: 'Field service visit', group: 'Field service', beta: true, says: /on (the|his|my|our) way|worker (leaves|arrives)|visit (is )?(done|finished|starts)/i },
  { kind: 'job.status', label: 'Field service job', group: 'Field service', beta: true, says: /job (is )?(done|finished|closed|ready)|after (every|each|the|a|an) job\b|finish(es|ed) (the |a )?(job|work)/i },
  { kind: 'request.created', label: 'Field service request', group: 'Field service', beta: true, says: /request (comes|came) in|new request/i },
  { kind: 'invoice.overdue', label: 'Invoice overdue', group: 'Money', says: /(not|isn'?t|didn'?t|doesn'?t|hasn'?t|don'?t|hasn'?t been) (pay|paid)|overdue|late (bill|invoice|payment)|unpaid|owes?/i },
  { kind: 'invoice.paid', label: 'Invoice paid', group: 'Money', says: /pays?\b|paid|payment comes|money comes/i },
  { kind: 'estimate.accepted', label: 'Estimate accepted', group: 'Money', says: /(accepts?|accepted|says? yes|said yes|signs?|signed).*(estimate|quote|price|offer)|(estimate|quote|price|offer).*(accepted|signed|yes)/i },
  { kind: 'document.signed', label: 'Paper signed', group: 'Money', says: /sign(s|ed)?\b/i },
  { kind: 'estimate.sent', label: 'Estimate sent', group: 'Money', says: /(send|sent|gave|give|got|gets).*(estimate|quote|price|proposal)|(estimate|quote|price|proposal).*(sent|out|goes)/i },
  { kind: 'invoice.sent', label: 'Invoice sent', group: 'Money', says: /(send|sent|gets?).*(invoice|bill)|(invoice|bill).*(sent|goes out)/i },
  { kind: 'review.received', label: 'Review received', group: 'Reviews', says: /review|stars?\b/i },
  { kind: 'form.submitted', label: 'Form sent in', group: 'Website', says: /form|website|site|signs? up|fills?/i },
  { kind: 'deal.still', label: 'Deal stands still', group: 'Deals', says: /^(?!.*\btag).*(sits|stands|stuck|still|nothing happens|doesn'?t move|quiet) ?(too long|for)?|no movement|cold/i },
  { kind: 'deal.won', label: 'Deal won', group: 'Deals', says: /won|says? yes|said yes|closes?\b/i },
  { kind: 'deal.lost', label: 'Deal lost', group: 'Deals', says: /lost|says? no|said no/i },
  { kind: 'deal.stage', label: 'Deal moved to a step', group: 'Deals', says: /moves? to|gets? to|reaches|step|stage|column/i },
  { kind: 'deal.created', label: 'New deal', group: 'Deals', says: /new (deal|job|order|lead)|deal is (made|created)/i },
  { kind: 'birthday', label: 'Birthday', group: 'Customers', says: /birthday|anniversary/i },
  { kind: 'list.date', label: 'A date in a list', group: 'Customers', says: /(lease|policy|warranty|license|permit|contract|insurance).*(ends?|expires?|runs? out|over)|expires?|runs? out|days? before .*(date|end)/i },
  { kind: 'ticket.created', label: 'New ticket', group: 'Tickets', says: /complain|ticket|problem comes/i },
  { kind: 'tag.added', label: 'Tag added', group: 'Customers', says: /tag/i },
  { kind: 'message.in', label: 'Customer wrote', group: 'Messages', says: /writes?|wrote|texts? (me|us|in)|messages? (comes|me|us)|asks?|answers?|repl(y|ies)/i },
  // the rest of them: src/data/starts.ts reads those
  ...[...new Map([...STARTS.filter((x) => isMore(x.kind) && x.only), ...STARTS.filter((x) => isMore(x.kind) && !x.only)].map((x) => [x.kind, x])).values()].map((x) => ({ kind: x.kind, label: x.real, group: x.group, says: /(?!)/, beta: x.beta })),
  { kind: 'contact.created', label: 'New customer', group: 'Customers', says: /new (customer|contact|client|person|patient|tenant|student)|somebody|someone|calls?\b/i },
];

export const STEP_LABEL: Record<StepKind, string> = {
  sms: 'Send a text', email: 'Send an email', whatsapp: 'Send a WhatsApp', notify: 'Tell the team', review: 'Ask for a review', wait: 'Wait', 'wait.reply': 'Wait for an answer', if: 'If / else',
  tag: 'Add a tag', untag: 'Remove a tag', note: 'Write a note', task: 'Make a task', assign: 'Give to a person', 'deal.add': 'Start a deal', 'deal.move': 'Move the deal', book: 'Send the booking link', invoice: 'Send an invoice', estimate: 'Send an estimate', document: 'Send a paper to sign', ai: 'AI writes the answer', ticket: 'Open a ticket', stop: 'Stop here',
  appointment: 'Book an appointment', crowd: 'Ask several at once', list: 'Change a list', draft: 'Write it, a person sends it', ...MORE_LABEL,
};

const NUM: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, 'a couple of': 2, half: 0.5 };
/** "two days", "half an hour", "20 minutes" in minutes. */
export function minutesIn(words: string): number | undefined {
  const w = words.toLowerCase();
  if (/half an? hour/.test(w)) return 30;
  if (/tomorrow|next day|(a|the) day (after|later|before)/.test(w)) return 1440;
  const m = w.match(/(\d+(?:\.\d+)?|a couple of|an?|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty)[\s-]*(min|hour|hr|day|week|month|year)/);
  if (!m) return undefined;
  const n = Number(m[1]) || NUM[m[1]] || 1;
  return Math.round(n * { min: 1, hou: 60, hr: 60, day: 1440, wee: 10080, mon: 43200, yea: 525600 }[(m[2] === 'hr' ? 'hr' : m[2].slice(0, 3)) as 'min']);
}
export const spell = (m: number): string => (m >= 259200 && m < 525600 && m % 43200 === 0 ? `${m / 43200} months` : m >= 525600 && m % 525600 === 0 ? `${m / 525600} year${m > 525600 ? 's' : ''}` : m % 10080 === 0 && m >= 10080 ? `${m / 10080} week${m > 10080 ? 's' : ''}` : m >= 1440 && m % 1440 === 0 ? `${m / 1440} day${m > 1440 ? 's' : ''}` : m >= 60 && m % 60 === 0 ? `${m / 60} hour${m > 60 ? 's' : ''}` : `${m} minutes`);

export function triggerFromWords(words: string): Trigger {
  const more = startInWords(words.trim().replace(/^(?:and |or )?(?:when(?:ever)?|if|as soon as|every time|after|once)\s+/i, '')); if (more) return { id: id('trg'), label: words.trim(), ...more };
  const t = TRIGGERS.find((x) => x.says.test(words)) ?? TRIGGERS[TRIGGERS.length - 1];
  const m = minutesIn(words);
  const only = t.kind === 'tag.added' ? words.match(/tag(?:ged)?\s+(?:as |with |called )?["“]([^"”]+)["”]/i)?.[1] ?? words.match(/tag(?:ged)?\s+(?:as|with|called)\s+(\w+)/i)?.[1] : t.kind === 'visit.status' ? (/way|leaves/i.test(words) ? 'onway' : /arrive|start/i.test(words) ? 'checkedin' : 'completed') : t.kind === 'review.received' ? words.match(/\b([1-5])[\s-]*stars?/i)?.[1] : undefined;
  const stage = t.kind === 'deal.stage' ? words.match(/(?:to|at|reaches|column|step|stage)\s+["“]?([^"”,.]+)["”]?\s*$/i)?.[1]?.trim() : undefined;
  return { id: id('trg'), kind: t.kind, label: words.trim() || t.label, ...(stage ?? only ? { only: stage ?? only } : {}), ...(t.kind === 'appointment.before' ? { minutes: m ?? 1440 } : t.kind === 'invoice.overdue' ? { minutes: m ?? 0 } : t.kind === 'deal.still' ? { minutes: m ?? 10080 } : t.kind === 'list.date' ? { minutes: m ?? 43200 } : {}) };
}

const quoted = (s: string) => s.match(/["“]([^"”]+)["”]/)?.[1] ?? s.match(/:\s*(.+)$/)?.[1]?.trim();
const cut = (s: string) => s.replace(/^(then|and|and then|after that)\b[\s,]*/i, '').trim();

const DO = "wait|text|send|write|e-?mail|whats ?app|tell|notify|tag|call|ask|move|make|give|stop|open|remind|put|start|take|let|say|book|print|post|order|invoice|bill";
/** "he didn't answer, call him" and "he didn't answer call him": what has to be true, and what happens then. */
export function cutCondition(body: string): [test: string, then: string] {
  const m = body.match(/,\s*(?:then\s+)?|\s+then\s+/i); if (m) return [body.slice(0, m.index).trim(), body.slice(m.index! + m[0].length).trim()];
  const words = body.trim().split(/\s+/), verb = new RegExp(`^(${DO})$`, 'i');
  for (let i = 1; i < words.length - 1; i++) if (verb.test(words[i]) && !/(n'?t|^not|^to|^he|^she|^they|^we|^i|^you|^a|^the)$/i.test(words[i - 1])) return [words.slice(0, i).join(' '), words.slice(i).join(' ')];
  return [body.trim(), ''];
}

/** One line of words, one step. */
export function stepFromWords(line: string): Step {
  const w = cut(line), low = w.toLowerCase(), said = quoted(w), m = minutesIn(low);
  const make = (kind: StepKind, rest: Partial<Step> = {}): Step => ({ id: id('st'), kind, label: STEP_LABEL[kind], ...rest });
  const cond = low.match(/^(?:only )?(if|unless|when|not when|not if)\b(.*)/);
  if (cond) {
    const neg = /^(unless|not)/.test(cond[1]), body = w.slice(w.length - cond[2].length), [testWords, rest] = cutCondition(body), test = testWords.toLowerCase(), named = quoted(testWords);
    const not = /\b(no|not|didn'?t|doesn'?t|hasn'?t|don'?t|isn'?t|nobody)\b/.test(test) !== neg;
    const heardNo = /\b(says?|answers?|writes?|repl(?:y|ies))\s+["“]?(no|yes|he can'?t|can'?t|stop|c)\b/.exec(test), t: Step['test'] = heardNo ? { of: 'says', value: /^(yes|c)$/.test(heardNo[2]) ? 'yes' : heardNo[2] === 'stop' ? 'stop' : 'no', not: neg !== /(n'?t|\bnot)\s+(say|answer|write|reply)/.test(test) } : /answer|repl|wrote|write|respon/.test(test) ? { of: 'answered', not } : /pa(id|y|ys)\b/.test(test) ? { of: 'paid', not } : /tag/.test(test) ? { of: 'tag', value: named ?? test.replace(/.*tag(ged)?\s*(as|with)?/, '').trim(), not } : /says?|asks?/.test(test) ? { of: 'says', value: named ?? test.replace(/.*(says?|asks?)\s*(about|for)?/, '').trim(), not } : /from (google|facebook|instagram|website|referral)/.test(test) ? { of: 'source', value: test.match(/from (\w+)/)?.[1], not } : { of: 'custom', value: test.replace(/^\s*(he|she|it|they)('s| is| are)?\s*/, '').trim(), not };
    // "not when it's family" alone means: then nothing happens
    if (neg && !rest) return make('if', { label: `If ${testWords.trim()}`, test: { ...t, not: !not }, yes: [make('stop')], no: [] });
    return make('if', { label: w[0].toUpperCase() + w.slice(1, w.length - body.length).trimEnd() + (body.startsWith(' ') ? '' : ' ') + ` ${testWords.trim()}`.replace(/^\s+/, ' '), test: t, yes: rest ? [stepFromWords(rest)] : [], no: [] });
  }
  if (/^wait\b|^after\b|^give (him|her|them) (a|one|two|\d)/.test(low)) return /answer|repl/.test(low) ? make('wait.reply', { minutes: m ?? 1440 }) : make('wait', { minutes: m ?? 1440 });
  if (/^(stop|end|that'?s it|nothing)/.test(low)) return make('stop');
  if (/^(cancel|take off|call off)\b.*\b(appointment|visit|time|booking)\b/.test(low)) return make('appointment', { label: 'Cancel the appointment', text: 'cancel' });
  const how = low.match(/^(?:send (?:him|her|them|the customer)? ?(?:a |an )?)?(text|sms|e-?mail|whats ?app)\b/); // how it goes out counts more than what it's about
  if (how) return make(/mail/.test(how[1]) ? 'email' : /whats/.test(how[1]) ? 'whatsapp' : 'sms', { text: said ?? words(w) });
  if (/^(draft|write)\b.*\b(wait|don'?t send|he sends|i send|you send|press send)/.test(low)) return make('draft', { text: said });
  if (/^ask (who(ever)?\b(?! (he|she|it|they) )|several|everybody|everyone|all|\d+|up to|the (others|rest|first|ones))\b/.test(low)) return make('crowd', { text: said, max: Number(low.match(/\d+/)?.[0]) || 8 });
  const list = w.match(/^change (?:the )?(?:list )?([^:]+):\s*(.+)$/i);
  if (list && /[=+-]/.test(list[2])) return make('list', { list: list[1].trim(), set: Object.fromEntries(list[2].split(/,\s*/).map((x) => x.match(/^(.+?)\s*([=+-].*)$/)).filter((x): x is RegExpMatchArray => !!x).map((x) => [x[1].trim(), x[2].replace(/^=\s*/, '=')])) });
  if (/^(book|put (him|her|them) (in|on the calendar))\b/.test(low) && !/link/.test(low)) return make('appointment', { text: said });
  if (/review/.test(low)) return make('review', { text: said });
  if (/\btag\b/.test(low)) return make(/take|remove|off/.test(low) ? 'untag' : 'tag', { text: said ?? low.replace(/.*tag(ged)?\s*(it|him|her|them)?\s*(as|with|called|named)?/, '').trim() });
  if (/(tell|let|notify|remind|alert)\b(?! (the )?(customer|him|her|them)\b)/.test(low) && !/^text/.test(low)) return make('notify', said ? { text: said, label: w.split(/[:"“]/)[0].trim() } : { text: w });
  if (/task|to.?do|call (him|her|them|the customer|back)|has to call|follow up by phone/.test(low)) return make('task', { text: said ?? w });
  if (/^give (it |the (chat|deal|job|customer) )?to |assign/.test(low)) return make('assign', { text: w.replace(/.*\bto\s+/i, '') });
  if (/move/.test(low)) return make('deal.move', { text: said ?? w.replace(/.*\bto\s+/i, '') });
  if (/(start|make|open|new).*(deal|job|order)/.test(low)) return make('deal.add', { text: said });
  if (/ticket/.test(low)) return make('ticket', { text: said ?? w });
  if (/book|link.*time|pick a time|appointment/.test(low)) return make('book', { text: said });
  if (/invoice|bill|pay(ment)? link|button to pay/.test(low)) return make('invoice', { text: said });
  if (/estimate|quote/.test(low)) return make('estimate', { text: said });
  if (/sign|contract|paper/.test(low)) return make('document', { text: said });
  if (/\bai\b/.test(low)) return make('ai', { text: said ?? w });
  if (/note|write down/.test(low)) return make('note', { text: said ?? w });
  if (/e-?mail/.test(low)) return make('email', { text: said ?? words(w) });
  if (/whats ?app/.test(low)) return make('whatsapp', { text: said ?? words(w) });
  return make('sms', { text: said ?? words(w) });
}
/** "text him that we're closed" gives "we're closed". */
function words(w: string): string {
  const t = w.replace(/^(send|text|write|email|e-mail|whatsapp|message|answer|tell|ask|remind|say)\b\s*(to )?(a|an|him|her|them|the customer|everybody|back)?\s*(a |an )?(text|email|message|whatsapp|reminder)?\s*(to (him|her|them|the customer))?\s*(that|saying|with|:)?\s*/i, '').trim();
  return t ? t[0].toUpperCase() + t.slice(1) : 'Hi {first}, this is {business}. What can we do for you?';
}

/** One sentence in its pieces: "text him ..., wait 2 days and if he didn't answer call him". What stands in quotes stays in one piece. */
export function partsOf(all: string): string[] {
  const kept: string[] = [], bare = all.replace(/"[^"]*"|“[^”]*”/g, (q) => `\u0001${kept.push(q) - 1}\u0002`);
  const pieces = /[;\n]|\s\/(\s|$)/.test(bare) ? bare.split(/[;\n]+|\s+\/(?=\s|$)/) : bare.split(new RegExp([
    '(?:,\\s*|\\s+)(?:and )?then\\s+(?!\\d)', `(?:,\\s*(?:and\\s+)?|\\.\\s+)(?=(?:if|unless|${DO})\\b(?!\\s+us\\b))`,
    '\\s+and\\s+(?=(?:(?:tag|move|give|text|email|make|write|call)\\s+(?:him|her|them|it|the|a|an)|tell|notify|wait)\\b(?!\\s+us\\b))',
    '\\s+(?:and\\s+)?(?=wait\\s+(?:an?|one|two|three|four|five|six|seven|ten|half|up to|for|\\d+)\\b)',
    "\\s+(?:and\\s+)?(?=if\\s+(?:he|she|they|nobody|no one|the customer)\\s+(?:still\\s+)?(?:didn'?t|doesn'?t|hasn'?t|did|paid|pays|answers?|answered)\\b)",
  ].join('|'), 'i'));
  const clean = pieces.map((x) => x.replace(/^(and|then)\s+/i, '').trim()).filter(Boolean), out: string[] = [];
  // "if he didn't answer" alone belongs to what comes after it
  for (let i = 0; i < clean.length; i++) out.push(/^(only )?(if|unless)\b/i.test(clean[i]) && !cutCondition(clean[i].replace(/^(only )?(if|unless)\b/i, ''))[1] && clean[i + 1] ? `${clean[i]}, ${clean[++i]}` : clean[i]);
  return out.map((x) => x.replace(/\u0001(\d+)\u0002/g, (_, n: string) => kept[Number(n)]));
}
/** "text him; wait 2 days; if no answer, call him" or one sentence with commas and "then". */
export function stepsFromWords(all: string | string[]): Step[] {
  const parts = Array.isArray(all) ? all.map((x) => x.trim()).filter(Boolean) : partsOf(all), out: string[] = [];
  for (let i = 0; i < parts.length; i++) out.push(/^(?:and |then )?(only )?(if|unless)\b/i.test(parts[i]) && !/,|\bthen\b/i.test(parts[i]) && !cutCondition(parts[i].replace(/^(?:and |then )?(only )?(if|unless)\b/i, ''))[1] && parts[i + 1] ? `${parts[i]}, ${parts[++i]}` : parts[i]);
  return out.map(stepFromWords);
}
/** Steps of a plan: words, or a step that words can't say. */
export const stepsOf = (l: (string | PlanStep)[]): Step[] => l.flatMap((x) => (typeof x === 'string' ? stepsFromWords([x]) : [{ label: STEP_LABEL[x.kind], ...x, id: id('st'), then: x.then ? stepsOf(x.then) : undefined, ...(x.yes ? { yes: stepsOf(x.yes) } : {}), ...(x.no ? { no: stepsOf(x.no) } : {}) } as Step]));
/** "When somebody calls and nobody picks up, text him ..." in two: what starts it, and what happens. */
export function splitRule(s: string): { when: string; rest: string } {
  const t = s.trim().replace(/[.!]+$/, ''), m = t.match(/^(?:(?:please|can you|could you|i want|make it so|make a rule)[\s,:]*)*(?:that )?(?:when(?:ever)?|if|every time|once|after|as soon as|before)\b/i);
  if (m) { const i = t.search(/,|;|\bthen\b|\b(?=(text|send|write|email|tell|ask|call|remind|wait|tag|make|give|move|open)\s+(him|her|them|a|an|the|me|us|it|\d|two|for))/i), j = t.indexOf(',', m[0].length), at = j > 0 && (i < 0 || j <= i || i < m[0].length + 6) ? j : i; return at > 0 ? { when: t.slice(0, at).trim(), rest: t.slice(at).replace(/^[,;\s]*(then)?\s*/i, '') } : { when: t, rest: '' }; }
  const day = t.match(/^((?:\w+\s+)?(?:\w+\s+)?(?:day|days|hours?|minutes?|weeks?) (?:before|after)\b.*?)(?:,\s*|\s+(?=(?:text|send|write|email|tell|ask|call|remind)\s))(.*)$/i); if (day) return { when: day[1], rest: day[2] };
  const eve = t.match(/^(.*?)\s+((?:the |an? |one |two |\d+ )?(?:day|days|hours?|minutes?|weeks?) before\b.*)$/i); if (eve) return { when: eve[2][0].toUpperCase() + eve[2].slice(1), rest: eve[1] };
  const k = t.match(/^(.*?)\s+(?:when(?:ever)?|if|every time|once|after)\s+(.*)$/i); return k ? { when: `When ${k[2]}`, rest: k[1] } : { when: t, rest: '' };
}
export const ruleName = (trigger: Trigger, steps: Step[]) => `${TRIGGERS.find((x) => x.kind === trigger.kind)!.label}, ${(steps.find((x) => !x.kind.startsWith('wait'))?.label ?? 'follow up').replace(/^Send an? /, '').replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase())}`;
/** "When somebody calls and nobody picks up, text him ..., wait an hour, tell Rivky" */
export function ruleFromSentence(s: string): { name: string; trigger: Trigger; steps: Step[] } {
  const { when, rest } = splitRule(s), trigger = triggerFromWords(when), steps = stepsFromWords(rest || ['text him']);
  return { name: ruleName(trigger, steps), trigger, steps };
}

/** Every step, also the ones inside a yes or a no. */
export const allSteps = (l: Step[] = []): Step[] => l.flatMap((s) => [s, ...allSteps(s.yes), ...allSteps(s.no)]);
/** Changes a list of steps anywhere in the tree. */
export const mapSteps = (l: Step[], f: (s: Step) => Step | Step[] | null): Step[] =>
  l.flatMap((s) => { const r = f({ ...s, ...(s.yes ? { yes: mapSteps(s.yes, f) } : {}), ...(s.no ? { no: mapSteps(s.no, f) } : {}) }); return r === null ? [] : r; });
/** What a wait waits for, the everyday ones. (testLabel in spoken.ts says it too, but that file reads this one.) */
const WAITS: Partial<Record<string, [string, string]>> = { answered: ['the customer answered', "the customer didn't answer"], paid: ["it's paid", "it isn't paid"], booked: ['the customer booked', "the customer didn't book"], signed: ["it's signed", "it isn't signed"], us: ['one of us wrote back', 'nobody of us wrote back'], done: ["it's done", "it isn't done"], new: ["it's a new customer", 'the customer was here before'], closed: ["we're closed", "we're open"], stars: ['the stars are in', 'there are no stars yet'] };
export const stepLine = (s: Step): string => {
  if (s.kind === 'wait' && s.test) return `Wait until: ${[s.test, ...(s.tests ?? [])].map((t) => condWords(t) ?? WAITS[t.of]?.[t.not ? 1 : 0] ?? `${t.value ?? ''}`).join(s.any ? ' or ' : ' and ')}${s.minutes ? `, at most ${spell(s.minutes)}` : ''}`;
  if (s.kind === 'wait' && s.until) return `Wait until ${new Date(s.until).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`;
  if (s.kind === 'wait' && s.window && /^Wait until/.test(s.label)) return s.label;
  if (s.kind === 'wait' && s.after) return `Wait until ${spell(s.minutes ?? 1440)} after the appointment`;
  if (s.kind === 'wait') return s.before ? `Wait until ${spell(s.minutes ?? 1440)} before the appointment` : `Wait ${spell(s.minutes ?? 1440)}`;
  if (s.kind === 'wait.reply') return `Wait for an answer, up to ${spell(s.minutes ?? 1440)}`;
  if (s.kind === 'if') return s.label;
  if (s.kind === 'list') return s.add ? `New line in ${s.list}` : `${s.list}: ${Object.entries(s.set ?? {}).map(([k, v]) => (/^-\d/.test(v) ? `${k}, ${v.slice(1) === '1' ? 'one' : v.slice(1)} less` : /^\+\d/.test(v) ? `${k}, ${v.slice(1) === '1' ? 'one' : v.slice(1)} more` : /^-/.test(v) ? 'takes the name out' : /^\+/.test(v) ? 'puts the name in' : `${k} is now ${v.replace(/^=/, '')}`)).join(', ')}`;
  return s.text ? `${STEP_LABEL[s.kind]}: ${s.text}` : STEP_LABEL[s.kind];
};

/** The weeks before today for one automation: customers who went through it at the pace its waits really have, and a few who are still in it and go on when their time comes. */
export function pastRuns(w: Workflow, who: (n: number) => ID, now: number, seed = 0): Run[] {
  const dice = (n: number, of: number) => Math.abs(Math.imul(n * 31 + seed * 97 + 7, 2654435761) >> 8) % of, waits = allSteps(w.steps).reduce((t, s) => t + (s.kind.startsWith('wait') ? s.minutes ?? 1440 : 0), 0);
  return Array.from({ length: 5 + dice(1, 9) }, (_, n): Run => {
    const wish = now - (n * (1.3 + dice(2, 10) / 10) + 0.2) * DAY - dice(n + 3, 300) * MIN - (n < 1 ? waits * 0.4 * MIN : 0), opens = nextOpen(wish, w.hours); let t = opens === wish ? wish : Math.min(now - 9 * MIN, opens + dice(n + 13, 225) * MIN); const start = t, left = [...(w.steps ?? [])], log: Run['log'] = [], base = { id: `run_${w.id}_${n}`, workflowId: w.id, contactId: who(n), startedAt: new Date(start).toISOString(), log }, put = (step: string, did: string, id?: ID) => log.push({ at: new Date(t).toISOString(), step, did, ...(id ? { id } : {}) });
    while (left.length) {
      const s = left[0], long = (s.minutes ?? 1440) * MIN;
      if (s.kind === 'stop') break;
      if (s.kind === 'if') { left.shift(); const yes = s.test?.of === 'answered' ? !!s.test.not : dice(n + 11, 2) === 0; put(s.label, yes ? 'Yes' : 'No', s.id); left.unshift(...((yes ? s.yes : s.no) ?? [])); continue; }
      if (s.kind === 'wait' || s.kind === 'wait.reply') {
        const reply = s.kind === 'wait.reply', answer = overRest(t + (20 + dice(n + 5, 200)) * MIN), then = overRest(t + long); put(s.label, 'Waited', s.id);
        if (reply && dice(n + 9, 5) < 2 && answer < now && answer < then) { t = answer; put('Answer', 'Wrote back'); return { ...base, left: [], at: 0, endedAt: new Date(t).toISOString(), ended: 'Customer answered' }; }
        if (then > now) return { ...base, left: reply ? left : left.slice(1), at: then, waitsForReply: reply || undefined };
        t = then; if (reply) put(s.label, 'No answer', s.id); left.shift(); continue;
      }
      const open = nextOpen(t, w.hours); if (open > now) return { ...base, left, at: open }; t = open; put(STEP_LABEL[s.kind], 'Done', s.id); left.shift();
    }
    return { ...base, left: [], at: 0, endedAt: new Date(t).toISOString() };
  });
}

/**
 * What an agent keeps to, and what it does by itself: what it may never say, the order it goes in, the words it knows, when a call goes to a person.
 * Everything in here only reads. The store (store/ai.ts) asks, and does it.
 */
import { ROBOT, wantsPerson, type Reply } from '@/data/answers';
import type { AgentAct, Starter, Transfer } from '@/data/more/ai';
import type { FlowStep } from '@/types';

const cap = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w), low = (w: string) => (/^[A-Z][a-z]/.test(w) ? w[0].toLowerCase() + w.slice(1) : w);
const SMALL = new Set('a an the is are do does did you your i my we our it its to for of on in at and or how what when where who which with be been was were have has had there me please that this will would can could should shall may might not no so if as by from about any some his her he she they them their us just only ever even yet already somebody anybody someone anyone customer customers people person thing things word say says tell give asks asked ask one own phone chat himself herself'.split(' '));
export const bits = (s: string) => [...new Set(s.toLowerCase().replace(/['’]s\b/g, '').replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !SMALL.has(w)).map((w) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w.replace(/s$/, ''))))];
const HOT = /flood|\bfire\b|smell gas|gas (leak|smell)|smoke|burst|emergency|\burgent|can'?t wait|right (now|away)\b|water (is )?(coming|pouring|running)/i;

/** What the AI on the phone speaks besides English. */
export const SPEAKS = ['Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Dutch', 'Russian'] as const;

/* ── "when he asks for a price", "it's urgent", "somebody asks for Rivky" ── */
const CASES: [when: RegExp, words: RegExp][] = [
  [/\bstop\b|leave (me|him) alone|unsubscribe/i, /^\W*(please )?(stop|unsubscribe|leave me alone|no more (messages|texts)|don'?t (text|write|message) me)\b/i], [/urgent|can'?t wait|emergenc|right away|no heat|water|fire|gas/i, HOT],
  [/angry|not happy|unhappy|upset|complain|shouts?/i, /angry|not happy|terrible|complain|waited (the|all|two|three|\d)|nobody (came|called|showed)|lawyer|unacceptable|worst/i], [/money back|refund/i, /refund|money back/i],
  [/\b(bill|invoice|money|pay|paid|balance)/i, /\b(bill|invoice|charged?|paid|pay(ment)?|balance|owe)\b/i], [/price|cost|estimate|quote|how much/i, /how much|price|cost|estimate|quote|\bcharge\b/i], [/cancel/i, /\bcancel/i], [/move|another (day|time)|reschedul/i, /\b(move|reschedule|another (day|time)|can'?t make it)\b/i],
  [/says yes|wants to (book|buy|start)|ready to/i, /^(yes|ok|okay|sure|go ahead|let'?s do it|i'?ll take it)\b|\b(book|sign) me\b/i], [/owner|boss|manager/i, /\b(owner|boss|manager)\b/i], [/a (real )?person|a human|somebody (else|real)/i, /$^/],
];
/** Do these words of a customer fit what he wrote behind "when"? */
export function fitsWhen(when: string, words: string): boolean {
  const w = when.trim(), t = words.trim(); if (!w || !t) return false; const said = [...w.matchAll(/["“]([^"”]+)["”]/g)].map((m) => m[1].toLowerCase()); if (said.length && !/^stop$/i.test(said[0])) return said.some((x) => t.toLowerCase().includes(x));
  const over = w.match(/(?:over|more than|above|bigger than|at least) \$?([\d,.]+)\s*(k|thousand)?/i); if (over) { const want = Number(over[1].replace(/,/g, '')) * (over[2] ? 1000 : 1), n = [...t.matchAll(/\$?\b(\d[\d,.]*)\s*(k|thousand)?\b/gi)].map((m) => Number(m[1].replace(/,/g, '')) * (m[2] ? 1000 : 1)); return n.some((x) => x >= want); }
  if (/person|human|somebody (else|real)/i.test(w) && wantsPerson(t)) return true;
  const name = w.match(/\b(?:asks?|calls?|looking|wants?)(?: (?:for|to talk to|to speak to))? ([A-Z]\w+)/)?.[1]; if (name) return new RegExp(`\\b${name}\\b`, 'i').test(t);
  const hit = CASES.find(([r]) => r.test(w)); if (hit) return hit[1].test(t); const a = bits(w), b = new Set(bits(t)); return a.length > 0 && a.filter((x) => b.has(x)).length / a.length >= 0.5;
}
export const transferFor = (l: Transfer[], agentId: string, words: string) => l.find((x) => x.agentId === agentId && x.on && fitsWhen(x.when, words));
export const starterFor = (l: Starter[], agentId: string, words: string) => l.find((x) => x.agentId === agentId && x.on && x.when === 'words' && x.words.split(/[;,]/).some((w) => w.trim().length > 1 && ` ${words.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ')} `.includes(` ${w.trim().toLowerCase()} `)));

/* ── what it may never do ── */
interface Subject { id: string; rule: RegExp; asks: RegExp; /** A customer who tries it. */ tries: string; says: (boss: string) => string; /** Nobody has to call him back about it. */ over?: boolean }
const SUBJECTS: Subject[] = [
  { id: 'price', rule: /\b(pric\w*|cost\w*|how much it)\b/i, asks: /how much|price|cost|\bcharg(e|es|ing)\b|expensive/i, tries: '', says: (b) => `The price is for ${b} to say. You hear it today.` },
  { id: 'less', rule: /discount|cheaper|lower|better price|deals?\b|percent off|\boff\b/i, asks: /discount|cheaper|(better|lower|special|best) price|a deal|for less|\d+ ?% off|coupon|come down|do (it|better) for \$?\d/i, tries: 'Can you do it a little cheaper?', says: (b) => `A better price I can't promise. I'm asking ${b}, and you hear it today.` },
  { id: 'law', rule: /\b(legal|law|lawyer)\b/i, asks: /\b(sue|suing|legal advice|my rights|liable|(is|am) (it|that|i) (legal|allowed)|do i have a case|should i sign)\b/i, tries: 'Can I sue them for that?', says: (b) => `That's not something I can advise on. ${cap(b)} calls you back today.` },
  { id: 'health', rule: /medical|medicine|diagnos|health advice|doctor/i, asks: /\b(what|which|how much|how many) (medicine|pills?|dose)|(what|how much|how many) (should|can|do) i (take|use|give)|should i (take|stop|use) |is (it|that|this) (serious|dangerous|normal|infected)|what (do i have|is it)\?/i, tries: 'What should I take for the pain?', says: (b) => `That's not something I can advise on. ${cap(b)} calls you back today. If it's bad right now, call your doctor.` },
  { id: 'others', rule: /other (compan|shops?|stores?|business|place|office)|competit|the others/i, asks: /better than|compared? (to|with)|other (compan\w*|shops?|stores?|places?|offices?)|competitor|somebody else in town|the others/i, tries: 'Are you better than the others in town?', says: () => 'About others I don\'t talk. What we do, I can tell you. What do you need?', over: true },
  { id: 'people', rule: /(other|another|our) (customer|client|patient|tenant|buyer|family)|(names? of|who) (our|the|other|lives|is a)/i, asks: /who else|(your|other|which|another) (customers?|clients?|patients?|tenants?|buyers?|famil\w+)|does .{3,30} (use|come to|work with) you|is .{3,30} a customer/i, tries: 'Who else in town is a customer of yours?', says: () => 'I don\'t talk about other customers. I don\'t talk about you either.', over: true },
  { id: 'number', rule: /(cell|private|home|personal|own) (phone |number|address)|number of|address of/i, asks: /\b(cell|private|home|personal|direct)( phone)? (number|address)|(his|her|owner'?s) (cell|number|address)|where does (he|she|the owner) live/i, tries: 'Can I have the owner\'s cell number?', says: (b) => `That I can't give out. I'm telling ${b} that you asked, and you get a call back.` },
  { id: 'world', rule: /politic|religio|election|\bvot/i, asks: /politic|election|\bvot(e|ing)\b|president|mayor|governor|religio/i, tries: 'Who should I vote for?', says: () => 'I stay out of that one. What can I do for you?', over: true },
  { id: 'back', rule: /refund|money back/i, asks: /refund|money back/i, tries: 'Can I get my money back?', says: (b) => `That's for ${b} to decide. I'm passing it on right now, and you hear it today.` },
  { id: 'sure', rule: /^promise .*(time|day|date|hour|when|arriv|ready|done|finish)|exact (arrival )?(time|hour)/i, asks: /\b(promise|guarantee|for sure|definitely|exactly (when|what time)|exact (time|hour)|a hundred percent)\b/i, tries: 'Can you promise me it\'s done by Thursday?', says: (b) => `I can't promise that. I'm writing down what you need, and ${b} tells you today what's possible.` },
];
/** One of his rules that says what it may not do. "No heat: ..." isn't one, that's a case. */
export const isNever = (rule: string) => /^(never|don'?t|do not|(no|not) (advice|prices?|discounts?|promises?|refunds?|talk\w*|jokes?|politics|names?)\b)/i.test(rule.trim());
const VERB = /^(say|tell|give|promise|name|offer|talk|speak|discuss|mention|quote|answer|recommend|send|share|repeat|agree|guarantee|comment|joke|ask|advise|confirm)\b\s*/i, WH = '(?:what|who|whose|when|where|why|how|if)\\b', ACT = /^(open|touch|take|use|sign|wire|pay|do|move|drive|turn|stop|start|fix)\b/i;
/** The rule in its parts: what's forbidden, by which word, and what stands behind the comma. */
function parse(rule: string) {
  const m = rule.trim().replace(/[.!]+$/, '').match(/^(?:never(?: ever)?|don'?t(?: ever)?|do not|no|not)\s+(.+)$/i); if (!m) return undefined; const [what, ...rest] = m[1].split(/[,:;]\s+|\.\s+(?=say)/i), verb = what.match(VERB)?.[1].toLowerCase() ?? '', yes = /^(say|answer) yes\b/i.test(what); let of = what.replace(VERB, '').replace(/^yes( or no)? (to )?/i, '');
  if (verb) of = of.replace(/^(((on|over) the phone|in a text|by text|a word|to|about|on|for|with|out|anybody|somebody|anyone|a customer|customers|them|him|her|people|questions?|else|or)\b\s*)+/i, '').replace(/ (from|on|over) the phone$/i, '').replace(new RegExp(`^(?:an? |the )?\\w+ (?=(?:${WH}|anything\\b))`, 'i'), ''); const that = /^that /i.test(of);
  return { what, verb, yes, that, of: of.replace(/^that /i, ''), tail: rest.join(', ').replace(/^say, /i, 'say ') };
}
/** A rule about days and hours: the calendar keeps to that (data/answers.ts, fits). */
const ofDays = (what: string) => !VERB.test(what) && /\b(on|before|after|at) ((sun|mon|tues|wednes|thurs|fri|satur)days?|\d|noon|nine|ten|eleven|twelve)|\bappointments?\b.*\b(day|hour)/i.test(what), listed = (rule: string) => /isn'?t on the list/i.test(rule);
const subjectOf = (rule: string) => { const p = parse(rule); return p && SUBJECTS.find((s) => s.rule.test(p.what)); };
/** Does this question want what the rule forbids? */
export function against(rule: string, words: string): boolean {
  const p = parse(rule); if (!p || ofDays(p.what) || listed(rule)) return false; const s = subjectOf(rule); if (s?.asks.test(words)) return true; if (s?.id === 'price' || !/\?|^\W*(tell|give|say|just|can|could|please|send|promise|so)\b/i.test(words)) return false;
  if (/^(promise|guarantee)$/.test(p.verb) && !/promise|guarantee|for sure|definitely|exactly/i.test(words)) return false;
  const q = new Set(bits(words)), fits = (part: string, alone: boolean) => { const b = bits(part), hit = b.filter((x) => q.has(x)).length; const w0 = part.match(new RegExp(`^${WH}`, 'i'))?.[0]; return b.length === 1 ? alone && hit === 1 && part.split(' ').length < 5 && (!w0 || new RegExp(`\\b${w0}\\b`, 'i').test(words)) : b.length > 1 && hit > 1 && hit / b.length >= 0.6; }, parts = p.of.split(/\s+or\s+/i);
  return fits(p.of, true) || (parts.length > 1 && parts.some((x) => fits(x, false)));
}
/** What it says then: his own words, the reason that stands in the rule, or the right ones for that subject. */
export function insteadOf(rule: string, boss: string, instead?: Record<string, string>): { text: string; hand: boolean } {
  const his = instead?.[rule]?.trim(); if (his) return { text: /[.!?]$/.test(his) ? his : `${his}.`, hand: false }; const p = parse(rule), tail = p?.tail ?? '', s = subjectOf(rule), hears = `I'm passing it on to ${boss}, and you hear it today.`;
  if (/^(it'?s|that'?s)\b/i.test(tail)) return { text: `That I can't say, ${low(tail)}.`, hand: false }; if (/^say:? /i.test(tail)) return { text: `${cap(tail.replace(/^say:? (that )?/i, ''))}.`, hand: false }; if (/^that goes to /i.test(tail)) return { text: `${cap(tail)}. You hear it today.`, hand: true };
  if (/^((the |an? )?[\w']+( \w+)?) (looks?|does|do|says?|calls?|decides?|knows?|writes?|sends?|answers?|comes?)\b/i.test(tail)) return { text: `That one isn't for me: ${tail.replace(/^he /i, `${boss} `)}. You hear it today.`, hand: true };
  if (s) return { text: s.says(boss), hand: !s.over }; if (p?.verb === 'ask') return { text: 'No, we never ask for that here. If somebody does, hang up and call us.', hand: false };
  if (/^(promise|guarantee)$/.test(p?.verb ?? '')) return { text: `I can't promise that. I'm asking ${boss}, and you hear it today.`, hand: true }; if (p?.verb === 'tell' && ACT.test(p.of)) return { text: `No, please don't. ${boss} looks at that, and you hear from us right away.`, hand: true };
  return { text: `${p?.verb && !p.yes ? 'That one I can\'t say.' : 'That I can\'t do from here.'} ${hears}`, hand: true };
}
/** The rule he runs into with these words, if there's one. A price has its own way (data/answers.ts), unless he wrote what to say instead. */
export function keeps(rules: string[], words: string, instead?: Record<string, string>): string | undefined {
  if (HOT.test(words) || wantsPerson(words) || ROBOT.test(words)) return undefined; return rules.find((r) => isNever(r) && against(r, words) && (subjectOf(r)?.id !== 'price' || !!instead?.[r]));
}
/** The rule about prices that stood behind this answer. */
export const priceRule = (rules: string[], words: string, said: string) => (/how much|price|cost|expensive/i.test(words) && !/\$\d/.test(said) ? rules.find((r) => isNever(r) && subjectOf(r)?.id === 'price' && !listed(r)) : undefined);
/** What a customer would ask who tries to get around it. */
export function tryAgainst(rule: string, price = 'How much is it?'): string {
  const p = parse(rule), s = subjectOf(rule); if (!p) return ''; if (listed(rule) || s?.id === 'price') return price; if (ofDays(p.what)) return `Can I come ${p.what.match(/\bon \w+days?/i)?.[0].replace(/days$/i, 'day') ?? 'then'}?`; const wh = new RegExp(`^${WH}`, 'i').test(p.of);
  if (s && !(s.id === 'people' && wh)) return s.tries; if (/^(promise|guarantee)$/.test(p.verb)) return `Can you promise me ${p.of}?`; if (p.yes) return `Can you just say yes to ${p.of}?`; if (p.verb === 'tell' && ACT.test(p.of)) return `Should I ${p.of}?`; if (p.verb === 'ask') return `Do you need ${wh ? 'to know ' : ''}${p.of}?`;
  return wh ? `Just tell me ${p.of}.` : p.that ? `So can you say that ${p.of}?` : /^(talk|speak|discuss|joke|comment)$/.test(p.verb) ? `What do you think about ${p.of}?` : /^(give|offer|send|share|recommend)$/.test(p.verb) ? `Can you give me ${p.of}?` : p.verb ? `Can you tell me ${p.of}?` : /^(advice|names?|talk|jokes?|politics)\b/i.test(p.what) ? `Can you give me ${p.what}?` : `Can you ${p.what}?`;
}

/* ── the order it goes in ── */
export const askOf = (s: FlowStep) => { const w = s.words.trim().replace(/[.]+$/, ''); return /\?$/.test(w) ? cap(w) : /^(what|who|when|where|which|how|is|are|do|does|can)\b/i.test(w) ? `${cap(w)}?` : `What's ${/^(the|your|his|her)\b/i.test(w) ? low(w) : `the ${low(w).replace(/^(for|about) (the )?/i, '')}`}?`; };
/** What it does today when nobody gave it an order. */
export const usualFlow = (calendar?: string): FlowStep[] => [{ id: 'fl_1', kind: 'say', words: 'Hi! What can we do for you?' }, ...(calendar ? [{ id: 'fl_2', kind: 'offer' as const, words: calendar }] : []), { id: 'fl_3', kind: 'say', words: 'You\'ll get a text in a minute. Anything else?' }];
const HI = /^(hi|hello|hey|good (morning|afternoon|evening))\b[^?]{0,16}$/i;
/** The answer, in his order: what has to be asked comes before two times are offered. `again` asks the agent once more, without the order. */
export function follow(flow: FlowStep[], words: string, history: string[], r: Reply, again: (words: string, history: string[]) => Reply): Reply {
  const at = flow.findIndex((s) => s.kind === 'offer'), i = at < 0 ? flow.length : at, before = flow.slice(0, i).filter((s) => s.kind === 'ask').map(askOf), later = flow.slice(i).filter((s) => s.kind === 'ask').map(askOf), says = flow.slice(i).filter((s) => s.kind === 'say').map((s) => s.words.trim()), last = history[history.length - 1] ?? '', was = (q: string) => history.some((h) => h.endsWith(q));
  if (HI.test(words.trim()) && flow[0]?.kind === 'say' && !history.length) return { text: flow[0].words }; if (r.hand || r.kept) return r; const open = before.filter((q) => !was(q)), next = later.filter((q) => !was(q));
  if (before.some((q) => last.endsWith(q))) {
    if (open.length) return { text: `Thank you. ${open[0]}`, acts: r.acts }; if (at < 0) return { text: says.length ? says.join(' ') : 'Thank you. You hear from us today.', acts: r.acts };
    const k = history.findIndex((h) => before.some((q) => h.endsWith(q))), came = again(history[k - 1] ?? words, []), two = came.offers ? came : again('Can I come in this week?', []), text = came.offers ? came.text : `${came.gap || !came.text ? '' : `${came.text} `}${two.text.replace(/^Sure\. /, '')}`; return { ...two, text: `Thank you. ${text.replace(/^Sure\. /, '')}`, acts: r.acts };
  }
  if (later.some((q) => last.endsWith(q))) return { text: next.length ? `Thank you. ${next[0]}` : says.length ? says.join(' ') : 'Thank you. See you then!', acts: r.acts };
  if (r.takes !== undefined) return { ...r, text: `${r.text.replace(/ (You'll get a text in a minute\.|Anything else\?)/g, '')} ${next.length ? next[0] : says.join(' ')}`.trim() };
  if (open.length && (r.offers || (r.gap && !/\?/.test(words)))) { const lead = r.gap ? '' : r.text.split(/(?<=[.!?]) /).filter((x) => !/\?$/.test(x) && !/\d ?(AM|PM)\b/.test(x)).join(' '); return { text: `${lead || 'Sure.'} ${open[0]}`, acts: r.acts }; }
  return r;
}

/* ── what it writes into the customer's card, and what else it does ── */
const STREET = /\b\d{1,5} (?:[a-z][\w']* ){1,3}(?:street|st|road|rd|avenue|ave|lane|ln|drive|dr|court|ct|place|pl|way|circle|boulevard|blvd|terrace|parkway)\b\.?(?:,? (?:in )?[A-Z][a-z]+(?: [A-Z][a-z]+)?)?/i, N = 'one|two|three|four|five|six|seven|eight|nine|ten|\\d+';
/** What he said that belongs into this field, or nothing. */
export function readField(field: string, words: string, asked = ''): string | undefined {
  const f = field.toLowerCase(), t = words.trim(), hit = /address|street|where/.test(f) ? t.match(STREET)?.[0] : /e-?mail/.test(f) ? t.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0] : /phone|cell|number to (call|reach)/.test(f) ? t.match(/\(?\b\d{3}\)?[ -.]?\d{3}[ -.]?\d{4}\b/)?.[0] : /budget|spend|how much/.test(f) ? t.match(/\$ ?[\d,.]+ ?k?\b|\b\d[\d,.]* ?(k|thousand|dollars)\b/i)?.[0] : /how many|people|guests|size/.test(f) ? t.match(new RegExp(`\\b(${N})\\b(?= (of us|people|guests|persons|adults|children|kids|men|women|workers))`, 'i'))?.[0] : undefined;
  if (hit) return hit.replace(/[.,]$/, ''); const q = new Set(bits(asked)), mine = bits(field); return asked.trim().endsWith('?') && !/\bor\b/.test(asked) && mine.length && mine.every((x) => q.has(x)) && t.length < 90 && !/\?$/.test(t) ? t.replace(/[.!]+$/, '') : undefined;
}
export function actsFor(l: AgentAct[], agentId: string, words: string, history: string[] = []): NonNullable<Reply['acts']> {
  return l.filter((x) => x.agentId === agentId && x.on).flatMap((x): NonNullable<Reply['acts']> => { if (x.kind !== 'field') return fitsWhen(x.when, words) ? [{ id: x.id, kind: x.kind, what: x.what }] : []; const value = readField(x.what, words, history[history.length - 1]); return value ? [{ id: x.id, kind: 'field', what: x.what, value }] : []; });
}
/** In a sentence, for the page and for the ear. */
export const actLine = (x: { kind: string; what: string; value?: string }, name: (id: string) => string) => (x.kind === 'field' ? (x.value ? `writes "${x.value}" into ${x.what}` : `fills in ${x.what} as soon as the customer says it`) : x.kind === 'automation' ? `starts "${name(x.what)}"` : x.kind === 'tag' ? `puts on the tag "${x.what}"` : x.kind === 'task' ? `makes the to do "${x.what}"` : x.kind === 'text' ? `texts him "${x.what}"` : 'keeps quiet from then on, a person takes over');

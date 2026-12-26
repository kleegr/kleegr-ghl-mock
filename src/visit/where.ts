/**
 * "Where is Klein holding?" The question 38 of 75 owners struggle with (demo-system/STRATEGY.md, 4). A name in a question is somebody in his Kleegr: that page opens, and one true
 * sentence says where it is and who has it. It's the kind of sentence that's read here, not the sentence: what he asks (where it is, the money, when, what was said, who has it), and
 * about whom (a customer, one of his own people, or a name nobody has in here). Everything in the answer is counted from what stands there now. For the ideas under the desktop:
 * `klWhere('Goldberg wants to know where his loan is holding')` opens the page and gives the sentence back. `node scripts/check-where.mjs`.
 */
import { alike } from '@/parts/near';
import { isPage } from './called';
import { nowIndustry } from '@/store/industry';
import { dueOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { Contact, User } from '@/types';

export type Asks = 'where' | 'money' | 'paid' | 'when' | 'said' | 'who' | 'done';
export interface Where { /** Whose page: a customer's id, or one of his own people. */ who?: string; man?: string; name: string; asks: Asks; path: string; /** One true sentence. */ line: string; /** Said before it: that name isn't in here. */ first?: string }
const S = useStore.getState, plain = (t: string) => t.replace(/[’`]/g, '\'').replace(/["“”.!?;]+/g, ' ').replace(/\s+/g, ' ').trim();
const LEAD = /^(?:(?:ok(?:ay)?|so|and|now|hey|please|well|tell me(?! about)|show me(?= (?:where|what|how|when|who))|can you (?:tell|show) me|do you know|i (?:want|need) to know|i'?d like to know|let me (?:know|see)|let'?s see|quick|listen|nu|but|what about this|look)[, ]+)+/i;
/** Each kind of question, and where in it the name stands. */
const ASK: [Asks, RegExp][] = [
  ['where', /^(.+?)(?:'s (?:job|loan|order|file|case|car|deal|project|kitchen|repair|quote|return|status))?(?: (?:called|wrote|came|texted|is here|was here)(?: me| us)?(?: again| today| now)?)?,? (?:and )?(?:where (?:is|does|are) (?:he|she|it|that|they)|what'?s (?:with|going on with) (?:him|her|it|that|them))\b.*$/i],
  ['where', /^where (?:are|r) we (?:holding |up to |standing )?(?:with|by|on) (.+?)$/i],
  ['paid', /^when (?:did|does|has|have) (.+?) (?:last |finally |ever )?(?:pay|paid|send (?:the|a|his|her) (?:check|money))\b/i], ['money', /^(?:how much|what) (?:does|do|did) (.+?) (?:still |yet )?(?:owes?|have to pay|need to pay)\b/i], ['money', /^(?:did|has|have) (.+?) (?:already |ever |finally )?(?:pay|paid|send (?:the|a) check|sent (?:the|a) check)\b/i], ['money', /^(?:is|are) (.+?) (?:all )?paid(?: up)?\b/i], ['money', /^does (.+?) (?:still )?owe\b/i],
  ['said', /^what (?:did|does|was) (.+?) (?:say|said|want|write|wrote|need|ask|asking)\b/i], ['said', /^(?:did|has|have) (.+?) (?:already |ever )?(?:answer\w*|writ\w+|wrote|call\w*|text\w*|respond\w*|get back|say|said)\b/i],
  ['when', /^when (?:is|are|does|do|did|will) (?:we |they |i |somebody |the guys? )?(?:(?:go(?:ing)?|com(?:e|ing)|be|get) (?:to |at )?)?(.+?)(?: (?:com\w+|scheduled|booked|set|done|ready|finished|go\w*|get\w*))?$/i], ['when', /^(?:is|are) (.+?) (?:scheduled|booked|on the calendar|coming)\b/i],
  ['who', /^who (?:has|is on|is doing|does|takes care of|goes to|is going to|is at|is with|works on|is handling)(?: the)? (.+?)(?: (?:job|now))?$/i],
  ['done', /^(?:is|are|did|was|has|have) (.+?) (?:already |all )?(?:done|finish\w*|ready|closed|through|sign\w*|picked up)\b/i],
  ['where', /^what(?:'?s| is| are) (.+?) (?:doing|up to|working on)(?: (?:now|today|right now))?$/i],
  ['where', /^where(?:'s| is| are|'re| does| do)? (?:we )?(?:with )?(.+?)(?: (?:hold\w*|stand\w*|at|up to|now|right now|with|today|holding at|holding now|stuck))*$/i], ['where', /^(?:what'?s|what is|vos iz|vus iz)(?: (?:going on|happening|new|doing|up|the (?:status|story|situation|update|progress)))? (?:with|of|on|about|by|mit) (.+?)$/i], ['where', /^(?:the )?(?:status|update|progress|news) (?:of|on|about|for|with) (.+?)$/i], ['where', /^(?:how'?s|how is|how are|how far(?: along)? (?:is|are))(?: we with)? (.+?)(?: (?:doing|going|coming(?: along)?|holding|moving))?$/i],
  ['where', /^(?:tell me about|what do (?:you|we) (?:know|have) (?:about|on)|everything (?:about|on)|anything (?:about|on|new with)|what about|how about|open|pull up|find|look up|show me|see) (.+?)$/i],
];
/** "Goldberg wants to know where his loan is", "Mrs. Klein is asking when we come": the one who asks is the one it's about. */
const THEY = /^(.+?) (?:wants? to know|is asking|keeps asking|asks?|asked|called|calls|wrote|writes)(?: me| us)?(?: again)?(?: to ask)? ?(?:about )?(where|when|what'?s|what is|if|how much|how far|who)\b(.*)$/i;
/** No name, but a thing, a crowd or a word for something else. */
const THING = /^(?:it|that|this|he|she|him|her|them|they|you|we|us|me|i|everything|everybody|everyone|anything|nothing|something|somebody|all|all of (?:it|them)|the .*|my (?!customer |client )\w+(?: \w+)?|(?:i|we|you|he|she|they|it|to|in|on|for|if|do|does|is) .*|our .*|your .*|a .*|an .*|this .*|that .*|these.*|those.*|kleegr|clever|clear|here|there|going on|happening|up|new|next|money|people|jobs?|customers?|today|tomorrow|bathroom|exit|yiddish|english|monsey|lakewood|brooklyn|whatsapp|google|quickbooks|friday|sunday|monday|tuesday|wednesday|thursday)$/i;
const strip = (t: string) => t.trim().replace(/^(?:my (?:customer|client|tenant|borrower)|customer|client|mr|mrs|miss|ms|dr|reb|rabbi|the)\.? /i, '').replace(/(?:'s|s')?(?: (?:job|loan|order|file|case|car|deal|project|kitchen|repair|quote|return|status|family|thing|guy|matter|trip|box|wig|account|payment|bill|invoice|papers?|application|house|apartment))+$/i, '').replace(/'s$/i, '').replace(/^(?:with|of|on|at) /i, '').trim();
const full = (c: Contact) => `${c.firstName} ${c.lastName}`.trim(), low = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
const num = (n: number) => ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] ?? String(n);
export const day = (t: string | number) => { const d = new Date(t), n = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n > 1 && n < 7 ? `on ${d.toLocaleDateString('en-US', { weekday: 'long' })}` : `on ${d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`; };
export const at = (t: string) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', ''), usd = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

/** So much is going on with somebody: of three Kleins it's the one he's asking about. */
const goes = (c: Contact): number => { const s = S(); return s.opportunities.filter((o) => o.contactId === c.id && o.status === 'open').length * 3 + s.visits.filter((v) => v.status === 'pending' && s.jobs.find((j) => j.id === v.jobId)?.contactId === c.id).length * 2 + s.appointments.filter((a) => a.contactId === c.id && +new Date(a.startTime) > Date.now()).length + s.invoices.filter((i) => i.contactId === c.id && i.status !== 'draft' && dueOf(i) > 0).length; };
const best = (l: Contact[]) => [...l].sort((a, b) => goes(b) - goes(a))[0];
/** The customer he means, also when the hall made the name a little wrong. */
export function customer(name: string): Contact | undefined {
  const l = S().contacts.filter((c) => c.firstName || c.lastName), n = low(name); if (!n) return undefined;
  const exact = l.filter((c) => low(full(c)) === n); if (exact.length) return best(exact); const last = l.filter((c) => low(c.lastName) === n); if (last.length) return best(last); const co = S().companies.find((x) => low(x.name) === n || low(x.name).startsWith(`${n} `)); if (co) { const c = best(l.filter((x) => co.contactIds.includes(x.id))); if (c) return c; }
  const first = l.filter((c) => low(c.firstName) === n); if (first.length) return best(first); const near = n.length > 3 ? l.filter((c) => (n.includes(' ') ? alike(full(c), name) > 0.74 : alike(c.lastName, name) > 0.79 && low(c.lastName)[0] === n[0] && Math.abs(c.lastName.length - name.length) < 3)) : []; return best(near);
}
const man = (name: string): User | undefined => { const n = low(name); return S().users.find((u) => !u.isCurrentUser && (low(u.name) === n || low(u.name.split(' ')[0]) === n)); };
/** Whose hands it's in, by the first name. */
const hands = (id?: string): string => { const u = S().users.find((x) => x.id === id); return !u ? '' : u.isCurrentUser ? 'you' : u.name.split(' ')[0]; };

/** Where it is with that customer, in one sentence. What he asked comes first; nothing of that is there, then where it stands. */
export function standsWith(c: Contact, asks: Asks = 'where', called = c.lastName || c.firstName): string {
  const s = S(), n = called, jobs = s.jobs.filter((j) => j.contactId === c.id && !j.cancelled), of = (id: string) => jobs.some((j) => j.id === id), now = Date.now(), visits = s.visits.filter((v) => of(v.jobId)), here = visits.find((v) => v.status === 'checkedin');
  const next = [...visits.filter((v) => v.status === 'pending' && +new Date(v.start) > now - 36e5).map((v) => ({ t: v.start, who: hands(v.userIds[0]) })), ...s.appointments.filter((a) => a.contactId === c.id && a.status !== 'cancelled' && !a.blocked && +new Date(a.startTime) > now).map((a) => ({ t: a.startTime, who: hands(a.userId) }))].sort((a, b) => +new Date(a.t) - +new Date(b.t))[0];
  const deals = s.opportunities.filter((o) => o.contactId === c.id), deal = deals.find((o) => o.status === 'open') ?? deals.sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))[0], step = deal && s.pipelines.find((p) => p.id === deal.pipelineId)?.stages.find((x) => x.id === deal.stageId)?.name, has = hands(deal?.ownerId);
  const bills = s.invoices.filter((i) => i.contactId === c.id && i.status !== 'draft'), owes = bills.reduce((t, i) => t + (i.status === 'paid' ? 0 : dueOf(i)), 0), paper = s.papers.find((p) => p.contactId === c.id && p.status === 'waiting');
  const goes_ = next && (next.who && next.who !== 'you' ? `${next.who} sees ${n} ${day(next.t)} at ${at(next.t)}.` : `${n} is on your calendar ${day(next.t)} at ${at(next.t)}.`), owe = owes > 0 ? `${n} still owes you ${usd(owes)}.` : '', stands = step ? (deal!.status === 'open' ? (has && has !== 'you' ? `${has} has ${n}, and it stands at "${step}".` : `${n} stands at "${step}", and you have it.`) : `${n} is at "${step}", and nothing is open.`) : '';
  if (asks === 'paid') { const l = bills.filter((i) => i.status === 'paid' && i.paidAt).sort((a, b) => +new Date(b.paidAt!) - +new Date(a.paidAt!))[0]; return l ? `${n} paid ${usd(l.total)} ${day(l.paidAt!)}${owes > 0 ? `, and still owes you ${usd(owes)}` : ''}.` : owe ? `${n} didn't pay yet, and owes you ${usd(owes)}.` : `${n} didn't get a bill from you yet.`; }
  if (asks === 'money') return owe || (bills.length ? `${n} paid everything, and owes you nothing.` : `${n} didn't get a bill from you yet.`); if (asks === 'when') return goes_ || `${n} isn't on the calendar yet.`;
  if (asks === 'done' && step) return deal!.status === 'open' ? `Not yet, ${n} stands at "${step}".` : `Yes, ${n} is done, at "${step}".`;
  if (asks === 'said') { const v = s.conversations.filter((x) => x.contactId === c.id).map((x) => x.id), m = s.messages.filter((x) => v.includes(x.conversationId) && x.direction === 'inbound' && x.channel !== 'call' && x.body).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))[0]; return m ? `This is what ${n} wrote you ${day(m.createdAt)}.` : `${n} didn't write you anything yet.`; }
  if (here) return `${hands(here.userIds[0]) === 'you' ? 'You are' : `${hands(here.userIds[0])} is`} at ${n} right now.`; if (asks === 'who') return next?.who ? goes_! : stands || goes_ || `Nobody has ${n} yet.`;
  if (paper && !step) return `${n} still has to sign a paper.`; return (deal?.status === 'open' && stands) || goes_ || owe || stands || `${n} has nothing open right now.`;
}
/** Where one of his own people is, or how far. */
function standsMan(u: User, asks: Asks): { path: string; line: string } {
  const s = S(), n = u.name.split(' ')[0], today = s.visits.filter((v) => v.userIds.includes(u.id) && v.status !== 'cancelled' && new Date(v.start).toDateString() === new Date().toDateString()).sort((a, b) => +new Date(a.start) - +new Date(b.start)), at_ = (v?: (typeof today)[number]) => s.contacts.find((c) => c.id === s.jobs.find((j) => j.id === v?.jobId)?.contactId)?.lastName ?? '';
  if (today.length) { const here = today.find((v) => v.status === 'checkedin'), next = today.find((v) => v.status === 'pending'), done = today.filter((v) => v.status === 'completed').length, path = '/field-services/schedule'; if (asks === 'done' || (!here && !next)) return { path, line: done === today.length ? `${n} is done with everything for today.` : `${n} did ${num(done)} of ${num(today.length)} jobs today.` }; return { path, line: here ? `${n} is at ${at_(here)} right now${next ? `, and then at ${at_(next)}` : ''}.` : `${n} goes to ${at_(next)} at ${at(next!.start)}.` }; }
  const a = s.appointments.filter((x) => x.userId === u.id && x.status !== 'cancelled' && !x.blocked && +new Date(x.startTime) > Date.now()).sort((x, y) => +new Date(x.startTime) - +new Date(y.startTime))[0], who = s.contacts.find((c) => c.id === a?.contactId)?.lastName; if (a && who) return { path: '/calendars', line: `${n} sees ${who} ${day(a.startTime)} at ${at(a.startTime)}.` };
  const t = s.tasks.filter((x) => x.assigneeId === u.id && x.status === 'open').length; return t ? { path: '/productivity?tab=tasks', line: `${n} has ${num(t)} open ${t === 1 ? 'task' : 'tasks'}, right in here.` } : { path: '/calendars', line: `${n} has nothing on the calendar right now.` };
}
/** Is it a question about somebody, and who is it? Nothing: then it's something else he said. */
export function whereIs(words: string, /** Who was it about just now: "and what does he owe?" */ last?: string): Where | undefined {
  let w = plain(words).replace(LEAD, '').replace(/^((?:where|what|when|who|how|did|is|does|has)\b.{6,40}?),? (?:if you|if it|since|because|you know|right|for example|for instance|let'?s say)\b.*$/i, '$1').trim(); if (!w || w.split(' ').length > 18) return undefined; let asks: Asks | undefined, name = '';
  if (/^(?:who|when|where|what|is|did|does|has) /i.test(w)) w = w.replace(/ (?:today|tomorrow|tonight|now|this (?:morning|week)|next week|on (?:sun|mon|tues|wednes|thurs|fri)day)(?= (?:to|at|with|by|for|in) )/i, ''); /* "Who goes tomorrow to Klein?" */
  const t = w.match(THEY); if (t && !/^(?:he|she|they|everybody|everyone|people|customers?|i|we|you|nobody)$/i.test(t[1].trim())) { name = strip(t[1]); asks = /how much|owe|pay|paid/i.test(t[2] + t[3]) ? 'money' : /^when/i.test(t[2]) || /\bcom(?:e|ing)\b/i.test(t[3]) ? 'when' : /^who/i.test(t[2]) ? 'who' : 'where'; }
  else { w = w.replace(/,? (?:please|already|yet|now|right now|again|at all|anyway|for me|exactly|guys)$/i, ''); for (const [k, r] of ASK) { const m = w.match(r); if (m?.[1]) { asks = k; name = strip(m[1]); break; } } }
  if (!asks) { const one = strip(w); if (one.split(' ').length < 3 && one === one.replace(/[^\p{L}' -]/gu, '') && /^\p{Lu}/u.test(one) && !THING.test(one)) { const c = customer(one); if (c && [low(c.lastName), low(full(c))].includes(low(one))) return about(c, 'where', name_(one, c)); } return undefined; }
  if (/^(?:he|she|him|her|they|them|it|that|that one|this one)$/i.test(name) && last) { const c = S().contacts.find((x) => x.id === last); if (c) return about(c, asks, c.lastName || c.firstName); }
  if (!name || name.split(' ').length > 3) return undefined; const u = man(name), c = customer(name); if (u && (!c || low(c.lastName) !== low(name))) { const x = standsMan(u, asks); return { man: u.id, name: u.name, asks, ...x }; } if (c) return about(c, asks, name_(name, c));
  if (new RegExp(`\\bthe ${name.replace(/[^\p{L}' -]/gu, '')}\\b(?! (?:family|lady|job|house))`, 'iu').test(words) || THING.test(name) || THING.test(plain(name)) || /^(?:on |next |this )?(?:sun|mon|tues|wednes|thurs|fri|satur)day\b|\b(?:morning|afternoon|evening|night|week|month)s?$|^(?:january|february|march|april|may|june|july|august|september|october|november|december|chanukah|pesach|sukkos|purim|shabbos|yom ?tov)\b/i.test(name) || !/^\p{Lu}/u.test(name) || !nowIndustry() || isPage(name)) return undefined;      // a name nobody has in here: he sees how it would be
  const like = best(S().contacts.filter((x) => x.lastName && S().opportunities.some((o) => o.contactId === x.id && o.status === 'open'))); return like ? { ...about(like, asks), first: `${name} isn't in this demo, so take ${like.lastName}.` } : undefined;
}
const name_ = (said: string, c: Contact) => (low(said) === low(c.firstName) ? c.firstName : c.lastName || c.firstName);
const about = (c: Contact, asks: Asks, called?: string): Where => ({ who: c.id, name: full(c), asks, path: asks === 'said' ? '/conversations' : '/contacts', line: standsWith(c, asks, called) });

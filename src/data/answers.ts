/**
 * The demo's own small answering machine, for when no real AI is connected: it knows only what
 * stands in the account (questions and answers, services, hours, free times) and says so when it doesn't.
 */
import type { Account, Knowledge, Product } from '@/types';
import { aside, everyday, shelf, type Ours } from './everyday';
import { openLine } from './hours';
import { restIn } from '@/people/rest';
import { either, timesIn } from '@/people/times';

export interface Known { account: Account; knowledge: Knowledge[]; products: Product[]; /** The next free times, spoken. */ free: string[]; rules: string[]; /** When this customer is already in. */ his?: string; /** Only the answer, nothing around it. */ short?: boolean; team?: string[]; areas?: Ours['areas']; towns?: string[]; langs?: string[] }
export interface Reply { text: string; /** It offers a time. */ offers?: boolean; /** The customer took one: which. */ takes?: number; /** That hour. */ at?: number; /** He named an hour of his own. */ own?: boolean; /** It didn't know. */ gap?: string; /** A person has to take over. */ hand?: boolean; /** The rule it kept to when it said no. */ kept?: string; /** What it does by itself with these words (modules/ai/more/mind.ts). */ acts?: { id: string; kind: string; what: string; value?: string }[]; /** The call goes to somebody, by which line of the list. */ pass?: string }

const STOP = new Set('a an the is are do does you your i my we our it to for of on in at and or how much can could what when where with be have has there me please hi hello thanks thank that this want need would like get'.split(' '));
const bits = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/(ing|ed|es|s)$/, ''));
const like = (a: string, b: string) => { const x = bits(a), y = new Set(bits(b)); return x.length ? x.filter((w) => y.has(w)).length / Math.min(x.length, Math.max(1, y.size)) : 0; };
const usd = (n: number) => '$' + n.toLocaleString('en-US');

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
/** Does this hour keep to the rules? "Never on Friday", "not before ten", "only mornings". */
export function fits(rules: string[], t: number): boolean {
  const d = new Date(t), hour = d.getHours() + d.getMinutes() / 60;
  return rules.every((r) => {
    const w = r.toLowerCase(), no = /never|don'?t|\bnot?\b/.test(w), day = DAYS.findIndex((x) => w.includes(x)), n = Number(w.match(/(?:before|after) (\d+)/)?.[1] ?? { nine: 9, ten: 10, eleven: 11, twelve: 12, noon: 12, one: 1, two: 2, three: 3, four: 4, five: 5 }[w.match(/(?:before|after) (nine|ten|eleven|twelve|noon|one|two|three|four|five)/)?.[1] as 'ten'] ?? 0), h = n && n < 8 ? n + 12 : n;
    if (!/book|offer|appointment|time|come|visit|morning|afternoon|before|after|on (sun|mon|tues|wednes|thurs|fri)day/.test(w) || /answer|say that|say:|\bpass\b/.test(w)) return true;
    // "On Friday after noon: only no heat" shuts Friday afternoon, not the other four days
    if (/^on \w+days? (after|before) .*\bonly\b/.test(w) && day >= 0 && h) return !(d.getDay() === day && (/before/.test(w) ? hour < h : hour >= h));
    if (no && day >= 0 && d.getDay() === day) return false; if (/only/.test(w) && day >= 0 && d.getDay() !== day) return false;
    if (h && /before/.test(w) && (no ? hour < h : /only/.test(w) && hour >= h)) return false; if (h && /after/.test(w) && (no ? hour >= h : /only/.test(w) && hour < h)) return false;
    return !(/only .*morning/.test(w) && hour >= 12) && !(/only .*afternoon/.test(w) && hour < 12);
  });
}
/** "Ask for the address first" */
export const asks = (rules: string[]) => { for (const r of rules) { const m = r.match(/\bask (?:them |him |her |everybody |people )?(?:for |what |where )?(?:the |their |his |her |a |is )*([a-z ]+?)(?: first| before| right away|,|$)/i); if (m && /\bfirst|before|always|right away/i.test(r) && !/^if|when/i.test(r)) return m[1].trim().toLowerCase(); } return ''; };
/** "If somebody asks for me, tell them I'm on a job" */
function told(rules: string[], w: string, owner: string): string | undefined {
  for (const r of rules) {
    const m = r.match(/^(?:if|when) (?:somebody|someone|anybody|they|he|a customer|people)(?:'s)? (?:asks?|calls?|wants?|writes?|says?|is|needs?)?\s*(?:for |about |if |to |something )?(.+?)(?:,| then)? (?:you )?(?:say|tell (?:him|her|them|people)|answer)(?: that)?:? (.+)$/i); if (!m) continue;
    const about = m[1].toLowerCase(), say = m[2].replace(/^["“]|["”]$/g, ''), me = /^(me|the owner|the boss)$/.test(about.trim()), out = /^i('m| am)\b/i.test(say) ? say.replace(/^i('m| am)\b/i, `${owner.split(' ')[0]} is`) : say;
    if (me ? new RegExp(`\\b(owner|boss|${owner.split(' ')[0]}|${owner.split(' ').slice(-1)[0]})\\b`, 'i').test(w) : /pric|cost/.test(about) ? isPrice(w) : like(about, w) >= 0.5) return `${out[0].toUpperCase()}${out.slice(1)}${/[.?!]$/.test(out) ? '' : '.'}`;
  }
  return undefined;
}

export function reply(words: string, k: Known, before: string[] = []): Reply {
  const first = asks(k.rules), said = before[before.length - 1] ?? '', question = first ? `What's the ${first}?` : '';
  const ai = robot(words, k, before); if (ai) return ai;
  if (first && !/^(hi|hello|hey|thanks|thank you|bye|good (morning|afternoon))\b[^?]*$/i.test(words.trim()) && !/(speak|talk).*(person|human|somebody)|angry|lawyer/i.test(words)) {
    if (said.endsWith(question) && said !== `Sure. ${question}` && !/^I'm passing/.test(said)) return { text: `Thank you, I have it.${k.free.length > 1 ? ` When is it good for you, ${either(k.free)}?` : ' What can we do for you?'}`, offers: k.free.length > 1 };
    if (said.endsWith(question)) { const r = answer(before[before.length - 2] ?? words, k, before.slice(0, -2)); return { ...r, text: `Thank you. ${r.text.replace(/^Sure\. /, '')}` }; }
    /* a plain question gets its answer first, and an emergency never waits for the address */ if (!before.some((b) => b.endsWith(question))) { const r = answer(words, k, before), plain = !r.offers && !r.gap && r.takes === undefined && !/\?$/.test(r.text); if (/isn't at the phone/.test(r.text) || (first === 'address' && r.text.startsWith(k.account.street))) return r; return plain && (r.hand ? /passing this on right now/.test(r.text) : /\?/.test(words)) ? { ...r, text: `${r.text} ${question}` } : { text: `Sure. ${question}` }; }
  }
  return answer(words, k, before);
}
function answer(words: string, k: Known, before: string[]): Reply {
  const ai = robot(words, k, before); if (ai) return ai;
  const x = told(k.rules, words, k.account.owner), more = x && isPrice(words) && k.free.length > 1 ? ` When can we see you, ${either(k.free)}?` : '', r: Reply = x ? { text: x + more, offers: !!more } : plainly(words, k, before);
  return k.short ? { ...r, text: r.offers ? r.text : r.text.split(/(?<=[.!?]) /)[0] } : r;
}
/** "Are you a robot?", in all the ways people ask it, the rude ones too. */
export const ROBOT = /\b(are|r) (you|u|we|this) .{0,26}\b(robot|bot|machine|computer|recording|real|human|person|ai|a\.i|alive)\b|\b(is|am) (this|that|it|i) .{0,30}\b(robot|bot|machine|computer|recording|ai|a\.i|human|real|person)\b|\b(you'?re|you are|sounds? like|this is|it'?s) (just )?(a|an|another|some|one of those)?\s*(stupid |dumb |damn |freaking )?(robot|bot|machine|computer|recording|ai)\b|\b(robots?|chatbots?|bots?)\b|\breal (person|human|man|woman)\b|\b(any|some)(body|one) (real|there who'?s real|alive)\b/i;
/** Not the owner by name, just somebody who isn't a machine. */
export const PERSON = new RegExp([/\b(speak|talk|get|give|want|need|put|connect|transfer|pass)\b[^.?!]{0,24}\b(a human|human being|real (person|human)|a person|person|somebody real|somebody|someone|representative|operator)\b|^(a |an? real )?(human|person|representative|operator|agent)( please)?[.!?]*$/.source, /\b(somebody|someone|anybody|anyone|person|human|man|woman) (who'?s |that'?s )?(real|alive|human)\b.{0,24}\b(call|phone|speak|talk|help|answer)\b/.source, /\b(can|could|will|would|have|let|get|tell|should|please have) (a |an? real )?(somebody|someone|person|human|anybody)( real| else| from the office)? (please |just )?(call|phone|ring|speak to|talk to) me\b(?!.{0,20}\b(when|if|before|once|as soon)\b)/.source].join('|'), 'i');
/** "I do not talk to machines." */
export const NOBOTS = /\b(do not|don'?t|won'?t|will not|not going to|can'?t|hate to|never) (want to |like to |like |wanna )?(talk|talking|speak|speaking|deal|dealing|text|texting|chat|chatting|write|writing) (to|with) (a |an |the |any |your |this |these |those |another )?(machine|robot|computer|bot|ai|recording)s?\b/i;
/** "I need somebody to fix the boiler", "can you get someone here today?": that's work, not a wish for a person instead of the AI. */
const FOR_WORK = /\b(somebody|someone|a person|people)\b (who can |that can |to |out |over |down |in |up )*(here|come|look|fix|check|see|clean|paint|install|build|do|drive|watch|start|work|help (me|us) (with|move)|today|tomorrow|this week|for \w+|on (?!the (phone|line))\w+)\b/i;
/** He wants a person and not the AI, by phone and by text the same. */
export const wantsPerson = (words: string): boolean => { const t = words.toLowerCase(); return (PERSON.test(t) && !(FOR_WORK.test(t) && !/robot|machine|bot\b|\bai\b|real|human|speak|talk/.test(t)) || (NOBOTS.test(t) && /\b(call|phone|speak|talk to|get|give|somebody|someone|anybody)\b.*\b(me|real|human|person|somebody|someone)\b/.test(t.replace(NOBOTS, '')))) && !/\b(am i|is this|are you) .{0,12}(talking|speaking) (to|with)\b/.test(t); };
/** "Yes, please call me when you can": a call back is all he wants, and it has to stand on somebody's list. */
export const wantsCall = (words: string): boolean => /(^|[.,!?;] ?|\b(please|just|you|somebody|someone|and|or|yes|ok|then|to|should) )(call|ring|phone) me( back| up)?( please)?(,? (when(ever)?|as soon as|once|if) (you can|you have (a )?(minute|moment|second|time)|you get (a|the) (chance|minute)|you'?re free|possible))?( (right back|today|tonight|tomorrow|asap|later|now|soon|in the (morning|afternoon)|this (morning|afternoon)))?( please)?\s*[.!?]*$|\bgive me a (quick )?(call|ring)\b/i.test(words.trim()) && !/\b(don'?t|do not|never|no need|nobody|didn'?t|won'?t|stop|instead of)\b[^.?!]{0,24}\b(call|ring|phone)/i.test(words);
/** She says the truth at once, in one friendly sentence, and goes on with what they were at. */
function robot(w: string, k: Known, before: string[]): Reply | undefined {
  const last = before[before.length - 1] ?? '', offer = /\bor\b.*\?/.test(last) && timesIn(last).length > 1 && k.free.length > 1;
  if (/or can i help\?$/i.test(last) && /^(yes|yeah|yep|please|ok|sure|a person|somebody|someone|the first)\b/i.test(w) && !/\b(you|help)\b/i.test(w)) return { text: 'I\'m giving this to a person right now. You\'ll hear from them today.', hand: true };
  if (wantsPerson(w)) return { text: `${ROBOT.test(w.replace(PERSON, '')) || /robot|bot\b|machine|computer/i.test(w) ? 'Yes, I\'m the office\'s AI. ' : ''}I'm giving this to a person right now. You'll hear from them today.`, hand: true };
  if (!ROBOT.test(w) || /robot vac/i.test(w) || /\b(speak|talk|get|give|want|need|connect|transfer|pass|send)\b.{0,24}\b(human|person|somebody|someone)\b/i.test(w) && !/\b(am i|are you|is this|is that)\b/i.test(w)) return undefined;
  if (/\b(speak|talk|get|give|want|need|connect|transfer|pass)\b.{0,24}\b(human|person|somebody|someone)\b/i.test(w.replace(/\b(am i|are you|is this|is that)\b[^.?!]*[.?!]?/gi, ''))) return { text: 'Yes, I\'m the office\'s AI. I\'m giving this to a person right now, you\'ll hear from them today.', hand: true };
  if (/don'?t (talk|speak|text|chat|write) (to|with)|no robots|hate (talking|texting|robots)|not (talking|speaking|texting|writing) (to|with)/i.test(w)) return { text: 'Fair enough. Yes, I\'m the office\'s AI. Should I get you a person, or can I help?' };
  const yes = /stupid|dumb|damn|hate|useless|garbage|annoying/i.test(w) ? 'Fair enough. Yes, I\'m the office\'s AI, and I\'m quick.' : before.some((x) => /yes, i'?m the office'?s ai/i.test(x)) ? 'Still the office\'s AI.' : 'Yes, I\'m the office\'s AI.';
  return offer ? { text: `${yes} ${k.free[0][0].toUpperCase()}${either(k.free).slice(1)}?`, offers: true } : { text: `${yes} What can I do for you?` };
}
export const isPrice = (w: string) => /how much|price|cost|\bcharg(e|es|ed|ing)\b|\$|expensive/i.test(w);
/** The services he can mean, best one first. More than one when the words fit several alike: "a boiler". */
export function meant(w: string, products: Product[]): Product[] {
  const q = bits(w); if (!q.length) return [];
  const l = products.map((p) => { const name = bits(p.name), hit = name.filter((b) => q.includes(b)).length, all = hit / Math.max(1, name.length), mine = q.filter((b) => name.includes(b)).length / q.length; return { p, all, n: all === 1 ? 1 + name.length / 10 : hit && (mine === 1 || (all >= 0.5 && mine > 0.5)) ? all : 0 }; }).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  return l.filter((x) => x.n === l[0].n).map((x) => x.p);
}
const cover = (w: string, name: string) => { const said = [...new Set(bits(w))].filter((x) => !/^(price|cost|charg|about|new|old|one|our|hous|home|insurance|today|tomorrow|please|usual|rough|exactly)$/.test(x)), of = new Set(bits(name)); return said.length ? said.filter((x) => of.has(x) || [...of].some((y) => y.startsWith(x) || x.startsWith(y))).length / said.length : 1; };
/** None of the times that were offered: he wants others. */
/** Is there anything to answer? A yes, a thanks, a piece of news: no, and then nothing is suggested either. */
export function wantsAnswer(words: string, before = ''): boolean {
  const w = words.trim(); if (/\?/.test(w) || ROBOT.test(w) || restIn(w)?.how === 'ask') return true; if (/flood|\bfire\b|smell gas|smoke|burst|emergency|water (is )?(coming|pouring|running)|terrible|lawyer|refund|not happy/i.test(w)) return true;
  if (/\bor\b.*\?/.test(before) && timesIn(before).length > 1 && (declines(w) || timesIn(w).length > 0 || /^(the )?(first|second|earlier|later|last)\b/i.test(w))) return true;
  if (/^(can|could|do|does|did|is|are|will|would|when|where|what|which|how|who|why)\b/i.test(w) && w.split(/\s+/).length > 2) return true;
  return /\b(i|we)( really| still| also)? (need|want|would like|am looking for|are looking for)\b|\b(i|we)('d| would) like\b|\bplease (send|call|tell|give|let me know)\b|\bcall me\b|\b(cancel|move|change) (my|the|our|it)\b|\blooking for (a|an|some|somebody|someone)\b/i.test(w) && !/\b(don'?t|didn'?t|no longer) (need|want)\b/i.test(w);
}
/** Workers, subs, suppliers: they're ours or work with us. A talk with them is for a person. */
export const withUs = (tags: string[]) => tags.some((t) => /^(worker|sub|crew|driver|helper|supplier|carrier|vendor|partner|staff|team|underwriter|adjuster|aide|teacher|technician)s?$/i.test(t));
export const declines = (words: string) => /\bneither\b|\bnone of (them|those|these)\b|doesn'?t work|don'?t work|can'?t (then|make (it|that|either))|\b(an)?other (time|day)|(something|anything|what) else do you have|(something|anything) (later|earlier)/i.test(words);
function plainly(words: string, k: Known, before: string[] = []): Reply {
  const w = words.toLowerCase().trim(), noPrice = k.rules.some((r) => /never|don'?t|not?\b/i.test(r) && /pric|cost|how much/i.test(r) && !/isn'?t (on|in) the|make up|made up|invent|guess/i.test(r)), offered = /\bor\b.*\?/.test(before[before.length - 1] ?? '') && timesIn(before[before.length - 1] ?? '').length > 1, people = /staff|temp agency|home (care|health)|nurs|employment/i.test(k.account.trade ?? '');
  if (/flood|\bfire\b|smell gas|gas (leak|smell)|smoke|burst|emergency|water (is )?(coming|pouring|running)/i.test(w)) return { text: 'I\'m passing this on right now. Somebody calls you in a minute.', hand: true };
  if (/(speak|talk|real|human).*(person|someone|somebody|human|owner|manager)|angry|terrible|lawyer|complain|refund|not happy/i.test(w)) return { text: 'I\'m giving this to a person right now. You\'ll hear from them today.', hand: true };
  const lands = timesIn(words)[0]?.toLowerCase(); if (k.his && !/\?|change|move|instead|another|different|can'?t/.test(w) && ((lands && k.his.toLowerCase().includes(lands.replace(/:00.*/, ''))) || /^(ok|great|perfect|thank|good|got it|see you)/i.test(w))) return { text: `Perfect, see you ${k.his}!` };
  if (!people && !/^(hi|hey|hello)?[,!. ]*(did|has|have) (any|some)(body|one)\b/.test(w) && /\b(when|how soon|how fast|what time)\b.{0,6}\b(can|could|will|would|do|are|is)\b.{0,12}\b(you|somebody|someone|anybody|anyone|he|they|i)\b.{0,20}\b(come|coming|here|send|get to|get here|see|look)|\b(come|send|be here|somebody|someone)\b.{0,30}\b(today|tomorrow|now|this week)\b.*\?/.test(w) && k.free.length > 1) return { text: `${/not work|isn'?t work|broke|leak|no heat|no hot|stopped|stuck/.test(w) ? 'I\'m sorry to hear that. ' : ''}The first I have is ${either(k.free)}. Which is better?`, offers: true };
  const fit = meant(w, k.products), service = fit[0], sure = !service || cover(w, service.name) >= 0.4, price = isPrice(w) || (!!service && /\babout\b/.test(w)), cost = (p: Product) => (p.price ? usd(p.price) : 'free'), offer = k.free.length > 1;
  if (offered && offer && declines(words)) return { text: `No problem. ${k.free[0][0].toUpperCase()}${either(k.free).slice(1)}?`, offers: true };
  if (offered && (/^(the )?(first|earlier|yes|ok|sure|good|perfect|great)|works|\b(first|earlier)\b/i.test(w) || /(second|later|last)/i.test(w) || /\d/.test(w))) { const day = w.match(/\b(today|tomorrow|(sun|mon|tues|wednes|thurs|fri)day)\b/)?.[1], i = /(second|later|last)/i.test(w) ? 1 : k.free.findIndex((f) => (!day || f.toLowerCase().includes(day)) && (w.match(/\d+/g) ?? []).some((n) => new RegExp(`\\b${n}(:|\\b)`).test(f))); const own = timesIn(words)[0], digit = i < 0 && !(own && /\d/.test(own)) && !/^(the )?(first|earlier|yes|ok|sure|good|perfect|great)|works|\b(first|earlier|second|later|last)\b/i.test(w); /* "12 Maple Lane" is no hour */ if (digit) return plainly(words, k, []); if (i < 0 && own && /\d/.test(own)) return { text: `${own[0].toUpperCase()}${own.slice(1)}, you're in. See you then!`, own: true }; const at = i < 0 ? 0 : i; if (k.free[at]) return { text: `You're in for ${k.free[at]}. You'll get a text in a minute. Anything else?`, takes: at }; }
  // a question about the price isn't answered with how long it takes, and the other way round
  const long = /how long/i.test(w), kind = (q: string) => (isPrice(q) ? 'price' : /how long/i.test(q) ? 'long' : /when|what time/i.test(q) ? 'when' : ''), mine = price ? 'price' : long ? 'long' : '';
  const best = k.knowledge.filter((x) => !(/\bhow (can|do|does|should) (i|we|one) pay\b/.test(w) && /parts|plan|month|install/i.test(x.q))).filter((x) => (mine ? !kind(x.q) || kind(x.q) === mine : kind(x.q) !== 'price' && kind(x.q) !== 'long')).map((x) => ({ x, n: Math.min(like(x.q, w), like(w, x.q)) || Math.max(like(x.q, w), like(w, x.q)) * 0.6 })).sort((a, b) => b.n - a.n)[0];
  // what he told it himself, word for word: that isn't a price, so his rule doesn't stand in its way
  if (price && noPrice && best && best.n >= 0.9 && !/\$|\d/.test(best.x.a)) return { text: best.x.a };
  if (price && noPrice) return { text: `That's for the office to say, and you'll hear it today. ${offer ? `When can we see you, ${either(k.free)}?` : 'What\'s the best number to reach you?'}`, offers: offer };
  if (best && best.n >= 0.66) return { text: best.x.a };
  if (price && fit.length > 1) return { text: `${fit.slice(0, 3).map((p, i) => `${i ? p.name.toLowerCase() : p.name} is ${cost(p)}`).join(', ')}. Which one do you need?` };
  const all = fit.length ? undefined : everyday(words, { ...k, noPrice }, before[before.length - 1]); if (all) return all;
  if (price && service && !sure) return { text: 'Let me ask the office. You hear back from us today.', gap: words.trim() };
  if (price && service && shelf(service, k.account.trade)) return { text: aside(service, cost(service)) };
  if (price && service) return { text: `${service.name} is ${cost(service)}. ${offer ? `Should I put you in, ${either(k.free)}?` : 'Should I put you in?'}`, offers: offer };
  if (long && service?.minutes) return { text: `${service.name} takes about ${service.minutes < 60 ? `${service.minutes} minutes` : service.minutes === 60 ? 'an hour' : `${Math.round(service.minutes / 30) / 2} hours`}.` };
  if (best && best.n >= 0.6) return { text: best.x.a };
  if (/\b(when|what|how late|how early|until|till|are you|do you|you|office)\b.{0,30}\b(open|closed?|hours)\b|\b(your|office|opening) hours\b|^(open|hours)\b|\bopen (on |this )?(today|tomorrow|now|late|sundays?|fridays?)\b|(sunday|friday).*\bopen\b/i.test(w) && !/appoint|book|see (you|me)|(come|came) out|for me\b/i.test(w)) return { text: `We're open ${openLine(k.account.hours)}.` };
  if (/where (are|is) (you|your|the (office|shop|store|place))|where (do|can|should) (i|we) (come|go|find|bring)|(your|the office'?s?|what'?s the) address|\blocated\b/i.test(w)) return { text: `${k.account.street}, ${k.account.town}.` };
  if (service && shelf(service, k.account.trade) && !noPrice && /^(do you|is there|are there|have you|you (do|have)|does)/i.test(w)) return { text: `Yes. ${aside(service, cost(service))}` };
  if (service && /^(do you|is there|are there|have you|you (do|have)|can you do|does)/i.test(w)) return { text: `Yes. ${noPrice ? '' : `${service.name} is ${cost(service)}. `}${offer ? `Should I put you in, ${either(k.free)}?` : 'Should I put you in?'}`, offers: offer };
  if (/\breceipt\b/.test(w) && !/wrong|mistake|didn'?t (get|come|receive)|never|not right/.test(w)) return { text: 'Of course, it\'s in your email. If you don\'t see it, write here and we send it again.' };
  if (/\bcan (he|she|you|they|luis|somebody)\b.{0,30}\b(too|also|as well)\b|\bcan (he|she|you|they) also\b/i.test(w) && !people && !/\b(send|text|e-?mail|tell|call|write)\b/.test(w)) return { text: 'Of course, that gets done on the same visit.' };
  if (/\b(bill|invoice|charged?|receipt|refund|paid|payment)\b/i.test(w)) return { text: 'Let me look at that right now. You hear from us today.', hand: true };
  if (/\bsend (me|us|it|over|something|the|a|an)\b.*\b(estimate|price|paper|contract|agreement|proposal|writing|rates?)\b/i.test(w)) return { text: 'Of course, you get it from us today.', hand: true };
  if (offer && /\b(move|change|switch|reschedule|push)\b.*\b(appointment|visit|time|today|tomorrow|to|(sun|mon|tues|wednes|thurs|fri)day)\b|can'?t make it/i.test(w)) return { text: `Sure. ${k.free[0][0].toUpperCase()}${either(k.free).slice(1)} instead?`, offers: true };
  // somebody who needs workers doesn't get a visit offered
  if (people && /\b(need|want|looking for|send|get|find)\b|\bpeople\b|\bworkers?\b/i.test(w)) return { text: 'Got it. I\'m looking who fits and is free, and you hear from us today.' };
  const visit = /appoint|\bbook\b|available|\bopenings?\b|\b(can|could|would|please|need|want)\b.{0,40}\b(come|visit|somebody|someone|see (me|us|it)|stop by|fit me|look at)\b|what (day|time)s?\b|\b(any|do you have|is there|have you got|got) (a |an |any |some)?(\w+ )?(time|times|slot|opening|appointment|morning|afternoon)\b|^(is )?(today|tomorrow|(sun|mon|tues|wednes|thurs|fri)day)\b.*(good|ok|possible|work|free)|how (soon|fast)|\bwhen (could|can|would|will) (it|that|this) be\b(?! (ready|done|finished|fixed|here|picked|delivered))|\b(do you have|have you got|you have|is there) (something|anything)\b.{0,24}\b(week|today|tomorrow|day|soon|sooner|earlier|open)\b/i.test(w);
  const needs = /\b(need|want|looking for|would like|'?d like|interested|have to get|schedule|set (it|me) up|put me (in|down)|sign me up|fix|install|replace|broke|leak|clogged|stuck|not working|doesn'?t work|stopped)\b/i.test(w);
  if ((service && (needs || visit)) || visit || (needs && !people && /\b(come|help|today|tomorrow|this week|asap|soon)\b/i.test(w))) return offer ? { text: `Sure. ${k.free[0][0].toUpperCase()}${either(k.free).slice(1)}, which is better?`, offers: true } : { text: visit ? 'Sure. What day is good for you?' : 'Got it, we\'re on it. You hear from us today.' };
  if (/^((ok(ay)?|great|perfect|good|alright|all right|wonderful)[,.! ]*)?(thanks|thank you|bye)|^(no|nope|that'?s (it|all))/i.test(w) && !/\?/.test(w)) return { text: 'Have a good day!' };
  if (/^((hi|hello|hey|good (morning|afternoon|evening))\b[\s!.,]*)+(\w+)?[\s!.,?]*$/i.test(w) && w.length < 25) { const own = k.rules.map((r) => r.match(/\bsays? ["“]?(.+?)["”]?,? (?:not|instead of) (?:hello|hi)\b/i)?.[1]).find(Boolean); return { text: own ? `${own}! What can we do for you?` : 'Hi! What can we do for you?' }; }
  const more = fit.length ? everyday(words, { ...k, noPrice }, before[before.length - 1]) : undefined; if (more) return more;
  return { text: 'Let me ask the office. You hear back from us today.', gap: words.trim() };
}

/**
 * The demo's own small answering machine, for when no real AI is connected: it knows only what
 * stands in the account (questions and answers, services, hours, free times) and says so when it doesn't.
 */
import type { Account, Knowledge, Product } from '@/types';
import { either, timesIn } from '@/people/times';

export interface Known { account: Account; knowledge: Knowledge[]; products: Product[]; /** The next free times, spoken. */ free: string[]; rules: string[]; /** When this customer is already in. */ his?: string; /** Only the answer, nothing around it. */ short?: boolean }
export interface Reply { text: string; /** It offers a time. */ offers?: boolean; /** The customer took one: which. */ takes?: number; /** That hour. */ at?: number; /** He named an hour of his own. */ own?: boolean; /** It didn't know. */ gap?: string; /** A person has to take over. */ hand?: boolean }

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
    if (no && day >= 0 && d.getDay() === day) return false; if (/only/.test(w) && day >= 0 && d.getDay() !== day) return false;
    if (h && /before/.test(w) && (no ? hour < h : /only/.test(w) && hour >= h)) return false; if (h && /after/.test(w) && (no ? hour >= h : /only/.test(w) && hour < h)) return false;
    return !(/only .*morning/.test(w) && hour >= 12) && !(/only .*afternoon/.test(w) && hour < 12);
  });
}
/** "Ask for the address first" */
const asks = (rules: string[]) => { for (const r of rules) { const m = r.match(/\bask (?:them |him |her |everybody |people )?(?:for |what |where )?(?:the |their |his |her |a |is )*([a-z ]+?)(?: first| before| right away|,|$)/i); if (m && /\bfirst|before|always|right away/i.test(r) && !/^if|when/i.test(r)) return m[1].trim().toLowerCase(); } return ''; };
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
  if (first && !/^(hi|hello|hey|thanks|thank you|bye|good (morning|afternoon))\b[^?]*$/i.test(words.trim()) && !/(speak|talk).*(person|human|somebody)|angry|lawyer/i.test(words)) {
    if (said.endsWith(question)) { const r = answer(before[before.length - 2] ?? words, k, before.slice(0, -2)); return { ...r, text: `Thank you. ${r.text.replace(/^Sure\. /, '')}` }; }
    if (!before.some((b) => b.endsWith(question))) return { text: `Sure. ${question}` };
  }
  return answer(words, k, before);
}
function answer(words: string, k: Known, before: string[]): Reply {
  const x = told(k.rules, words, k.account.owner), more = x && isPrice(words) && k.free.length > 1 ? ` When can we see you, ${either(k.free)}?` : '', r: Reply = x ? { text: x + more, offers: !!more } : plainly(words, k, before);
  return k.short ? { ...r, text: r.offers ? r.text : r.text.split(/(?<=[.!?]) /)[0] } : r;
}
const isPrice = (w: string) => /how much|price|cost|charge|\$|expensive/i.test(w);
/** The services he can mean, best one first. More than one when the words fit several alike: "a boiler". */
function meant(w: string, products: Product[]): Product[] {
  const q = bits(w); if (!q.length) return [];
  const l = products.map((p) => { const name = bits(p.name), hit = name.filter((b) => q.includes(b)).length, all = hit / Math.max(1, name.length), mine = q.filter((b) => name.includes(b)).length / q.length; return { p, all, n: all === 1 ? 1 + name.length / 10 : hit && (mine === 1 || (all >= 0.5 && mine > 0.5)) ? all : 0 }; }).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  return l.filter((x) => x.n === l[0].n).map((x) => x.p);
}
/** None of the times that were offered: he wants others. */
export const declines = (words: string) => /\bneither\b|\bnone of (them|those|these)\b|doesn'?t work|don'?t work|can'?t (then|make (it|that|either))|\b(an)?other (time|day)|(something|anything|what) else do you have|(something|anything) (later|earlier)/i.test(words);
function plainly(words: string, k: Known, before: string[] = []): Reply {
  const w = words.toLowerCase().trim(), noPrice = k.rules.some((r) => /never|don'?t|not?\b/i.test(r) && /pric|cost|how much/i.test(r) && !/isn'?t on the list/i.test(r)), offered = /\bor\b.*\?/.test(before[before.length - 1] ?? '');
  if (/flood|\bfire\b|smell gas|gas (leak|smell)|smoke|burst|emergency|water (is )?(coming|pouring|running)/i.test(w)) return { text: 'I\'m passing this on right now. Somebody calls you in a minute.', hand: true };
  if (/(speak|talk|real|human).*(person|someone|somebody|human|owner|manager)|angry|terrible|lawyer|complain|refund|not happy/i.test(w)) return { text: 'I\'m giving this to a person right now. You\'ll hear from them today.', hand: true };
  const lands = timesIn(words)[0]?.toLowerCase(); if (k.his && !/\?|change|move|instead|another|different|can'?t/.test(w) && ((lands && k.his.toLowerCase().includes(lands.replace(/:00.*/, ''))) || /^(ok|great|perfect|thank|good|got it|see you)/i.test(w))) return { text: `Perfect, see you ${k.his}!` };
  if (/\b(when|how soon|how fast|what time)\b.{0,30}\b(come|here|send|get to|see|look)|(come|send|be here|somebody).{0,30}\b(today|tomorrow|now|this week)\b.*\?/.test(w) && k.free.length > 1) return { text: `${/not work|isn'?t work|broke|leak|no heat|no hot|stopped|stuck/.test(w) ? 'I\'m sorry to hear that. ' : ''}The first I have is ${either(k.free)}. Which is better?`, offers: true };
  const fit = meant(w, k.products), service = fit[0], price = isPrice(w) || (!!service && /\babout\b/.test(w)), cost = (p: Product) => (p.price ? usd(p.price) : 'free'), offer = k.free.length > 1;
  if (offered && offer && declines(words)) return { text: `No problem. ${k.free[0][0].toUpperCase()}${either(k.free).slice(1)}?`, offers: true };
  if (offered && (/^(the )?(first|earlier|yes|ok|sure|good|perfect|great)|works|\b(first|earlier)\b/i.test(w) || /(second|later|last)/i.test(w) || /\d/.test(w))) { const i = /(second|later|last)/i.test(w) ? 1 : k.free.findIndex((f) => (w.match(/\d+/g) ?? []).some((n) => new RegExp(`\\b${n}(:|\\b)`).test(f))); const own = timesIn(words)[0]; if (i < 0 && own && /\d/.test(own)) return { text: `${own[0].toUpperCase()}${own.slice(1)}, you're in. See you then!`, own: true }; const at = i < 0 ? 0 : i; if (k.free[at]) return { text: `You're in for ${k.free[at]}. You'll get a text in a minute. Anything else?`, takes: at }; }
  // a question about the price isn't answered with how long it takes, and the other way round
  const long = /how long/i.test(w), kind = (q: string) => (isPrice(q) ? 'price' : /how long/i.test(q) ? 'long' : /when|what time/i.test(q) ? 'when' : ''), mine = price ? 'price' : long ? 'long' : '';
  const best = k.knowledge.filter((x) => (mine ? !kind(x.q) || kind(x.q) === mine : kind(x.q) !== 'price' && kind(x.q) !== 'long')).map((x) => ({ x, n: Math.min(like(x.q, w), like(w, x.q)) || Math.max(like(x.q, w), like(w, x.q)) * 0.6 })).sort((a, b) => b.n - a.n)[0];
  if (price && noPrice) return { text: `That's for the office to say, and you'll hear it today. ${offer ? `When can we see you, ${either(k.free)}?` : 'What\'s the best number to reach you?'}`, offers: offer };
  if (best && best.n >= 0.66) return { text: best.x.a };
  if (price && fit.length > 1) return { text: `${fit.slice(0, 3).map((p, i) => `${i ? p.name.toLowerCase() : p.name} is ${cost(p)}`).join(', ')}. Which one do you need?` };
  if (price && service) return { text: `${service.name} is ${cost(service)}. ${offer ? `Should I put you in, ${either(k.free)}?` : 'Should I put you in?'}`, offers: offer };
  if (long && service?.minutes) return { text: `${service.name} takes about ${service.minutes < 60 ? `${service.minutes} minutes` : service.minutes === 60 ? 'an hour' : `${Math.round(service.minutes / 30) / 2} hours`}.` };
  if (best && best.n >= 0.6) return { text: best.x.a };
  if (/open|hours|until when|closed|sunday|friday/i.test(w) && !/come|appoint|book|see (you|me)/i.test(w)) return { text: 'We\'re open Sunday to Thursday from 9 to 6, and Friday until 1.' };
  if (/where|address|located/i.test(w)) return { text: `${k.account.street}, ${k.account.town}.` };
  if (service && /^(do you|is there|are there|have you|you (do|have)|can you do|does)/i.test(w)) return { text: `Yes. ${noPrice ? '' : `${service.name} is ${cost(service)}. `}${offer ? `Should I put you in, ${either(k.free)}?` : 'Should I put you in?'}`, offers: offer };
  if (service || /appoint|\bcome\b|book|time|today|tomorrow|available|opening|visit|see (you|me)|(sun|mon|tues|wednes|thurs|fri)day/i.test(w)) return offer ? { text: `Sure. ${k.free[0][0].toUpperCase()}${either(k.free).slice(1)}, which is better?`, offers: true } : { text: 'Sure. What day is good for you?' };
  if (/^(thanks|thank you|bye|no|nope|that'?s (it|all))/i.test(w)) return { text: 'Have a good day!' };
  if (/^(hi|hello|hey|good (morning|afternoon))\b/i.test(w) && w.length < 25) { const own = k.rules.map((r) => r.match(/\bsays? ["“]?(.+?)["”]?,? (?:not|instead of) (?:hello|hi)\b/i)?.[1]).find(Boolean); return { text: own ? `${own}! What can we do for you?` : 'Hi! What can we do for you?' }; }
  return { text: 'I don\'t know that one. I\'m asking the office, and you\'ll hear back today.', gap: words.trim() };
}

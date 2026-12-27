/**
 * What everybody asks a business, answered by an agent out of what stands in the account: what it does, what it costs, how one pays, who's there, where it comes to, its hours.
 * Only what is really in there; what isn't still goes to the office and onto the list of what it didn't know.
 */
import type { Account, Product, ServiceArea } from '@/types';
import { either } from '@/people/times';
import { openLine } from './hours';
import type { Reply } from './answers';

export interface Ours { account: Account; products: Product[]; free: string[]; noPrice: boolean; /** First names of who works here. */ team?: string[]; areas?: ServiceArea[]; /** Towns where customers of ours live. */ towns?: string[]; /** When this customer is in. */ his?: string; /** What the agent speaks besides English. */ langs?: string[] }
const cap = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w), low = (w: string) => (/^[A-Z][a-z]/.test(w) ? w[0].toLowerCase() + w.slice(1) : w), list = (l: string[], and = 'and') => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ${and} ${l[l.length - 1]}`);
const usd = (n: number) => `$${n.toLocaleString('en-US')}`, two = (l: string[]) => either(l), /** "Closing, buying or selling" in the middle of a list. */ named = (w: string) => (w.includes(',') ? `${w.replace(/, /, ' (')})` : w), boss = (k: Ours) => k.account.owner.split(' ')[0];
/** What he sells, the ones people come for first. */
const sells = (k: Ours) => { const l = k.products.filter((p) => p.price > 0 && !/\bfee\b|^application$|looks?$|^gift wrap/i.test(p.name)), work = l.filter((p) => p.kind !== 'product'), all = work.length > 2 ? work : l, plain = all.filter((p) => !p.name.includes(',')); return (plain.length > 2 ? plain : all).slice(0, 3); };
/** Something off the shelf isn't "put in" for an hour, it's put aside. */
export const shelf = (p?: Product, trade = ''): boolean => !!p && (p.kind === 'product' || p.stock !== undefined || (p.minutes === 0 && /\b(store|shop|clothes|restaurant|bakery)\b/i.test(trade)));
export const aside = (p: Product, cost: string): string => `${p.name} is ${cost}${p.stock === undefined ? '' : p.stock > 0 ? `, and we have ${p.stock > 20 ? 'plenty' : p.stock} here` : ', but none is left right now'}. ${p.stock === 0 ? 'Should I tell you when it\'s back?' : p.stock === undefined && p.kind !== 'product' ? 'Should I write that down for you?' : 'Should I put one aside for you?'}`;

/** `last`: what we said before. */
export function everyday(words: string, k: Ours, last = ''): Reply | undefined {
  const w = words.toLowerCase().trim(), yes = /^(yes|yeah|yep|sure|ok(ay)?|please|yes please|of course|go ahead|perfect|great)\b/.test(w), l = sells(k), offer = k.free.length > 1;
  if (/put one aside for you\?$/.test(last) && yes) return { text: 'Done, one is put aside with your name on it. You can pick it up whenever we\'re open.', hand: true };
  if (/write that down for you\?$/.test(last) && yes) return { text: 'Done, it\'s written down. You hear from us today.', hand: true };
  const told = !/\?/.test(w) && !/^(no|nope|never ?mind|yes|ok)\b/.test(w); if (/name or the number on the order/.test(last) && told) return { text: 'Thank you, I have it. Somebody looks where it is, and you get a text in a few minutes.', hand: true };
  if (/Which name is it under\?/.test(last) && told && !/\d/.test(w)) return { text: 'Thank you. The office takes it off, and you get a text that it\'s done.', hand: true };
  if (/What is it about\?$/.test(last) && told) return { text: 'Thank you, I\'m passing that on too. Anything else?', hand: true };
  if (/Should I pass something on\?$/.test(last)) return yes ? { text: 'Gladly. What should I say?' } : /^no\b/.test(w) ? { text: 'No problem. What can I do for you?' } : told ? { text: 'I wrote it down, and it goes on today. Anything else?', hand: true } : undefined;
  if (/What should I say\?$/.test(last) && told) return { text: 'I wrote it down, and it goes on today. Anything else?', hand: true };
  if (/office call you\?$/.test(last)) return yes ? { text: 'Good. What\'s the best number?' } : /^no\b/.test(w) ? { text: 'No problem. What can I do for you?' } : undefined;
  if (/best number\?$/.test(last) && /\d{3}/.test(w)) return { text: 'Thank you. Somebody calls you today.', hand: true };
  if (/tell you when it's back\?$/.test(last) && yes) return { text: 'Good, you hear from us the day it\'s here.', hand: true };
  if (/which one (is it|do you need)\?$/i.test(last) && /^(not sure|i don'?t know|no idea)/.test(w)) return { text: `No problem. Tell me in your words what's going on${offer ? `, or somebody looks at it: ${two(k.free)}` : ''}.`, offers: offer };
  // who's there
  const name = k.team?.find((n) => n.length > 2 && new RegExp(`\\b${n}\\b`, 'i').test(words)); if (name && /\b(is|speak|talk|there|in|around|get|reach|for|with|call|put|connect|tell|busy)\b/.test(w) && !/\b(come|coming|send|fix|did|was|said|told)\b/.test(w)) return { text: `${cap(name)} isn't at the phone right now. I'm passing it on, and ${cap(name)} calls you back today. What is it about?`, hand: true };
  if (/\bwho('s| is) (the |your )?(owner|boss|manager)|\bwho (owns|runs)\b/.test(w)) return { text: `${k.account.owner}. Should I pass something on?` };
  // his appointment, an order that didn't come
  if (/\bcancel\b/.test(w) && !/\b(order|policy|subscription|fee)\b/.test(w)) return { text: `${k.his ? `Of course. I'm telling the office to take ${k.his} off.` : 'Of course. Which name is it under?'}${offer ? ` Or another day instead, ${two(k.free)}?` : ''}`, ...(k.his ? { hand: true } : {}), offers: offer };
  if (/\b(order|package|delivery|parcel)\b.*\b(didn'?t|did not|not|never|late|where|still|missing|wrong)\b|\bwhere('s| is) my (order|package|delivery)\b/.test(w)) return { text: 'I\'m sorry about that. Give me the name or the number on the order, and somebody looks it up right now.', hand: true };
  if (/\b(discount|cheaper|better price|lower price|coupon|on sale|do better)\b/.test(w)) return { text: `That's for ${boss(k)} to say. I'm asking, and you hear it today.`, hand: true };
  // money: a bill of his is for a person, how one pays isn't
  if (!/\b(my|already|wrong|refund|owe)\b/.test(w) && /\b(take|accept|pay|payment)\b.*\b(cards?|credit|cash|checks?|visa|zelle|amex|by phone|online|bank|transfer)\b|\bhow (can|do|does|should) (i|we|one) pay\b|\b(cards?|cash|checks?) (ok|okay|accepted|good)\b|\bpayment (methods?|options?)\b/.test(w)) return { text: 'Credit card, check, cash or a bank transfer, all fine. With the bill you get a link, and you can pay right from your phone.' };
  if (/^(so |and |ok |hi |hello )?,?(how much|what'?s the price|what do you charge|how much do you charge|what (are|is) your (prices?|rates?|fees?)|(price|prices|rates|price list|pricing))( is (it|this|that)| does (it|this|that) cost| do(es)? (it|you) cost| for (it|this|that))?[\s?.!]*$/.test(w)) return k.noPrice ? { text: `That's for the office to say, and you'll hear it today. What do you need?`, hand: true } : l.length ? { text: `${list(l.map((p, i) => `${i ? low(named(p.name)) : named(p.name)} is ${usd(p.price)}`))}. Which one is it?` } : undefined;
  if (/\bwhat (do|can|does) (you|you guys|your (company|business|office))( all| guys)? (do|offer|sell|have|make|carry)\b|\b(what|which) (services?|products?|things?|kind of (work|things|services))\b.*\b(do|offer|have|sell|provide)\b|\bwhat kind of (business|company|store|place)\b|\btell me (more )?about (you|your (business|company|services?))\b/.test(w)) return { text: `${k.account.trade.replace(/[.\s]+$/, '')}. What do you need?` };
  if (/\bmenu\b/.test(w) && l.length) return { text: `${list(l.map((p, i) => `${i ? low(named(p.name)) : named(p.name)} is ${usd(p.price)}`))}. The whole menu is on ${k.account.website}. For how many people is it?` };
  if (/\b(pictures?|photos?|examples?|portfolio|gallery|references?)\b.*\b(work|jobs?|you did|you made)\b|\bsee (some of )?your work\b/.test(w)) return { text: `Yes, on our website: ${k.account.website}. Tell me what you have in mind, and we send you pictures that fit.` };
  const look = k.products.filter((p) => /\b(looks?|talk|consult\w*|estimate|visit|see us|meet)\b/i.test(p.name)).sort((a, b) => a.price - b.price)[0]; if (look && /\b(free|charge|cost|pay)\b.*\b(look|estimate|consult\w*|quote|come|visit|see it|measure)\b|\b(look|estimate|consultation|quote|visit)\b.*\b(free|cost|charge)\b/.test(w)) return { text: `${look.price ? `${named(look.name)} is ${usd(look.price)}.` : `Yes, that costs nothing: ${low(look.name)}.`}${offer ? ` Should I put you in, ${two(k.free)}?` : ''}`, offers: offer };
  // how to reach us, when, where to
  if (/\b(what'?s|what is|give me|have|send me)\b.*\b(phone|number|e-?mail|website|web ?site)\b|\b(do you have|is there) (a|an) (website|e-?mail)\b/.test(w) && !/\b(my|order|invoice|account|tracking)\b/.test(w)) return { text: /mail/.test(w) ? `Write to ${k.account.email}.` : /web/.test(w) ? `Yes, ${k.account.website}.` : `${k.account.phone}, and you can text it too.` };
  if (/\b(work|open|come|deliver)\b.*\b(sundays?|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|evenings?|nights?|weekends?|late)\b/.test(w)) return { text: `We're open ${openLine(k.account.hours)}.` };
  if (/\b(what|which) (areas?|towns?|cities|places|neighborhoods?)\b|\bhow far do you (go|come|travel|deliver)\b|\bwhere do you (work|deliver|serve|go)\b/.test(w) && (k.areas?.length || k.towns?.length)) { const t = k.areas?.length ? k.areas.flatMap((a) => a.towns) : k.towns!; if (t.length) return { text: `${list([...new Set(t)].slice(0, 6))}${t.length > 6 ? ' and around' : ''}. Where are you?` }; }
  const to = words.match(/\b(?:come|work|go|deliver|serve|service|out|cover|ship|customers?)\b.*?\b(?:to|in|at)? ?([A-Z][a-z]+(?: [A-Z][a-z]+)?)\??\s*$/)?.[1]; if (to && /^(do|does|can|could|will|would|are) /.test(w) && !/^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Shabbos|Yiddish|English|Spanish|Hebrew)/.test(to)) { const all = [...(k.areas ?? []).flatMap((a) => a.towns), ...(k.towns ?? []), k.account.town].map((x) => x.toLowerCase()); if (all.includes(to.toLowerCase())) return { text: `Yes, we have customers in ${to}.${offer ? ` When is it good for you, ${two(k.free)}?` : ''}`, offers: offer }; return { text: `I'm not sure about ${to}. I'm asking the office, and you hear it from us today.`, gap: words.trim() }; }
  const speak = words.match(/\b(?:speak|talk|understand)\b.{0,12}\b(Yiddish|Hebrew|Spanish|Russian|French|Polish|Hungarian|German|Chinese|Creole|Arabic)\b/i)?.[1]; if (speak) { const x = cap(speak.toLowerCase()); return k.langs?.includes(x) ? { text: `Yes. Just go on in ${x}, and I do too.` } : { text: `I answer in ${list(['English', ...(k.langs ?? [])])}. Should somebody from the office call you?` }; }
  if (/\bwhen (will|do|can|would) (i|you|somebody|someone|they) (hear|call|get (an answer|back|the answer)|answer|know)\b/.test(w)) return { text: 'Today, before we close.' };
  // small talk with the one who answers
  if (/\b(are you|you|anybody|anyone|somebody) (still )?there\b|^hello\?+$/.test(w)) return { text: 'Yes, I\'m here. What can I do for you?' };
  if (/\bwhat('s| is) your name\b|\bwho (is this|are you|am i (talking|speaking) (to|with))\b/.test(w)) return { text: `This is the office of ${k.account.name}. I'm its AI, and I can put you on the calendar. What do you need?` };
  if (/\bwhat can you do\b|\bhow does (it|this) work\b|\bcan you help( me)?\??$/.test(w)) return { text: 'Of course. I answer questions, tell you what it costs and put you on the calendar. What do you need?' };
  if (/\bhow (are you|is it going)\b|\bhow'?s (it going|your day)\b/.test(w)) return { text: 'All good, thank you! What can I do for you?' };
  return undefined;
}

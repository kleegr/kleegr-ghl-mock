/**
 * The demo's own small answering machine, for when no real AI is connected: it knows only what
 * stands in the account (questions and answers, services, hours, free times) and says so when it doesn't.
 */
import type { Account, Knowledge, Product } from '@/types';
import { either, timesIn } from '@/people/times';

export interface Known { account: Account; knowledge: Knowledge[]; products: Product[]; /** The next free times, spoken. */ free: string[]; rules: string[]; /** When this customer is already in. */ his?: string }
export interface Reply { text: string; /** It offers a time. */ offers?: boolean; /** The customer took one: which. */ takes?: number; /** It didn't know. */ gap?: string; /** A person has to take over. */ hand?: boolean }

const STOP = new Set('a an the is are do does you your i my we our it to for of on in at and or how much can could what when where with be have has there me please hi hello thanks thank that this want need would like get'.split(' '));
const bits = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/(ing|ed|es|s)$/, ''));
const like = (a: string, b: string) => { const x = bits(a), y = new Set(bits(b)); return x.length ? x.filter((w) => y.has(w)).length / Math.min(x.length, Math.max(1, y.size)) : 0; };
const usd = (n: number) => '$' + n.toLocaleString('en-US');

export function reply(words: string, k: Known, before: string[] = []): Reply {
  const w = words.toLowerCase().trim(), noPrice = k.rules.some((r) => /never|don'?t|not?\b/i.test(r) && /pric|cost|how much/i.test(r) && !/isn'?t on the list/i.test(r)), offered = /\bor\b.*\?/.test(before[before.length - 1] ?? '');
  if (/(speak|talk|real|human).*(person|someone|somebody|human|owner)|angry|terrible|lawyer|complain|refund|not happy/i.test(w)) return { text: 'I\'m giving this to a person right now. You\'ll hear from them today.', hand: true };
  const lands = timesIn(words)[0]?.toLowerCase(); if (k.his && !/\?|change|move|instead|another|different|can'?t/.test(w) && ((lands && k.his.toLowerCase().includes(lands.replace(/:00.*/, ''))) || /^(ok|great|perfect|thank|good|got it|see you)/i.test(w))) return { text: `Perfect, see you ${k.his}!` };
  if (/\b(when|how soon|how fast|what time)\b.{0,30}\b(come|here|send|get to|see|look)|(come|send|be here|somebody).{0,30}\b(today|tomorrow|now|this week)\b.*\?/.test(w) && k.free.length > 1) return { text: `${/not work|isn'?t work|broke|leak|no heat|no hot|flood|emergency|stopped|stuck/.test(w) ? 'I\'m sorry to hear that. ' : ''}The first I have is ${either(k.free)}. Which is better?`, offers: true };
  const service = [...k.products].sort((a, b) => b.name.length - a.name.length).find((p) => like(p.name, w) >= 0.5), price = /how much|price|cost|charge|\$|expensive|about/i.test(w);
  if (offered && (/^(the )?(first|earlier|yes|ok|sure|good|perfect|great)|works|\b(first|earlier)\b/i.test(w) || /(second|later|last)/i.test(w) || /\d/.test(w))) { const i = /(second|later|last)/i.test(w) ? 1 : k.free.findIndex((f) => (w.match(/\d+/g) ?? []).some((n) => new RegExp(`\\b${n}(:|\\b)`).test(f))); const his = timesIn(words)[0]; if (i < 0 && his) return { text: `${his[0].toUpperCase()}${his.slice(1)}, you're in. See you then!` }; const at = i < 0 ? 0 : i; if (k.free[at]) return { text: `You're in for ${k.free[at]}. You'll get a text in a minute. Anything else?`, takes: at }; }
  const best = k.knowledge.map((x) => ({ x, n: Math.min(like(x.q, w), like(w, x.q)) || Math.max(like(x.q, w), like(w, x.q)) * 0.6 })).sort((a, b) => b.n - a.n)[0];
  if (price && noPrice) return { text: `That's for the office to say, and you'll hear it today. ${k.free.length > 1 ? `When can we see you, ${either(k.free)}?` : 'What\'s the best number to reach you?'}`, offers: k.free.length > 1 };
  if (best && best.n >= 0.66) return { text: best.x.a };
  if (price && service) return { text: `${service.name} is ${service.price ? usd(service.price) : 'free'}. ${k.free.length > 1 ? `Should I put you in, ${either(k.free)}?` : 'Should I put you in?'}`, offers: k.free.length > 1 };
  if (best && best.n >= 0.5) return { text: best.x.a };
  if (/open|hours|until when|closed|sunday|friday/i.test(w)) return { text: 'We\'re open Sunday to Thursday from 9 to 6, and Friday until 1.' };
  if (/where|address|located/i.test(w)) return { text: `${k.account.street}, ${k.account.town}.` };
  if (service || /appoint|come|book|time|today|tomorrow|available|opening|visit|see you/i.test(w)) return k.free.length > 1 ? { text: `Sure. ${k.free[0][0].toUpperCase()}${either(k.free).slice(1)}, which is better?`, offers: true } : { text: 'Sure. What day is good for you?' };
  if (/^(thanks|thank you|bye|no|nope|that'?s (it|all))/i.test(w)) return { text: 'Have a good day!' };
  if (/^(hi|hello|hey|good (morning|afternoon))\b/i.test(w) && w.length < 25) return { text: 'Hi! What can we do for you?' };
  return { text: 'I don\'t know that one. I\'m asking the office, and you\'ll hear back today.', gap: words.trim() };
}

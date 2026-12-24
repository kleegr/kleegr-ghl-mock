/**
 * The demo's own small answering machine, for when no real AI is connected: it knows only what
 * stands in the account (questions and answers, services, hours, free times) and says so when it doesn't.
 */
import type { Account, Knowledge, Product } from '@/types';

export interface Known { account: Account; knowledge: Knowledge[]; products: Product[]; /** The next free times, spoken. */ free: string[]; rules: string[]; /** Only the answer, nothing around it. */ short?: boolean }
export interface Reply { text: string; /** It offers a time. */ offers?: boolean; /** The customer took one: which. */ takes?: number; /** It didn't know. */ gap?: string; /** A person has to take over. */ hand?: boolean }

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
    if (me ? new RegExp(`\\b(owner|boss|${owner.split(' ')[0]}|${owner.split(' ').slice(-1)[0]})\\b`, 'i').test(w) : /pric|cost/.test(about) ? /how much|price|cost|charge/i.test(w) : like(about, w) >= 0.5) return `${out[0].toUpperCase()}${out.slice(1)}${/[.?!]$/.test(out) ? '' : '.'}`;
  }
  return undefined;
}

export function reply(words: string, k: Known, before: string[] = []): Reply {
  const first = asks(k.rules), said = before[before.length - 1] ?? '', question = first ? `What's the ${first}?` : '';
  if (first && !/^(hi|hello|hey|thanks|thank you|bye|good (morning|afternoon))\b[^?]*$/i.test(words.trim()) && !/(speak|talk).*(person|human|somebody)|angry|lawyer/i.test(words)) {
    if (said.endsWith(question)) { const r = answer(before[before.length - 2] ?? words, k, before.slice(0, -2)); return { ...r, text: `Thank you. ${r.text}` }; }
    if (!before.some((b) => b.endsWith(question))) return { text: `Sure. ${question}` };
  }
  return answer(words, k, before);
}
function answer(words: string, k: Known, before: string[]): Reply {
  const x = told(k.rules, words, k.account.owner), r: Reply = x ? { text: x } : plainly(words, k, before);
  return k.short ? { ...r, text: r.offers ? r.text : r.text.split(/(?<=[.!?]) /)[0] } : r;
}
function plainly(words: string, k: Known, before: string[] = []): Reply {
  const w = words.toLowerCase().trim(), noPrice = k.rules.some((r) => /never|don'?t|not?\b/i.test(r) && /pric|cost|how much/i.test(r) && !/isn'?t on the list/i.test(r)), offered = /\bor\b.*\?/.test(before[before.length - 1] ?? '');
  if (/(speak|talk|real|human).*(person|someone|somebody|human|owner)|angry|terrible|lawyer|complain|refund|not happy/i.test(w)) return { text: 'I\'m giving this to a person right now. You\'ll hear from them today.', hand: true };
  const service = [...k.products].sort((a, b) => b.name.length - a.name.length).find((p) => like(p.name, w) >= 0.5), price = /how much|price|cost|charge|\$|expensive|about/i.test(w);
  if (offered && (/^(the )?(first|earlier|yes|ok|sure|good|perfect|great)|works|\b(first|earlier)\b/i.test(w) || /(second|later|last)/i.test(w) || /\d/.test(w))) { const i = /(second|later|last)/i.test(w) ? 1 : k.free.findIndex((f) => (w.match(/\d+/g) ?? []).some((n) => new RegExp(`\\b${n}(:|\\b)`).test(f))); const at = i < 0 ? 0 : i; if (k.free[at]) return { text: `You're in for ${k.free[at]}. You'll get a text in a minute. Anything else?`, takes: at }; }
  const best = k.knowledge.map((x) => ({ x, n: Math.min(like(x.q, w), like(w, x.q)) || Math.max(like(x.q, w), like(w, x.q)) * 0.6 })).sort((a, b) => b.n - a.n)[0];
  if (price && noPrice) return { text: `That's for the office to say, and you'll hear it today. ${k.free.length > 1 ? `When can we see you, ${k.free[0]} or ${k.free[1]}?` : 'What\'s the best number to reach you?'}`, offers: k.free.length > 1 };
  if (best && best.n >= 0.66) return { text: best.x.a };
  if (price && service) return { text: `${service.name} is ${service.price ? usd(service.price) : 'free'}. ${k.free.length > 1 ? `Should I put you in, ${k.free[0]} or ${k.free[1]}?` : 'Should I put you in?'}`, offers: k.free.length > 1 };
  if (best && best.n >= 0.5) return { text: best.x.a };
  if (/open|hours|until when|closed|sunday|friday/i.test(w)) return { text: 'We\'re open Sunday to Thursday from 9 to 6, and Friday until 1.' };
  if (/where|address|located/i.test(w)) return { text: `${k.account.street}, ${k.account.town}.` };
  if (service || /appoint|come|book|time|today|tomorrow|available|opening|visit|see you/i.test(w)) return k.free.length > 1 ? { text: `Sure. ${k.free[0][0].toUpperCase() + k.free[0].slice(1)} or ${k.free[1]}, which is better?`, offers: true } : { text: 'Sure. What day is good for you?' };
  if (/^(thanks|thank you|bye|no|nope|that'?s (it|all))/i.test(w)) return { text: 'Have a good day!' };
  if (/^(hi|hello|hey|good (morning|afternoon))\b/i.test(w) && w.length < 25) { const own = k.rules.map((r) => r.match(/\bsays? ["“]?(.+?)["”]?,? (?:not|instead of) (?:hello|hi)\b/i)?.[1]).find(Boolean); return { text: own ? `${own}! What can we do for you?` : 'Hi! What can we do for you?' }; }
  return { text: 'I don\'t know that one. I\'m asking the office, and you\'ll hear back today.', gap: words.trim() };
}

/**
 * THE ONE GATE (Chaim's word: "how it should be able to read other people's minds"; CHECK MIND, Dec 25, 11:20 PM: "Am I free next week?" got "the whole day", "two guys called in sick" made his team two people).
 * Whatever does or answers something in the same second says here what it understood, and this counts what's left of his sentence. One word left, a name, a day, a number, a "him" or an "instead" that
 * nobody took: it isn't sure, and the thinking part has it, half a second later. A wrong thing is worse than a late one, so a word that isn't in anybody's hands is never "small". It knows nothing
 * about single sentences, and nobody goes around it: a new question or order hands in its own Claim. `node scripts/check-gate.mjs`.
 */
import { num } from '@/assistant/num';
import { useStore } from '@/store/useStore';

export interface Claim {
  /** The patterns that found it: what they matched is what it understood, but for the places where they take any word at all. */ knows?: (RegExp | undefined)[];
  /** What it will say or do, as text: whoever and whatever stands in there was understood. */ says?: string;
  /** Whom it's about, by name. */ who?: (string | undefined)[];
  /** "Him", "her", "it", "that one" is somebody it knows. */ him?: boolean;
  /** Which days it really looks at: one day, from one day to another, or only the week and the month that's on now. Nothing: it has no idea of days. */ when?: 'day' | 'span' | 'this';
  /** It's about how things go by him, always ("every night", "they", "three phones"): days, people and numbers in it are no certain ones. */ always?: boolean;
  /** How many people there are is what it understood: "two secretaries and a driver". */ many?: boolean;
  /** Words that go along with it and change nothing. */ also?: RegExp;
}
/** What no one has to understand: it has no meaning of its own. Everything that does something, turns something around or says how many is not in here, and it never comes in. */
const EMPTY = new Set(('a an the my our your i we you me us am is are was were be been being i\'m we\'re i\'ve we\'ve i\'ll we\'ll i\'d we\'d you\'re do does did have has had having got to of for in on at by with from and so ok okay yeah yes oh oy nu well hey hi listen look please '
  + 'just really very actually basically here there there\'s it\'s that\'s like um uh s').split(' '));
/** So he begins or ends a sentence, and it's no part of it. */
const ROUND = [/^(?:(?:ok(?:ay)?|so|and|but|now|nu|hey|hi|hello|well|listen|look|wait|please|yeah|yes|oh|oy|then|also|actually|tell me|you know|i mean|basically|honestly|let me ask you something|can you tell me|do you know|i want to know|i need to know|let me know)[, ]+)+/, /(?:[, ]+(?:please|you know|right|okay|ok|you see|you understand|already|for me|right now|now|if you(?:'re| are) (?:so |that )?(?:smart|good|clever)|if you (?:can|know)))+$/];
/** Said about every day, and no certain one. */
const ALWAYS = /\b(?:(?:all|every|each|half the|half my|the whole|my whole|a whole|the entire|whole) (?:single )?(?:day|night|week|month|year|time|morning|evening|sunday|friday|monday|afternoon)|all the time|at night|by night|nights?|in the (?:morning|evening|middle(?: of (?:the (?:night|day)|a job))?)|weekends?|after (?:hours|work|five|six|seven|eight|\d)|on (?:sundays?|fridays?)|again and again|on time|in time|twice|three times|ten times|a day|a week|a month|a year|always|usually|sometimes|still|again|already|never|most of the time)\b/g;
const DAYS = '(?:sun|mon|tues|wednes|thurs|fri|satur)days?', MONTHS = '(?:january|february|march|april|may(?! (?:i|we|he|she|they|be)\\b)|june|july|august|september|october|november|december)';
/** Who it always is, and that he needs it: "people", "everybody", "I need". Only in front, where they do it: "I GET PEOPLE the money for a house" is his trade. */
const FRONT = /^(?:(?:and|so|but|because|when|if|now) )*(?:(?:i|we) (?:really |just |only )?(?:need|want)(?: to)?|(?:i|we) (?:don't|do not|didn't|never) (?:even |really )?know|(?:(?:all |half |most )(?:of )?)?(?:my |the |our )?(?:people|everybody|everyone|somebody|someone|customers?|clients?|tenants?|patients?|parents?|students?|borrowers?|donors?|families|members?|guests?|buyers?)(?: (?:always|still|all|just|keep))?)\b|\bin (?:the|my|our) office\b|\bby (?:me|us)\b|\blunch ?time\b/g;
/** One day, and from one day to another. */
const DAY = new RegExp(`\\b(?:(?:on |for |until |by |since |from )?(?:(?:this|next|last) )?${DAYS}|today|tomorrow|yesterday|tonight|(?:on |the )?(?:${MONTHS} )?\\d{1,2}(?:st|nd|rd|th))\\b`, 'g'), SPAN = new RegExp(`\\b(?:(?:in |for |on |over )?(?:the )?(?:this|next|last|past|coming) (?:week|month|year)|(?:in |since |for )?(?:(?:this|next|last) )?${MONTHS})\\b`, 'g');
const plain = (t: string) => t.toLowerCase().replace(/[’`]/g, '\'').replace(/\$ ?(?=\d)/g, '$').replace(/[^a-z0-9'$%.: ]+/g, ' ').replace(/[.:](?!\d)/g, ' ').replace(/\s+/g, ' ').trim();
/** The pattern, with a name on every place in it that takes any word at all: what stands there was let through, and not understood. */
const OPEN = new Map<string, RegExp | undefined>();
const END = '(?=(?: (?:please|already|yet|now|right|again|at|all|anyway|for|me|exactly|guys|today))*$)';
const opened = (x: RegExp): RegExp | undefined => { const k = `${x.flags}/${x.source}`; if (!OPEN.has(k)) { let n = 0, r: RegExp | undefined; try { r = new RegExp(x.source.replace(/(?<!\\)(?:\[\\?w'?\\?w?[^\]]{0,4}\]|\\[wS]|(?<!\\)\.|\[\^[^\]]*\]|\[a-z\]|\[A-Za-z\])(?:[*+]|\{\d*,\d*\})\??/g, (m, at: number, s: string) => (/[a-z)]$/i.test(s.slice(0, at)) && !/\\[bsB]$/.test(s.slice(0, at)) ? m /* "cancel\w*" is one word of its own */ : `(?<any${n++}>${m})`)).replace(/(?<![\\[])\^/g, '(?<![a-z0-9])').replace(/(?<!\\)\$/g, END), [...new Set([...x.flags.replace(/[yu]/g, ''), 'g', 'i', 'd'])].join('')); } catch { r = undefined; } OPEN.set(k, r); } return OPEN.get(k); };
export const names = () => { const s = useStore.getState(), n = new Set<string>(); for (const c of s.contacts) for (const x of [c.firstName, c.lastName]) for (const y of (x ?? '').split(/\s+/)) if (y.length > 2 && /^\p{Lu}/u.test(y)) n.add(y); for (const u of s.users) for (const y of u.name.split(/\s+/).slice(0, 2)) if (y.length > 2 && !/\.$/.test(y)) n.add(y); return n; };
const NONAME = /^(?:I|Kleegr|WhatsApp|Google|Facebook|Instagram|Yelp|QuickBooks|Zelle|Excel|AI|CRM|OK|TV|PDF|IRS|(?:Sun|Mon|Tues|Wednes|Thurs|Fri|Satur)days?|January|February|March|April|May|June|July|August|September|October|November|December)$/;
const HIM = /^(?:him|her|he|she|his|hers|it|its|this|that|these|those|them|they|their|theirs|one|ones|he's|she's|they're|they've|they'll|he'll|she'll)$/, MANY = /^(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|hundred|hundreds|thousand|few|many|lot|lots|couple)$/;

const ASKS = /^(?:who|what|when|where|why|how|which|whose|not|no|too|also|then|now|since|till|until|before|after|without|than|same|only|more|because|or|else|again|already|still|yet|enough|okay)(?:'s)?$/;
/** It begins in the middle: "with delivery", "for two hours", "not the lawyer", "till when". It goes on with what was said before, so nobody can take it by itself. */
export const goesOn = (words: string): boolean => { const w = plain(words).replace(/^(?:(?:and|so|but|ok|okay) )+/, ''), n = w.split(' ').length; return n < 6 && /^(?:with|without|for|from|after|before|by|until|till|since|because|or|than|only|same|plus|except|not|instead)\b/.test(w) && !/^(?:after hours|by night|for free)\b/.test(w); };
const core = (t: string) => t.replace(/^(?:in|for|on|over|since|until|by|from) /, '').replace(/^the /, '').replace(/^this (?=\w+day)/, '');
const NUMBER = /\b(?:(?:an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|half)\b ?(?:and (?=(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\b))?)+(?:dollars|bucks|percent)?/g;
/** The day he named stands in that sentence too: so it was looked at. */
export const names_ = (words: string, line: string): Claim['when'] => { const p = plain(words), l = plain(line), m = [...p.matchAll(SPAN), ...p.replace(SPAN, ' ').matchAll(DAY)].map((x) => core(x[0])); return m.length && m.every((x) => l.includes(x)) ? 'span' : undefined; };
/** What of his sentence nobody understood. Nothing: it may happen now. */
export function left(words: string, c: Claim): string[] {
  const out: string[] = [], said = plain(c.says ?? ''), has = new Set(said.split(' ')), w = words.replace(/[’`]/g, '\''), p = plain(w), done = new Uint8Array(p.length), mark = (a: number, b: number) => done.fill(1, a, b), who = new Set(plain((c.who ?? []).filter(Boolean).join(' ')).split(' '));
  // what its own patterns took, but for the places that take anything
  for (const x of c.knows ?? []) { const r = x && opened(x); if (!r) continue; r.lastIndex = 0; for (const m of p.matchAll(r)) { if (!m[0]) continue; const was = done.slice(m.index, m.index + m[0].length); mark(m.index, m.index + m[0].length); for (const [k, at] of Object.entries((m as unknown as { indices: { groups?: Record<string, [number, number] | undefined> } }).indices.groups ?? {})) if (at && k.startsWith('any')) for (let i = at[0]; i < at[1]; i++) done[i] = was[i - m.index]; } }
  for (const r of ROUND) { const m = p.match(r); if (m) mark(m.index!, m.index! + m[0].length); } if (c.always) for (const m of [...p.matchAll(ALWAYS), ...p.matchAll(FRONT)]) mark(m.index, m.index + m[0].length);
  // the days: one of them, and one that is really looked at
  const at = (m: RegExpMatchArray) => { const y = said.includes(core(m[0])) && !!c.when; if (y) mark(m.index!, m.index! + m[0].length); return !y; }; /* it stands in what it does, word for word */
  const spans = [...p.matchAll(SPAN)].filter(at), days = [...p.replace(SPAN, (x) => ' '.repeat(x.length)).matchAll(DAY)].filter(at), n = spans.length + days.length; if (n === 1 && (c.when === 'span' || (c.when === 'day' && !spans.length) || (c.when === 'this' && /^(?:in |for )?(?:the )?(?:this (?:week|month|year)|today)$/.test([...spans, ...days][0][0])))) for (const m of [...spans, ...days]) mark(m.index, m.index + m[0].length); else if (n) { for (const m of [...spans, ...days]) { if (done.subarray(m.index, m.index + m[0].length).every(Boolean) && !c.when) continue; /* its own pattern has that very day */ out.push(m[0]); } for (const m of [...spans, ...days]) mark(m.index, m.index + m[0].length); }
  if (c.always && !c.many) { const m = p.replace(ROUND[0], '').match(/^(?:only |just |about )?(?:\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|a hundred|hundred)\b(?= \w)/); if (m) out.push(m[0]); } /* "Two guys called in sick" is today, and not how it always is */
  // how many and how much: "four hundred" is 400 in what it does
  if (said) for (const m of p.matchAll(NUMBER)) { const x = num(m[0].trim()); if (x !== undefined && [...has].some((y) => Number(y.replace(/[$,%]/g, '')) === x)) mark(m.index, m.index + m[0].length); }
  // somebody by name: he's the one it's about, or he stands in what comes of it
  const all = names(), big = new Map<string, boolean>(); for (const m of w.matchAll(/\p{Lu}[\p{L}'-]*/gu)) { const x = m[0].replace(/'s?$/, ''), first = m.index === 0 || /[.!?]\s*$/.test(w.slice(0, m.index)); if (NONAME.test(x) || /^I'/.test(x) || (first && !all.has(x))) continue; for (const y of plain(x).split(' ')) big.set(y, all.has(x)); }
  const l = [...p.matchAll(/\S+/g)]; for (const [i, m] of l.entries()) {
    const x = m[0], bare = x.replace(/'s?$/, ''), name = big.get(bare); if (name !== undefined) { if (who.has(bare) || has.has(bare) || has.has(x) || (!name && done[m.index])) continue; out.push(bare); continue; }
    if (/^(?:him|her)$/.test(x)) { if (!c.him) out.push(x); continue; } if (done[m.index] && done[m.index + x.length - 1]) continue; if (EMPTY.has(x)) continue;
    if (HIM.test(x)) { if (c.him || (has.has(x) && !/^(?:he|she|his|hers|he's|she's|he'll|she'll)$/.test(x)) || (c.always && !/^(?:one|ones|this|these|those)$/.test(x) && (/^they|^theirs?$/.test(x) || l.slice(0, i).some((y) => { const z = y[0].replace(/'s?$/, ''); return z.length > 2 && !EMPTY.has(y[0]) && !HIM.test(y[0]) && !ASKS.test(y[0]) && !MANY.test(y[0]); })))) continue; out.push(x); continue; }
    const of = l[i + 1]?.[0]; if (c.always && /^(?:every|each|all)$/.test(x)) continue; if (/^\$?\d/.test(x)) { if ((c.always && of && !EMPTY.has(of) && !HIM.test(of)) || [...has].some((y) => y.replace(/[$,]/g, '') === x.replace(/[$,]/g, ''))) continue; out.push(x); continue; }
    if ((c.always && MANY.test(x) && of && (!EMPTY.has(of) || of === 'of')) || c.also?.test(x) || has.has(x) || (x.length > 4 && (has.has(x.replace(/s$/, '')) || has.has(`${x}s`)))) continue; out.push(x);
  }
  if (!l.some((m) => !EMPTY.has(m[0]) && !HIM.test(m[0]) && !ASKS.test(m[0]))) out.push('nothing by itself'); /* "Why?", "and he?": it's about what was said before */
  return out;
}

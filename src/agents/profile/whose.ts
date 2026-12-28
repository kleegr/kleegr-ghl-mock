/**
 * HIS BUSINESS, AND NOT WHAT HE HAS IN IT. The coordinator's try of Dec 27, 7:35 PM, as a man with 200 apartments: "I have a full CRM already" became his business, and all of Kleegr turned into another company. What stands there changes only when he plainly names another
 * business: he takes the old one back ("I'm not an electrician"), begins anew ("from scratch", "let's say I'm a dentist"), or puts it right. A secretary, a program, his brother, a store on the side, somebody who comes on Friday: all that is about THIS business.
 * "I have a pizza store" with nothing before it may be the next man in line or his second business: then the one who talks decides, and only with both, his words and the mind's `learned`, it turns (mayTurn).
 */
import { isOnly, saysBusiness, sellsIt, tradeFrom, tradeOf } from '@/assistant/ready';
import type { Notes } from '../index';
import { plain } from './read';
import { putRight } from './right';
import { aboutTalk, isAsking } from './talk';
import { friends } from './two';

/** A business by its own word, also one nobody has made here. */
const A_BIZ = /\b(?:compan(?:y|ies)|business(?:es)?|stores?|shops?|agenc(?:y|ies)|salons?|offices?|(?:car|parking|used car) lots?|schools?|factor(?:y|ies)|restaurants?|warehouses?|clinics?|practice|firm|studio|gemach|organization|yeshiva|shul|camp|gym|bakery|deli|garage|dealership|farm|hotel|hall|center|service|brand)\b/i, A_MAN = /^\W*(?:\w+[\s,]+){0,3}(?:i'?m|i am) an? ((?:[a-z]+ ){0,2}[a-z]*(?:er|or|ist|ian|man|smith|mohel|sofer|chazan|agent|broker|nurse|dentist|lawyer|plumber|chef|coach|architect))\b/i, NO_MAN = /\b(?:customer|brother|sister|father|mother|partner|owner|visitor|member|user|worker|helper|believer|number|bother|computer|newcomer|stranger|beginner|winner|loser|driver here|friend|person|man|manager|boss)$/i;
const FROM = /\b(?:i'?m|i am|we'?re|we are|i have|we have|i own|we own|i run|we run|i got|we got|i do|we do|i sell|we sell|i make|we make|he has|he owns|he runs|he'?s an?|she has|she owns|she runs)\b/i;
const HAVE = "\\b(?:have|has|got|need|pay|use|hired?|own)\\b (?:an? |my |our |the |one |two |three |some |somebody,? |also )*", BIZ = '(?:compan|business|stores?\\b|shops?\\b|agenc|salon|school|factor|restaurant|clinic|lots?\\b|dealer|firm\\b|studio|center|service|practice|deli\\b|baker)';
/** Somebody or something he has: his people, whoever works for him, his programs, his car. */
const HAS = new RegExp(`${HAVE}(?:(?!${BIZ})[a-z'-]+ ){0,3}?(?:secretar(?:y|ies)|accountants?|assistants?|attorneys?|supers?|partners?|guys?|crews?|teams?|staff|brothers?|sons?|wife|kids|nurses?|people|help|[a-z]{2,}(?:er|or|ist|man|men|ers|ors|ists|ian|ians)|crm|systems?|software|programs?|websites?|apps?|computers?|phones?|iphone|ipad|tablets?|excel|spread ?sheets?|quick ?books|cars?|numbers?|e-?mails?|problems?|questions?|calendars?|lists?)\\b(?! (?:\\w+ )?${BIZ})`, 'i');
/** "I have a big office", "we have a company": that says nothing yet. */
const EMPTY = /\b(?:have|own|run|got|'m|am|'re|are)(?: in)? (?:an? |my |our |the |one |two |three |four |a few )?(?:(?:very|really|big|small|little|nice|large|busy|old|new|good|main|own|whole|real|regular|family) )*(?:compan(?:y|ies)|business(?:es)?|offices?|warehouses?|places?|firm|brand|service|center|lot|hall|practice)\b(?=\W*$|\s*[,.]| (?:in|and|with|on|phone|car|here|there)\b)/i;
/** Somebody who works for him, or something that isn't his. */
const THEIRS = /\b(?:that|which|who|she|he|they) (?:comes?|never|always|pays?|helps?|handles?|takes?|works? (?:for|with)|did|do(?:es)? (?:my|the|our|it|that|this|all|every\w*))\b|\b(?:doing|does|did) (?:my|the|our|it|all)\b|\b(?:in the philippines|in india|overseas|downstairs|upstairs|next door|in (?:the|my|our|one of (?:the|my|our)) (?:buildings?|basement|same building))\b|^\W*(?:(?:i|we) (?:pay|need|use|want|hire|know|like|hate|call|work with|used to)\b|(?:my|his|her|our|one of|there(?:'s| is| are)|somebody|the)\b(?! (?:own )?(?:business|company|store|shop|job|work)(?:'s| is| does| sells| makes)\b))/i;
/** It stands beside his own. */
const SIDE = /\b(?:also|too|as well|sometimes|ourselves|myself|on the side|besides|used to|years ago|for (?:that|it|this|them|him|us|me)|already|in it|every (?:building|store|house|day|week)|another|second)\b/i;
const clean = (t: string): string => t.replace(/\b(?:actually|really|basically|just|now|like|you know|right now)\b,?\s*/gi, '').replace(/\s+/g, ' ').trim();

/** He begins anew, or takes the old one back. */
const AGAIN = /\b(?:from scratch|start (?:again|over|new)|begin again|new business|another business|forget (?:about )?(?:the|my|that|this|it)|instead)\b/i; export const SAY = /\b(?:let'?s say|what if|imagine|pretend|suppose|say)(?: that)?(?: if)? (?:i'?m|i am|i have|i run|i own|we'?re|we are|we have|i sell|i do)\b/i;
const NOT_A = /\b(?:i|we)(?:'m|'re| am| are) not (?:in |doing )?(?:an? |the )?([a-z][a-z -]{2,28}?)(?=\s*(?:[.,;!]|\bbut\b|\b(?:i|we)\b|$))/i, ACTUALLY = /\b(?:i'?m|we'?re|i|we|no,?|well,?) actually\b|^\W*(?:no,? |well,? |but )*actually\b/i;

/** Where in what he says his business stands, and which one it is. `does`: from there on, all he said about it. "I have a secretary" is none, and "my wife has a salon" isn't his. */
export function bizIn(text: string): { does: string; trade: string } | undefined {
  const l = plain(text).split(/(?<=[.!?])\s+/).filter((s) => !aboutTalk(s) && (!isAsking(s) || SAY.test(s))), knows = (t: string) => tradeOf(t)?.key, first = (t: string) => t.split(/,\s|\s(?:called|named)\s/)[0];
  for (const sure of [true, false]) for (const [at, s] of l.entries()) { const from = [...s.matchAll(new RegExp(FROM.source, 'gi'))].map((m) => m.index), cuts = from.length ? from : [0];
    for (const [i, c] of cuts.entries()) { /* what he says there, up to his next "we have": "I'm Moshe and we run a print shop" */ const part = clean(first(s.slice(c, cuts[i + 1] ?? s.length))), rest = clean([s.slice(c), ...l.slice(at + 1)].join(' ')).slice(0, 160), man = part.match(A_MAN)?.[1]; if (HAS.test(part) || EMPTY.test(part) || THEIRS.test(s.slice(c)) || (!from.length && THEIRS.test(s))) continue;
      const key = knows(part) ?? (cuts.length < 2 ? knows(clean(s.slice(c))) : undefined); if (sure ? !!key : !!sellsIt(part) || (from.length > 0 && A_BIZ.test(part) && saysBusiness(part)) || (!!man && !NO_MAN.test(man))) return { does: rest, trade: knows(rest) ?? key ?? tradeFrom(part).key }; } } return undefined;
}
const talkless = (t: string): string => isOnly(t).split(/(?<=[.!?])\s+/).filter((x) => !aboutTalk(x) && !(isAsking(x) && !SAY.test(x))).join(' ').trim();
/** He turns to another business by his own words: "let's start again from scratch, I have a retail shop", "I'm not an electrician, I ...", "let's say I'm a dentist", "my friend here has a car lot". From there on only what he says about that one counts. */
export function turnsTo(text: string, n: Pick<Notes, 'does' | 'trade'>): { does: string; trade: string } | undefined {
  const t = plain(text); if (!n.does) return undefined; const f = friends(t); if (f) return { does: f.does, trade: f.key }; const no = t.match(NOT_A)?.[1], say = t.match(SAY);
  if (AGAIN.test(t) || say || no || ACTUALLY.test(t)) { const parts = say ? t.slice(say.index) : t, b = bizIn(talkless(parts.replace(/^[^,.]*\b(?:forget|start|begin)\b[^,.]*[,.]\s*(?=\S)/i, ''))); if (b && b.trade !== n.trade && !SIDE.test(b.does.split(/(?<=[.!?])\s+/)[0].split(/,\s/)[0])) return b; } const r = putRight(t, n.does); return r && { does: r.does, trade: r.key };
}
/** "I have a pizza store", and nothing before it: the next man in line, or a second one of his. */
export function namesOther(text: string, n: Pick<Notes, 'does' | 'trade'>): { does: string; trade: string } | undefined {
  const t = clean(plain(text)); if (!n.does || t.split(' ').length > 24) return undefined; const s = t.split(/(?<=[.!?])\s+/).find((x) => !aboutTalk(x) && !isAsking(x) && !SIDE.test(x) && bizIn(x)); if (!s) return undefined; const b = bizIn(s)!; if (b.trade === n.trade || (!/^\W*(?:[a-z]+[\s,]+){0,3}(?:(?:i'?m|i am|we'?re|we are) (?:an?|in)\b|(?:i|we) (?:have|own|run|got)\b)/i.test(s) && s.split(' ').length > 6)) return undefined; return b;
}

/** Words for something he uses, and no business: what the mind may write under `uses` instead. */
const TOOL = /\b(?:crm|systems?|software|programs?|excel|spread ?sheets?|quick ?books|websites?|apps?|computers?|phones?|paper|notebooks?|google|outlook)\b/i;
export type Turn = 'same' | 'finer' | 'new' | 'no' | 'waits';
const stems = (t: string) => new Set((t.toLowerCase().match(/[a-z]{4,}/g) ?? []).map((w) => w.replace(/(?:ments?|ings?|ers?|ies|es|s|e|y)$/, '')).filter((w) => !/^(?:stor|shop|compan|busines|offic|agenc|servic|manag|retail|small|own|real|work|sell|has|with|that|firm|group)$/.test(w)));
/** Two names of one business: "Kitchens" and "Kitchen remodeling". "Shoe store" and "Pizza store" aren't. */ const kin = (a: string, b: string): boolean => { const y = stems(b); return [...stems(a)].some((w) => y.has(w)); };
/** "Retail shop", "a business": whatever comes after it is the same one, said better. */ export const vague = (does: string): boolean => /^\W*(?:an? |my |our )?(?:(?:retail|small|big|little|family|local|online) )*(?:stores?|shops?|business|company|office)\W*$/i.test(does);
let asked = { does: '', at: 0 };
/**
 * May the mind's `learned { does }` turn his Kleegr into that? 'same': it's the business that stands there, in better words, nothing opens anew. 'finer': still his, but now one knows which: "retail shop" is a cell phone shop. 'new': he plainly named another one. 'no': he only
 * mentioned something. 'waits': his words in letters may still be on the way, ask again in a moment, and with `late` in the end. The mind hears him better than the letters do, so when it says the same other business a second time within a minute, it counts.
 */
export function mayTurn(does: string, was: { does: string; trade: string }, /** His sentences, the newest last. */ said: string[], late = false): Turn {
  /* his Kleegr isn't open yet: the card has his words from my rules, and the mind's name for it opens it */ if (!was.trade && (!TOOL.test(does) || A_BIZ.test(does) || tradeOf(does))) return was.does ? 'finer' : 'new';
  const biz = A_BIZ.test(does) || !!tradeOf(does) || !!sellsIt(does); if (TOOL.test(does) && !biz) return 'no'; if (!was.does) return 'new'; const key = tradeOf(does)?.key; if (key ? key === was.trade : kin(does, was.does)) return 'same'; if (vague(does)) return 'same'; if (vague(was.does)) return biz ? 'finer' : 'no';
  const n = { does: was.does, trade: was.trade }; if (said.slice(-2).some((t) => turnsTo(t, n) || namesOther(t, n) || (!aboutTalk(t) && (AGAIN.test(t) || NOT_A.test(t))))) return kin(does, was.does) ? 'finer' : 'new';
  if (!late) return 'waits'; if (biz && asked.does && Date.now() - asked.at < 60_000 && kin(does, asked.does)) { asked = { does: '', at: 0 }; return 'new'; } asked = { does, at: Date.now() }; return 'no';
}
/** The same man, his business only said better. */ export const sameMan = (was: string, does: string): boolean => vague(was) || kin(was, does);
/** Which trade opens for the mind's short name of it: a name nobody knows ("apartment care") goes by his own whole sentence, when that one is known. */
export const tradeFor = (does: string, n: Pick<Notes, 'does' | 'trade'>, /** His Kleegr stands there already as that one. */ now = ''): string => (!tradeOf(does) && n.trade && n.trade !== now && !/^own-\d+$/.test(n.trade) && !vague(n.does) ? n.trade : tradeFrom(does).key);

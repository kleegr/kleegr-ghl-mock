/**
 * What counts in a customer's own words: where, when, how many, and what it's about. The very words, with their place in the sentence, so that they can lift off it (Words.tsx) and
 * land where they belong in the customer's card. It knows no example: whatever somebody writes goes through here, a visitor's own words too. Better one too few than a wrong one.
 * Words only in here, so that a check can read it without the page: `node scripts/check-power.mjs`.
 */
export type Kind = 'place' | 'when' | 'many' | 'what' | 'paper';
export interface Bit { kind: Kind; /** Where it stands in the text. */ from: number; to: number; /** How it stands in the card. */ put: string; /** The words are in what WE asked: "your last pay stub", and he writes "here it is". */ ours?: boolean }

const NUM = '(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fourteen|fifteen|twenty|thirty|forty|fifty|sixty|a hundred|a couple of|a few)', TYPE = '(?:Street|St|Road|Rd|Avenue|Ave|Lane|Ln|Drive|Dr|Court|Ct|Place|Pl|Way|Boulevard|Blvd|Circle|Terrace|Parkway|Highway|Route)';
const DAY = '(?:Sun|Mon|Tues|Wednes|Thurs|Fri)days?', MONTH = '(?:January|February|March|April|May|June|July|August|September|October|November|December)', HOUR = '\\d{1,2}(?::\\d\\d)?(?: ?(?:am|pm|AM|PM))?(?! ?(?:%|[a-z]*(?:people|men|guys|kids|children|boxes|orders|days|weeks|months|years|miles|feet|rooms?|of|more|bags|each|pounds|inch|times|sizes?)))(?![\\d,.]*\\d)';
/** [the words, and what must not stand right before them] */
const WHEN: RegExp[] = [
  new RegExp(`\\bany ?time (?:before|after|from) ${HOUR}`, 'gi'),
  new RegExp(`\\b(?:any (?:time|morning|afternoon|evening|day)(?: (?:on|this|next) )?|(?:every |this |next |by |before |until |on |for )?(?:(?:the )?(?:first|second|third|last) )?(?:${DAY}|tomorrow|today|tonight)(?:(?:,| and| or| to|,? through) (?:${DAY}|tomorrow))*(?: (?:morning|afternoon|evening|night)s?)?(?:,? (?:at |from |before |after |by )?${HOUR}(?: (?:to|till|until) ${HOUR})?)?|in the (?:morning|afternoon|evening)|(?:this|next|the last|the first|all) (?:week|month)(?: of ${MONTH})?|the end of (?:the |this |next )?(?:week|month|${MONTH})|(?:in|by|from|until|end of|before) ${MONTH}(?: \\d{1,2})?|all day)\\b`, 'gi'),
  new RegExp(`\\b(?:before |after |until |till |by |at |around |from )${HOUR}(?: (?:to|till|until|and) ${HOUR})?\\b`, 'g'), /(?<![\d:])\d{1,2}:\d\d(?: ?[ap]m)?\b/gi,
  /\b(?:mornings?|afternoons?|evenings?)(?= (?:is|are|would be|works?) (?:good|better|best|fine|perfect))/gi,
];
/** What was, isn't when. */
const WAS = /\b(?:since|last|broke|stopped|went|was|were|until now,?|from) (?:this |on |the )?$/i;
const PLACE = [new RegExp(`\\b\\d{1,5}[a-zA-Z]?(?:-\\d+)? (?:[A-Z][A-Za-z'.-]* ){1,3}${TYPE}\\b(?:,? (?:apartment|apt\\.?|unit|floor) ?\\w+)?(?:, [A-Z][a-z]+(?: [A-Z][a-z]+)?)?`, 'g'), /\b(?:apartment|apt\.?|unit) ?\d{1,3}[A-Z]?\b/gi];
/** Hours, money by the month and such aren't how many he wants. */
const NOT = '(?:am|pm|o.?clock|days?|weeks?|months?|years?|hours?|minutes?|times?|in the|of the|or|and|together|to|until|till|is|was|are|good|perfect|at|on|by|for|i|we|it|if|with|old|inch|percent|more minutes|street|per)';
const MANY = [/\$ ?\d[\d,.]*\d(?: ?(?:million|thousand))?/g, new RegExp(`\\b(?:about |up to )?(?:(?<![\\d:.,])\\d{1,3}(?:,\\d{3})+|(?<![\\d:.,])\\d+|${NUM})(?: more)? (?!${NOT}\\b)(?!${DAY}|${MONTH})[a-z]{3,}(?: (?!${NOT}\\b|that|who|so|but|because|from|please|today|tomorrow|this|next|here)[a-z]{3,})?`, 'gi'), /\bfor (?:about )?\d{1,4}(?! ?(?:am|pm|days?|weeks?|months?|years?|hours?|minutes?|[-:]))(?= |[,.?!]|$)/gi, /\b(?:one|two|three|half a) million\b/gi, /(?<![\d:.,$])\d{1,3}(?:,\d{3})+\b/g];

const cap = (s: string) => s.replace(/^[a-z]/, (x) => x.toUpperCase()), tidy = (s: string) => cap(s.replace(/\s+/g, ' ').replace(/[\s,.;:!?]+$/, '').trim());
/** "For Sunday" stands in the card as "Sunday". */ const named = (kind: Kind, s: string) => tidy(kind === 'when' ? s.replace(/^(?:for|on) /i, '') : s);
function all(l: RegExp[], text: string, kind: Kind, free: (a: number, b: number) => boolean, no?: RegExp): Bit[] {
  const out: Bit[] = [];
  for (const re of l) for (const m of text.matchAll(re)) { const from = m.index!, to = from + m[0].replace(/[\s,.;:!?]+$/, '').length; if (to - from < 2 || no?.test(text.slice(0, from)) || !free(from, to) || out.some((x) => from < x.to && to > x.from)) continue; out.push({ kind, from, to, put: named(kind, text.slice(from, to)) }); }
  return out.sort((a, b) => a.from - b.from);
}
/** Two that stand beside each other are one: "Sunday" and "at 7", with a comma or a small word between them. */
const one = (l: Bit[], text: string): Bit[] => l.reduce<Bit[]>((a, x) => { const b = a[a.length - 1]; if (b && /^(?:,? |, and | and | or )$/.test(text.slice(b.to, x.from))) { b.to = x.to; b.put = named(b.kind, text.slice(b.from, b.to)); return a; } return [...a, { ...x }]; }, []);

/** He says hello, he says that he needs something: that isn't it yet. */
const HELLO = /^(?:(?:hi|hello|hey|good (?:morning|evening|afternoon))(?: [A-Z][a-z]+)?[,.! ]+)+/i;
const LEAD = /^(?:(?:so|and|also|please|ok|okay|listen),? )?(?:(?:i|we)(?:'m|'re| am| are)? (?:just |really |still |also )?(?:need(?:ed)?|want(?:ed)?|have|had|got|heard|think|would like|like|looking for|calling about|writing about)(?: to (?:have|get|start|make|see|bring|go|do))?|(?:can|could|would) (?:you|i|we|somebody|someone)(?: please)?(?: (?:have|get|bring|make|do|send|come(?: and)?|look at|fix|put(?: up)?|add|give(?: me| us)?|help(?: me| us)?(?: with)?)(?= ))?|(?:do|did|does) (?:you|i|we)(?: still)?(?: (?:have|get|do|make|need|sell|know|take)(?: time for)?)?|(?:is|are) (?:there|the)|how much (?:is it to|is|are|does)|here(?:'s| is| are)|what does|when can (?:you|i|we|somebody)(?: come)?(?: for)?|there(?:'s|'re| is| are)|(?:it|this|that)(?:'s| is)|(?:i|we)(?:'m|'re| am| are)?(?: just| only)?) /i;
const SKIP = /^(?:(?:an?|the|my|our|some|any|you|to|for|me|us|another|also)\s+)+/i;
/** Papers and pictures by the names everybody has for them. */
const PAPERS = /\b(?:COI|W-?[29]|certificate(?: of insurance)?|pay ?stubs?|bank statements?|statements?|contract|lease|permit|passports?|receipts?|letter|plans|logo|license|policy|bill|estimate|tax returns?|picture|photo)\b/i;
const HERE = /\bhere(?:'s| is| are| it is| they are| you go)\b|\bjust (?:took|sent) (?:a |you )/i;
const EMPTY = /^(?:it|this|that|one|help|something|somebody|someone|yes|no|ok|okay|good|perfect|great|sure|thanks?|thank you|please|hi|hello|soon|money|time|you|here|there|it (?:cost|take)s?|time|open)$/i;

/** What it's about: a thing on his own price list, else what stands behind "I need". Seven words at most, whole ones. */
function about(text: string, known: string[], free: (a: number, b: number) => boolean): Bit | undefined {
  const start = text.match(HELLO)?.[0].length ?? 0, parts: { s: string; at: number }[] = []; for (const m of text.slice(start).matchAll(/[^.!?]+[.!?]*/g)) parts.push({ s: m[0], at: start + m.index! });
  const stems = new Set(known.flatMap((k) => k.toLowerCase().match(/[a-z]{4,}/g) ?? []).map((w) => w.replace(/(?:es|s)$/, '')).filter((w) => !/^(?:with|from|your|each|hour|more|than|small|larg|one|first|visit|come|look|whole|year|month|week|person|people|room|call|thing|new|old|som.*)$/.test(w)));
  const hits = (s: string) => (s.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => stems.has(w.replace(/(?:es|s)$/, ''))).length + (/\b(?:broke|broken|leak\w*|drip\w*|no (?:heat|power|water)|stuck|cracked|doesn't|won't|isn't|stopped|noise)\b/i.test(s) ? 1 : 0);
  const papers = text.match(/\b(?:COI|W-?9|certificate of insurance)\b/i); if (papers && free(papers.index!, papers.index! + papers[0].length)) return { kind: 'what', from: papers.index!, to: papers.index! + papers[0].length, put: tidy(papers[0]) };
  const best = parts.map((p, i) => ({ ...p, n: hits(p.s) - i * 0.4 })).sort((a, b) => b.n - a.n)[0]; if (!best) return undefined;
  let at = best.at, s = best.s; const cut = (re: RegExp) => { const m = s.match(re); if (m && m.index === 0) { at += m[0].length; s = s.slice(m[0].length); } }; cut(/^\s+/); cut(LEAD); cut(/^(?:that |if |whether )/i); cut(SKIP);
  s = s.split(/[,;:.!?]| (?:because|when|that|which|so|but|since|if|and (?:i|we|it|my|our|the|she|he)|(?:for|on|by|until|this|next|before|after) (?:sunday|monday|tuesday|wednesday|thursday|friday|today|tomorrow|week|month)|please|today|tomorrow|tonight|again|right away|last night|after all|still there|all (?:over|night|day)|worth it)\b/i)[0]; const w = s.trim().split(/\s+/); if (w.length > 7) s = w.slice(0, 7).join(' '); s = s.replace(/ (?:and|or|the|a|an|to|of|in|on|at|for|with|my|our|i|we|is|all|over|your|from|up|out|any)$/i, '').trimEnd(); s = s.replace(/ (?:and|or|the|a|an|to|of|in|on|at|for|with|my|our|all|over|is|are|after|still)$/i, '').trimEnd();
  if (s.length < 3 || EMPTY.test(s) || /^(?:you|he|she|they|we|i)\b/i.test(s) || !free(at, at + s.length)) return undefined; return { kind: 'what', from: at, to: at + s.length, put: tidy(s) };
}
/** "Here it is": what we asked him for, out of our own words. */
function paper(text: string, asked = ''): Bit | undefined { if (!HERE.test(text)) return undefined; const m = asked.match(PAPERS); return m ? { kind: 'paper', from: m.index!, to: m.index! + m[0].length, put: `${tidy(m[0])}, it's in`, ours: true } : undefined; }

export interface Asked { /** Nobody wrote for a while: this is the first message, and it says what it's about. */ first?: boolean; /** What we wrote right before. */ asked?: string; /** What stands on his price list. */ known?: string[] }
/** At most three, in the order they stand in. Where first, then when, then what, then how many. */
export function reads(text: string, x: Asked = {}): Bit[] {
  const got: Bit[] = [], free = (a: number, b: number) => !got.some((g) => !g.ours && a < g.to && b > g.from), add = (l: (Bit | undefined)[]) => l.forEach((b) => { if (b && (b.ours || free(b.from, b.to))) got.push(b); });
  if (text.length < 3 || text.length > 400) return [];
  add(all(PLACE, text, 'place', free).slice(0, 1)); add(one(all(WHEN, text, 'when', free, WAS), text).slice(0, 1)); const p = paper(text, x.asked); add([p]);
  if (x.first && !p) add([about(text, x.known ?? [], free)]); if (got.length < 3) add(all(MANY, text, 'many', free).filter((b) => !/^(?:one|\d) (?:thing|question|moment|second|minute|side|last)/i.test(b.put)).slice(0, 1));
  return got.slice(0, 3).sort((a, b) => a.from - b.from);
}

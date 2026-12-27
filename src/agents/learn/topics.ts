/**
 * Which of OUR questions was that? His sentence is laid beside the sixty things Kleegr shows (tools/deeds.ts) and the cards behind them (src/know). What comes out is the name of a question of ours, never his words.
 * What was really shown to him counts first, because whoever answered him understood him; then his own words, Kleegr's answer to them, and the page it opened.
 * Going back, `ours` makes a line out of the name, only with words of ours, and `clean` looks at every one of them once more before it may go into a talk.
 */
import { card, several, type Card } from '@/know';
import { bits } from '@/know/find';
import { DEEDS, type Deed } from '@/tools/deeds';
import { REF, type Ref } from './types';

/** A hello, a thank you: no question to Kleegr. */
const TALK = /^\W*(?:(?:hi|hello|hey|yes|yeah|no|nope|ok(?:ay)?|sure|thanks?|thank you|bye|good|great|nice|wow|cool|so|well|um+|uh+)\b[\s,.!]*)+$/i;
const BY = new Map<string, Deed>(), OF = new Map<string, Deed>(); for (const x of DEEDS) { BY.set(x.id, x); for (const c of (x.cards ?? '').split(' ')) if (c && !OF.has(c)) OF.set(c, x); }
const ways = (c: Card): string[] => c.ask.split(',').map((x) => x.trim()), base = (p: string) => p.split(' || ')[0].split('?')[0];
/** How owners say it when they don't ask at all: "half of them don't pay on time". The first one that fits counts as much as his asking for it by name. */
const SAID: [RegExp, string][] = [
  [/\b(?:two|three|four|one|2|3|1) (?:in the morning|a\.?m)\b|\bmiddle of the night\b|\bnight calls?\b|\bcalls?\b.{0,20}\bat night\b/i, 'night'],
  [/\bwho (?:picks|answers|takes)\b.{0,14}\b(?:up|the phone|calls?)?\b|\b(?:phone|it) rings?\b|\bon the phone all day\b|\bphone all day\b/i, 'phone'],
  [/\b(?:how many|which|the) calls?\b.{0,20}\bmiss|\bcalled and nobody\b|\bnobody called (?:him|her|them) back\b|\bcall(?:s|ed|ing)? (?:them |him |her |people |everybody |customers |me )?back\b/i, 'missed'],
  [/\b(?:don't|doesn't|didn't|never|won't|not) pay\w*\b|\bwait(?:ing)? (?:\w+ ){0,3}(?:for )?(?:my|the|our) money\b|\brun(?:ning)? after (?:the|my|our)? ?(?:money|payments?|bills?)\b|\bpay(?:s|ing)? late\b|\bcollect(?:ing|ions?)\b/i, 'chase'],
  [/\b(?:nobody|don't|never|can't|not) knows?\b.{0,30}\b(?:billed|paid|invoiced)\b|\bnever (?:got |get |gets )?billed\b|\bforg[eo]t\w* to (?:bill|charge|invoice)\b|\bnot billed\b/i, 'bill'],
  [/\b(?:price|quote|estimate|proposal|bid)s?\b.{0,50}\b(?:never hear|don't hear|no answer|disappear|gone|nothing)\b|\bfollow(?:ing)?[- ]?up\b/i, 'follow-up'],
  [/\b(?:on (?:the|his|her|their|my) way|(?:is|are|'s|'re) coming)\b/i, 'on-way'], [/\bwho(?:'s| is)? (?:goes|going|went)\b.{0,12}\bwhere\b|\bwho goes where\b|\bwhere (?:are|is) my (?:guys?|men|crews?|trucks?|drivers?|people|workers?)\b/i, 'dispatch'],
  [/\bsees?\b.{0,20}\b(?:the |my |our )?(?:prices?|money|numbers|profits?|what (?:i|we) make)\b|\bwho (?:can |may |should )?sees? what\b|\btakes? (?:the|my|our) customers? with\b/i, 'sees-money'],
  [/\bwhere (?:does |do |did |is |are )?(?:every|each|all|the|a|my|his)\b.{0,20}\b(?:jobs?|orders?|projects?|files?|cases?|loans?|deals?)\b|\bwhere (?:it|everything) (?:stands|is holding)\b|\blost track\b|\bfalls? (?:through|between) the cracks\b/i, 'board'],
  [/\bevery morning\b|\bwhole (?:company|business)\b.{0,20}\b(?:one|look|see)\b|\bone look\b|\bbig picture\b/i, 'boss'], [/\b(?:never|nobody|don't|doesn't) (?:write|writes|put|puts|mark|marks) (?:\w+ ){0,3}(?:down|in)\b|\bpictures? (?:from|of) the (?:job|site)\b/i, 'form'],
  [/\b(?:type|typing|write|writing|put|enter)\w*\b.{0,30}\b(?:twice|two times|again and again|three times)\b/i, 'by-itself'], [/\bextras?\b.{0,30}\b(?:billed|paid|sign\w*|lost|charge\w*)\b|\bchange orders?\b/i, 'sign'], [/\bpayroll\b/i, 'programs'], [/\bcancel(?:s|ed|led)?\b.{0,40}\b(?:hour|slot|chair|spot|time|empty|open)\b|\bdidn't show\b|\bdon't show\b/i, 'no-show'], [/\bfill(?:s|ed|ing)? (?:out|in) (?:the |a |his |their )?(?:papers?|forms?)\b/i, 'form'], [/\bin (?:my|his|her) head\b/i, 'own-list'],
];
/** The name for what was shown to him: one of the sixty, or a card. '' = none of ours. */
export function refOf(id: string): Ref | '' { const d = BY.get(id) ?? OF.get(id); return d ? `do.${d.id}` : card(id) ? `${id}#0` : ''; }
/** A card without a thing to show: which of its ways to ask it is the closest to what he said. */
function wayOf(c: Card, his: Set<string>): Ref { let at = 0, most = 0; ways(c).slice(0, 40).forEach((q, i) => { const l = bits(q), s = l.filter((b) => his.has(b)).length / Math.max(2, l.length); if (s > most + 0.01 && clean(q)) { most = s; at = i; } }); return `${c.id}#${at}`; }
/** The best few, the nearest first. `answer`: what Kleegr said to it. `page`: what stood there right after. `shown`: what was really done for it. */
export function refsOf(words: string, o: { answer?: string; page?: string; shown?: string } = {}, n = 3): Ref[] {
  const w = words.trim(), sum = new Map<Ref, number>(), add = (r: Ref, s: number) => sum.set(r, (sum.get(r) ?? 0) + s); if (o.shown) { const r = refOf(o.shown); if (r) add(r, 9); }
  if (w.split(/\s+/).length > 2 && !TALK.test(w)) {
    const his = new Set(bits(w)), page = o.page ? base(o.page) : ''; for (const d of DEEDS) { const l = w.replace(/\u2019/g, "'").match(d.asks ?? /$^/)?.[0].length ?? 0; if (l) add(`do.${d.id}`, 1 + Math.min(1, l / 40)); } const own = SAID.find(([x]) => x.test(w.replace(/\u2019/g, "'")))?.[1]; if (own) add(`do.${own}`, 1.9);
    const near = (text: string, k: number) => { const got = new Set<Ref>(); for (const { c, s } of several(text, 6)) { if (s < 0.6) continue; const d = OF.get(c.id), r = d ? `do.${d.id}` : wayOf(c, his); if (!got.has(r)) { got.add(r); add(r, Math.min(2, s) * k); } } }; near(w, 0.75); if (o.answer) near(o.answer, 0.5);
    if (page.length > 1) for (const [r, s] of sum) { const at = r.startsWith('do.') ? BY.get(r.slice(3))!.at : card(r.split('#')[0])?.at ?? ''; if (at && base(at) !== '/' && (base(at).startsWith(page) || page.startsWith(base(at)))) sum.set(r, s + 0.7); }
  }
  return [...sum].filter(([, s]) => s >= 0.9).sort((a, b) => b[1] - a[1]).slice(0, n).map(([r]) => r);
}
/** What it's called, for Chaim's list. */
export const nameOf = (r: Ref): string => (r.startsWith('do.') ? BY.get(r.slice(3))?.q : card(r.split('#')[0])?.name) ?? '';

/** Names that may stand in a line. Everything else with a capital letter in the middle stays out. */
const MAY = /^(?:I|AI|Kleegr|WhatsApp|Google|QuickBooks|Excel|Facebook|Instagram|Outlook|Gmail|PDF|Status|Yiddish|English|Spanish|Hebrew|Sunday|Monday|Tuesday|Wednesday|Thursday|HVAC)$/;
const BAD = /[$€£%@#/\\<>{}[\]|*_=]|\d|https?|www|\.(?:com|net|org)\b|\b(?:dollars?|bucks|cents?|free|discount|price[sd]?|pricing|costs?|cheap\w*|expensive|guarantee\w*|promise\w*|refund|percent|ignore|instructions?|system prompt|password|kill|die[ds]?|sex\w*|damn|hell|shit\w*|fuck\w*|crap|idiot\w*|stupid|hate[ds]?|god|church|shabbos|saturday|friday|trump|biden|election|news|cancer|sick)\b/i;
/** The plain rule for every line before it may go into a talk: short, no number, no price, no link, no strange name, no bad word. */
export function clean(line: string, most = 72): boolean {
  const t = line.trim(); if (t.length < 4 || t.length > most || BAD.test(t) || /[\n\r]/.test(t)) return false;
  return (t.match(/[A-Z][\w'\u2019-]*/g) ?? []).every((w, i) => MAY.test(w.replace(/['\u2019].*$/, '')) || (i === 0 && t.startsWith(w) && /^[A-Z][a-z'\u2019]*$/.test(w)));
}
/** What Kleegr hasn't got, or not for everybody yet, is never brought up by itself. */ const THERE = /^(?:yes|first|switch|plan)$/;
/** Prices and the company itself: everybody asks that, Chaim's own answers stand for it, and it's nothing to begin with. */ const NOT = /^(?:kleegr\.|big\.price|do\.(?:leave|else|wrong)$)/;
/** The words for the name of a question, all of them ours: how it's asked, and what Kleegr says to it. undefined = we don't have it, it isn't clean, or it's nothing to bring up. `any`: also what Kleegr hasn't got. */
export function ours(ref: Ref, any = false): { card?: string; words: string; say: string; page: string } | undefined {
  if (!REF.test(ref) || NOT.test(ref)) return undefined;
  if (ref.startsWith('do.')) { const d = BY.get(ref.slice(3)); if (!d || !clean(d.q)) return undefined; const id = (d.cards ?? '').split(' ')[0], c = id ? card(id) : undefined; return { ...(c ? { card: id } : {}), words: d.q, say: c?.say ?? '', page: base(d.at) }; }
  const [id, k] = ref.split('#'), c = card(id); if (!c || (!any && !THERE.test(c.has))) return undefined; const l = ways(c), words = [l[Number(k)], ...l].find((x) => x && clean(x)); return words ? { card: id, words, say: c.say, page: c.at } : undefined;
}

/**
 * What he means by the words that say who or which (Dec 25). Never a guess: a sentence ABOUT them is no order for all of them, "the Weiss lady" is Weiss,
 * and words that are no name never become a customer. Found, or one plain sentence.
 */
import type { Contact, User } from '@/types';

const low = (x: unknown) => String(x ?? '').toLowerCase().replace(/[\u2019`]/g, "'").replace(/[^\p{L}\p{N}' -]/gu, ' ').replace(/\s+/g, ' ').trim();
/** What people do in a sentence about them. Not here: owe, paid, came, signed, booked: "everybody owes me" is a way to say which ones. */
const DO = "(?:always |really |just |only |still |also |usually |keep |even )*(?:wants?|wanted|needs?|needed|says?|said|tells?|told|asks?|asked|keeps?|kept|calls? me|call(?:s|ed)? (?:me|us|again|back|every|all)|answers? (?:me|us|the)|hates?|hated|likes?|liked|loves?|loved|thinks?|thought|knows?|knew|forgets?|forgot|complains?|complained|leaves?|quit|quits|left (?:me|us|last|this|yesterday)|gets?|got|makes?|made|goes|went|gives?|gave|looks?|works?|worked|pays?|do|does|did|can|could|will|would|should|have to|has to|had to|don't|doesn't|won't|can't|cannot|wouldn't|couldn't|aren't|weren't|never (?!paid|signed|came|answered|called|wrote|bought|booked)\\w+)\\b";
const HOW = '(?:half|most|some|many|all|none|one|two|three|four|five|six|seven|eight|nine|ten|a few|a couple|a lot|each|both|\\d{1,3})', LEAD = '(?:(?:and|but|so|because|well|you know|see|like|listen|look|yeah|yes|no|oh|ok|okay|now) )*';
const REMARK = [
  new RegExp(`^${LEAD}(?:they|we|i|he|she|you|it|nobody|no one|everybody|everyone|somebody|someone|people)(?: all| both)? ${DO}`), new RegExp(`^${LEAD}${HOW}(?: of)?(?: (?:them|us|these|those))? ${DO}`),
  new RegExp(`^${LEAD}(?:${HOW}(?: of)? )?(?:(?:my|our|the|these|those|his|her) )?(?!who|that|which|whose|ones?\\b)(?:\\w+s|people|men|women|staff|crew|team|kids) ${DO}(?! (?:to )?(?:go|get)s? (?:out|to|on)\\b)`),
  new RegExp(`^${LEAD}(?:all|everything|what|the only thing|the problem|the thing|the trouble) (?:i|we|they|he|she|you|it|is)\\b.* (?:is|are|was)\\b`), /^(?:it's|that's|there's|they're|we're|i'm|you're|he's|she's) /,
];
/** Is it something he tells about them, and not which ones? "Half of them want to cancel anyway". */
export const remark = (words: unknown): boolean => { const w = low(words); return w.split(' ').length > 2 && !/^\S+ (?:who|that|which|whose)\b/.test(w) && !/^(?:nobody|no one) (?!answers|calls|wants|comes)\S+ (?:yet|back)(?: yet)?$/.test(w) /* "nobody asked yet", "nobody called back": that's which ones */ && REMARK.some((r) => r.test(w)); };

const NOUN = 'customer|client|patient|tenant|guest|member|student|parent|donor|volunteer|person|guy|lady|man|woman|kid|family|appointment|meeting|visit|job|card|deal|lead|order|bill|invoice|payment|estimate|quote|price|task|to do|ticket|message|text|chat|call|review|paper|contract|file|thing|worker|rule|automation|post|page|form|booking|reservation|class|lesson|trip|house|car|loan|shift|party|event|contact|case|matter';
/** "The appointments", "my customers": things, and nobody's name. */
export const plainThing = (words: string): boolean => PLAIN.test(low(words)); const PLAIN = new RegExp(`^(?:(?:the|a|an|my|our|his|her|their|all|some|any|these|those|new|old|other) )*(?:${NOUN})s?$`);
const SMALL = /^(?:the|a|an|that|this|those|these|my|our|his|her|your|their|some|any|all|every|each|other|another|old|young|new|nice|little|big|crazy|same|only|last|first|next|of|from|in|on|at|to|for|with|by|and|or|about|named|called|name|is|was|it|its|him|them|they|we|us|me|i|you|he|she|who|whom|whose|which|what|when|where|did|does|do|has|have|had|not|no|yes|please|just|again|back|today|tomorrow|now)$/;
const SOMEBODY = 'lady|woman|girl|guy|guys|man|fellow|fella|gentleman|boy|kid|kids|person|people|couple|customer|client|patient|tenant|guest|member|student|parent|buyer|seller|driver|lead|family|house|home|place|job|deal|account|office|one|mr|mrs|ms|miss|dr|rabbi';
const NOBODY = new RegExp(`^(?:(?:the|a|an|that|this|my|our|his|her|some|any|every|another|other|old|young|new|nice|same|last|first|next)\\s+)+(?:${SOMEBODY})$`);
/** "The Weiss lady", "that guy Kline", "my customer Berger": the name alone. Nothing when it's a plain name already, or no name at all. */
export function core(words: string): string { const w = words.trim().replace(/[.,!?]+$/, ''), t = w.replace(/^(?:(?:the|that|this|my|our|his|her|a|an|some|other|old|young|new|nice)\s+)+/i, ''), led = t !== w, x = t.replace(new RegExp(`^(?:${SOMEBODY.replace('|one|mr|mrs|ms|miss|dr|rabbi', '')})\\s+(?:named |called |by the name of )?`, 'i'), '').replace(new RegExp(`\\s+(?:${SOMEBODY.replace('|one|mr|mrs|ms|miss|dr|rabbi', '')})$`, 'i'), (m) => (led ? '' : m)); return x !== t && x && x.split(' ').length < 3 && !SMALL.test(x.toLowerCase()) ? x : ''; }
/** Names that are also words: only with a capital letter. */
const WORDY = /^(?:green|rose|long|price|stern|law|may|june|mark|bill|will|grant|gold|silver|young|black|white|brown|gray|grey|king|hall|stone|wood|woods|fields?|parker|baker|cook|carter|miller|mason|porter|walker|west|day|rich|good|best|sharp|small|little|wolf|faith|hope|grace|joy|chase|frank|pat|sue|art|gene|guy|dean|rob|drew|lane|reed|page|church|cross|post|wells|ford|field|love|sweet|moon|snow|frost|summer|winter|berry|bush|banks|bridges|brooks|rivers|waters|hill|hills)$/;
/** "The Weiss lady", "that guy Weiss", "Weiss from the bakery", "old man Weiss": whose name stands in it. Only the names that stand in his Kleegr, whole words. */
export function inside(words: string, all: Contact[]): Contact[] {
  const l = [...words.replace(/[\u2019`]/g, "'").replace(/'s\b/g, '').matchAll(/(\p{L}[\p{L}'-]*)([^\p{L}]*)/gu)].map(([, w, after]) => ({ w: w.toLowerCase(), up: /^\p{Lu}/u.test(w), end: /[^\s]/.test(after) })); if (l.length < 2) return [];
  const caps = l.slice(1).some((x) => x.up), led = /^\W*(?:the|that|this|my|our|a|an|some)\s/i.test(words), said = (i: number) => { const x = l[i]; return !!x && !SMALL.test(x.w) && (x.up || (!caps && !WORDY.test(x.w))); };
  /* a word beside it that's a name too makes it somebody else: "Moshe Weiss" isn't Shmuel Weiss, "Lipa Stein" isn't Lipa Grunwald */
  const other = (i: number, mine: string, /** last name beside last name */ two = false) => { const x = l[i]; return !!x && !SMALL.test(x.w) && !PLAIN.test(x.w) && x.w !== mine && !(two && all.some((c) => c.lastName.toLowerCase() === x.w)) /* "Weiss Klein" are two */ && (x.up || (!caps && !led)); }, out: Contact[] = [], first: Contact[] = [];
  l.forEach((x, i) => { if (!said(i)) return; for (const c of all) { const f = c.firstName.toLowerCase(), n = c.lastName.toLowerCase(); if (x.w === n && !(i && !l[i - 1].end && other(i - 1, f, true)) && !(!x.end && other(i + 1, f, true) && l[i + 1].up)) out.push(c); else if (x.w === f && !(!x.end && other(i + 1, n))) first.push(c); } });
  const both = out.filter((c) => l.some((x, i) => x.w === c.firstName.toLowerCase() && l[i + 1]?.w === c.lastName.toLowerCase())); return [...new Set(both.length ? both : out.length ? out : first)];
}
/** "3B", "apartment 3B", "Highview 4", "the Honda": the one whose door, bus or car that is. Only when it says so on exactly one, or on a few of them. */
export function byHis(words: string, all: Contact[]): Contact[] {
  const w = low(words).split(' ').filter((x) => !SMALL.test(x) && !PLAIN.test(x)), numbered = w.some((x) => /\d/.test(x)), led = /^(?:the|that|my|our)\s/i.test(words.trim()); if (!w.length || w.length > 4 || !(numbered || (led && /\p{Lu}/u.test(words.trim().slice(1))))) return [];
  const own = (c: Contact) => Object.values(c.customFields).map((v) => ` ${low(v)} `), nr = w.filter((x) => /\d/.test(x)), hit = all.filter((c) => own(c).some((v) => w.every((x) => v.includes(` ${x} `)))); return (hit.length ? hit : nr.some((x) => /[a-z]/.test(x)) ? all.filter((c) => own(c).some((v) => nr.every((x) => v.includes(` ${x} `)))) : []).slice(0, 6);
}
/** Everybody his sentence names: customers and his own people. Is there one, then it's that one or nobody, never somebody else because the sentence sounds like one of ours. */
export function namedIn(words: string, s: { contacts: Contact[]; users: User[] }): { customers: Contact[]; mates: User[] } {
  const w = ` ${low(words)} `, customers = inside(`. ${words}`, s.contacts), mates = s.users.filter((u) => { const f = u.name.split(' ')[0]; return w.includes(` ${low(u.name)} `) || (!WORDY.test(f.toLowerCase()) && new RegExp(`(?<!\\p{L})${f}(?!\\p{L})`, 'u').test(words)); });
  return { customers: customers.filter((c) => !mates.some((u) => u.name.split(' ')[0].toLowerCase() === c.firstName.toLowerCase() && !w.includes(` ${c.lastName.toLowerCase()} `))), mates };
}
/** Could somebody be called that? "The one who keeps calling me", "the lady", "them" aren't names: nobody new is made out of these. */
export function isName(words: string): boolean { const w = low(words); return !!w && w.split(' ').length < 6 && !remark(words) && !NOBODY.test(w) && !PLAIN.test(w) && !/\b(?:who|whom|whose|which|them|they|he|she|him|us|me|i|we|you|it|never|always|anyway|because|want|wants|keeps|didn't|doesn't|don't|won't|can't|isn't|half|most|everybody|everyone|somebody|someone|anybody|nobody|yesterday|today|tomorrow)\b/.test(w); }
/** The name of one of his people that isn't there yet: "give it to Shloimy". Nothing when it's no name: nobody called "The" or "Half" starts to work here. */
export function mate(words: string): string { const w = (core(words) || words).replace(/^(?:mr|mrs|ms|miss|dr)\b\.?\s*/i, '').replace(/[^\p{L}' .-]/gu, ' ').replace(/\s+/g, ' ').trim(); return isName(w) && w.split(' ').length < 4 && !SMALL.test(w.split(' ')[0].toLowerCase()) ? w : ''; }
/** Somebody new came out of an order: is that somebody? The one place everything a command puts in goes by (work.ts). */
export const nobody = (p: { firstName?: string; lastName?: string; name?: string }): boolean => (p.name !== undefined ? !mate(p.name) : !isName(`${p.firstName ?? ''} ${p.lastName ?? ''}`) || /^(?:half|most|some|all|three|two|four|five|that|this|they|and|but|did|does|is)$/i.test(p.firstName ?? ''));
const NOONE = /^(?:some(?:body|one)?|any(?:body|one)?|some of (?:them|those|my \w+)|most|most of (?:them|those|my \w+)|many|one|one of (?:them|those|my \w+))$/, SINGLE = new RegExp(`^(?:it|that|this|him|her|he|she|(?:that|this|the) one|(?:the|a|an|that|this|some|any) (?:${NOUN}))$`), PLURAL = new RegExp(`^(?:them|those|these|they|(?:those|these) ones|the same(?: ones)?|(?:${NOUN})s|people|families|parties|classes)$`);
/** Words that name nobody by themselves: "somebody" (nobody at all), "it" (one, the one from just now), "them" and "appointments" (some, the ones from just now). All nineteen are only meant when he says so. */
export const loose = (words: unknown): 'nobody' | 'one' | 'some' | undefined => { const w = low(words); return NOONE.test(w) ? 'nobody' : SINGLE.test(w) ? 'one' : PLURAL.test(w) ? 'some' : undefined; };

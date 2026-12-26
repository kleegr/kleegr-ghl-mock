/**
 * Does the WHOLE sentence say it? (CHECK MIND, Dec 25: of 94 things that happened in the same second, 39 were wrong, all of them for one reason: one word was heard and the rest
 * wasn't.) Something happens in the same second only when every word of his is used up by it, he says it of himself in the right direction ("I pay three girls" owes him nothing), and
 * it's no question, no refusal and no word about us. Anything else goes to the thinking part, half a second later: too late is better than wrong. `node scripts/check-whole.mjs`.
 */
import { explains, type Sensed } from './senses';

/** Small words that carry nothing by themselves. A word that does something to somebody ("broke", "fight", "changes", "sold") isn't one of them. */
const SMALL = new Set(('a an the this that these those it its i me my mine we us our you your he him his she her they them their who whom whose which what where when why how one ones some any all each every both another other else none '
  + 'and or but so because cause if then than as of in on at to from for with without by about into over off up down out through between after before during until till since around '
  + 'am is are was were be been being do does did done doing have has had having got get gets getting can could will would shall should may might must gotta gonna wanna let lets not no never nobody nothing yes '
  + "i'm i've i'd i'll we're we've we'll we'd you're you've you'll he's he'll he'd she's she'll they're they've they'll they'd it's it'll that's there's here's what's who's where's how's let's don't doesn't didn't can't cannot couldn't won't wouldn't shouldn't isn't aren't wasn't weren't haven't hasn't hadn't "
  + 'just only really very too also even still yet already always sometimes usually again now here there today everything something anything everybody everyone somebody someone anybody people person guy guys lady man thing things stuff way lot lots much many more most few little bit kind sort '
  + 'go goes going went come comes came coming say says said tell tells told know knows think want wants wanted need needs like see sees look looking show shows take takes give gives make makes made put puts keep keeps start starts '
  + 'day days night week weeks month months year years hour hours minute minutes morning evening time times whole half long same two three four five six seven eight nine ten hundred '
  + 'okay ok yeah oh oy nu well please hey listen actually basically honestly mostly maybe right sure home house place side problem problems business office customer customers client clients').split(' '));
const plain = (t: string) => t.toLowerCase().replace(/[’`]/g, '\'').replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const START = /^(?:(?:ok(?:ay)?|so|and|but|now|nu|hey|well|listen|look|wait|please|yeah|yes|oh|oy|then|also|actually|tell me)[, ]+)+/i;
/** He wants an answer, not a page. */
export const isAsked = (words: string): boolean => { const w = words.trim().replace(/[’`]/g, '\'').replace(START, ''); return /\?\s*$/.test(w) || /^(?:who|whom|whose|which|what|where|when|why|how|is|are|was|were|does|do (?:i|we|you|they)|did|can|could|will|would|should|has|have (?:i|we|you|they)|am i)(?:'s|'re)?\b/i.test(w) || /[,.] (?:who|what|how|is it|can it|does it)\b[^,.]*$/i.test(w); };
/** He doesn't want something, or he's had enough. */
export const refused = (words: string): boolean => { const w = words.trim().replace(/[’`]/g, '\'').replace(START, ''); return /^(?:no+|nope|nah|not|never ?mind|stop|enough|leave|close|forget (?:it|that|about)|don'?t|do not|take (?:it|that|this) (?:off|away|down)|get (?:it|that|this) (?:off|away|out))\b(?! (?:answer|body|one|sure|system|heat|paid|money|secretary|shows?)\b)/i.test(w) && w.split(/\s+/).length > 1 || /\b(?:i|we) (?:really )?(?:don'?t|do not|didn'?t|can'?t|cannot|never|won'?t|wouldn'?t) (?:really |even )?(?:want|need|like|care|have (?:my |any )?(?:client|customer|patient)|use|trust|believe)\b|\b(?:i'?m|i am|we'?re) not (?!paid\b|sure\b|here\b|there\b|home\b|in\b|getting\b|making\b|an? (?:computer|tech))/i.test(w); };
/** The one who does it is he himself, so nobody calls HIM, writes HIM or owes HIM. */
const OWN_CALL = /\b(?:i|we|my \w+) (?:\w+ )?(?:call|calls|called|calling|phone|phoned|ring|rang|try|tried)\b|\b(?:he|she|they|the \w+(?: \w+)?|my \w+) (?:\w+ )?(?:doesn'?t|don'?t|didn'?t|never|won'?t) (?:even )?(?:pick(?:s|ed)? up|answers?|pick up)\b/;
const OWN_PAY = /\b(?:i|we|i'?m|we'?re|i'?ve|we'?ve|i'?ll) (?:\w+ )?(?:pay|paid|paying|owe|owed)\b|\b(?:he|she|they|\w+) (?:wants?|asks?|needs?) (?:me )?(?:for )?(?:to get paid|his money|her money|their money|a raise|an advance)\b/;
const OWN_WRITE = /\b(?:i|we) (?:\w+ )?(?:write|wrote|text|texted|message|messaged|e-?mail|e-?mailed|ask|asked|send|sent)\b/;
/** One word of money is no trouble with it: "Everybody pays me cash". From four words on, two things have to come together, or it's said the way nobody says anything else. */
export function whole(words: string, s: Sensed, has: { /** a customer of his is named, or "him": then it's about that one */ who?: boolean } = {}): boolean {
  const w = plain(words), n = w.split(' ').length; if (has.who || refused(words) && s.place !== 'team') return false; const { left, by, idiom } = explains(words, s.place), open = left.filter((x) => !SMALL.has(x) && !/^\d+$/.test(x));
  if (open.length || s.place === 'week' && /\b(?:he|she|they|\w+) (?:still )?ow(?:e|es|ed)\b/.test(w)) return false; if (n > 3 && by < 2 && !idiom) return false; if (isAsked(words) && n > 3 && !idiom && !['owe', 'stand', 'day', 'team', 'week'].includes(s.place)) return false;
  if ((s.place === 'night' || s.place === 'talk') && OWN_CALL.test(w) || s.place === 'owe' && OWN_PAY.test(w) || s.place === 'talk' && OWN_WRITE.test(w)) return false; return true;
}
/** What of these words nobody has explained yet: `known` are the ones somebody knows. */
export const carries = (words: string, known: (w: string) => boolean = () => false): string[] => plain(words).split(' ').filter((x) => x && !SMALL.has(x) && !/^\d+$/.test(x) && !known(x));
/** What of his words nothing here knows, for the check. */
export const open = (words: string, s: Sensed): string[] => explains(words, s.place).left.filter((x) => !SMALL.has(x) && !/^\d+$/.test(x));

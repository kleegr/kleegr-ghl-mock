/**
 * Does the WHOLE sentence say it? (CHECK MIND, Dec 25: of 94 things that happened in the same second, 39 were wrong, all of them for one reason: one word was heard and the rest
 * wasn't.) Something happens in the same second only when every word of his is used up by it, he says it of himself in the right direction ("I pay three girls" owes him nothing), and
 * it's no question, no refusal and no word about us. Anything else goes to the thinking part, half a second later: too late is better than wrong. `node scripts/check-fits.mjs`.
 */
import type { Claim } from './gate';
import { explains, provenBy, type Sensed } from './senses';
import type { Place } from './walk.hears';

/** Small words that carry nothing by themselves. A word that does something to somebody ("broke", "fight", "changes", "sold") isn't one of them. */
const SMALL = new Set(('a an the this that these those it its i me my mine we us our you your he him his she her they them their who whom whose which what where when why how one ones some any all each every both another other else none '
  + 'and or but so because cause if then than as of in on at to from for with without by about into over off up down out through between after before during until till since around '
  + 'am is are was were be been being do does did done doing have has had having got get gets getting can could will would shall should may might must gotta gonna wanna let lets not no never nobody nothing yes '
  + "i'm i've i'd i'll we're we've we'll we'd you're you've you'll he's he'll he'd she's she'll they're they've they'll they'd it's it'll that's there's here's what's who's where's how's let's don't doesn't didn't can't cannot couldn't won't wouldn't shouldn't isn't aren't wasn't weren't haven't hasn't hadn't "
  + 'just only really very too also even still yet already always sometimes usually again now here there today everything something anything everybody everyone somebody someone anybody people person guy guys lady man thing things stuff way lot lots much many more most few little bit kind sort '
  + 'go goes going went come comes came coming say says said tell tells told know knows think want wants wanted need needs like see sees look looking show shows take takes give gives make makes made put puts keep keeps start starts '
  + 'day days night week weeks month months year years hour hours minute minutes morning evening time times whole half long same two three four five six seven eight nine ten hundred '
  + 'okay ok yeah oh oy nu well please hey listen actually basically honestly mostly maybe right sure home house place side problem problems business office customer customers client clients').split(' '));
const small = (x: string, p?: Place) => SMALL.has(x) || /^(?:\d+|'s?)$/.test(x) || (!!p && !!GOES[p]?.test(x));
const plain = (t: string) => t.toLowerCase().replace(/[’`]/g, '\'').replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const START = /^(?:(?:ok(?:ay)?|so|and|but|now|nu|hey|well|listen|look|wait|please|yeah|yes|oh|oy|then|also|actually|tell me)[, ]+)+/i;
/** He wants an answer, not a page. */
export const isAsked = (words: string): boolean => { const w = words.trim().replace(/[’`]/g, '\'').replace(START, ''); return /\?\s*$/.test(w) || /^(?:who|whom|whose|which|what(?! if\b)|where|when (?:is|are|do|does|did|can|will|was)|why|how|is|are|was|were|does|do (?:i|we|you|they)|did|can|could|will|would|should|has|have (?:i|we|you|they)|am i)(?:'s|'re)?\b/i.test(w) || /[,.] (?:who|what|how|is it|can it|does it)\b[^,.]*$/i.test(w); };
/** He doesn't want something, or he's had enough. */
export const refused = (words: string): boolean => { const w = words.trim().replace(/[’`]/g, '\'').replace(START, ''); return /^(?:no+|nope|nah|not|never ?mind|stop|enough|leave|close|forget (?:it|that|about)|don'?t|do not|take (?:it|that|this) (?:off|away|down)|get (?:it|that|this) (?:off|away|out))\b(?! (?:answer|body|one|sure|system|heat|paid|money|secretary|shows?)\b)/i.test(w) && w.split(/\s+/).length > 1 || /\b(?:i|we) (?:really )?(?:don'?t|do not|didn'?t|can'?t|cannot|never|won'?t|wouldn'?t) (?:really |even )?(?:want|need|like|care|have (?:my |any )?(?:client|customer|patient)|use|trust|believe)\b|\b(?:i'?m|i am|we'?re) not (?!paid\b|sure\b|here\b|there\b|home\b|in\b|getting\b|making\b|an? (?:computer|tech))/i.test(w); };
/** The one who does it is he himself, so nobody calls HIM, writes HIM or owes HIM. */
const OWN_CALL = /\b(?:i|we|my \w+) (?:[\w']+ )?(?:call|calls|called|calling|phone|phoned|ring|rang|try|tried)\b|\b(?:he|she|they|the \w+(?: \w+)?|my \w+) (?:\w+ )?(?:doesn'?t|don'?t|didn'?t|never|won'?t) (?:even )?(?:pick(?:s|ed)? up|answers?|pick up)\b/;
const OWN_PAY = /\b(?:i|we|i'?m|we'?re|i'?ve|we'?ve|i'?ll) (?:\w+ )?(?:pay|paid|paying|owe|owed)\b|\b(?:he|she|they|\w+) (?:wants?|asks?|needs?) (?:me )?(?:for )?(?:to get paid|his money|her money|their money|a raise|an advance)\b/;
const OWN_WRITE = /\b(?:i|we) (?:[\w']+ )?(?:write|wrote|text|texted|message|messaged|e-?mail|e-?mailed|ask|asked|send|sent)\b/;
/** One word of money is no trouble with it: "Everybody pays me cash". From four words on, two things have to come together, or it's said the way nobody says anything else. */
export function whole(words: string, s: Sensed, has: { /** a customer of his is named, or "him": then it's about that one */ who?: boolean } = {}): boolean {
  const w = plain(words), n = new Set(w.split(' ')).size; if (has.who || refused(words) && s.place !== 'team') return false; const { left, by, idiom } = explains(words, s.place), open = left.filter((x) => !small(x, s.place));
  if (open.length || /^\W*(?:\w+ ){0,2}how (?:do|would|can|could|should) (?:i|we|you)\b/.test(w) && !idiom || s.place === 'week' && /\b(?:he|she|they|\w+) (?:still )?ow(?:e|es|ed)\b/.test(w)) return false; if (n > 3 && by < 2 && !idiom && !(n < 9 && WRONG.test(w))) return false; if (isAsked(words) && n > 3 && by < 2 && !idiom && !['owe', 'stand', 'day', 'team', 'week', 'program'].includes(s.place)) return false;
  // "For that price I can't do it", "they finished without me": a story about something nobody sees, and one word of it is no trouble
  if (/^same \w+$/.test(w)) return false; if (!idiom && n > 2 && (/\b(?:for|at|with|in) (?:that|this|the same|such a) \w+/.test(w) || /^(?:he|she|they) (?!(?:called|wrote|texted|paid|came|asked)\b)(?:\w{2,}ed|did|went|took|left|said|got|made|lost|sold|bought|broke|gave|found|put|ran) /.test(w))) return false;
  // "What if I want to do it myself?", "what about people who pay by check?": he thinks out loud about himself or asks about a kind of people, nothing goes wrong in it
  if (/^(?:(?:so|and|but|ok(?:ay)?) )*(?:what if (?:i|we|my \w+) (?:already |just |only |still )?(?:want|need|have|like|do|am|are|use|work)\b|what about \w+ (?:who|that|with|from|in)\b)/.test(w) || s.place === 'own' && !idiom && /\bwhat (?:if|happens)\b/.test(w)) return false;
  // "Can it make my workers come on time?", "can my customers see my prices?", "can I send a bill from the car?": a yes or a no is what he wants, and that's can.ts, or she says it
  if (/^(?:(?:so|and|but|ok(?:ay)?) )*(?:can|could|will|would) (?:i|we|it|you|they|he|she|my|the|two|people|somebody|kleegr) /.test(w) && n > 4 && !idiom && s.place !== 'program') return false;
  if (/^(?:(?:so|and|but|ok(?:ay)?) )*how (?:many|much|long|often|far|old)\b/.test(w) && !idiom) return false; // a number he asks for: counts.ts has it, or nobody
  // "who is sick", "who didn't file yet": he wants names, and a scene with somebody else's name in it is no answer. "Nobody can read IT": that's about what he said before
  if (/^(?:who|whose|which)\b/.test(w.replace(START, '')) && n > 2 && !idiom && s.place !== 'owe' && !(s.place === 'night' && by > 1) && !/^who(?:se|'s)? \w+ (?:what|where)\b/.test(w.replace(START, ''))) return false; if (n > 2 && by < 2 && !idiom && /\b(?:it|that|them)$/.test(w) && !/^(?:can|does|could|will) it\b/.test(w)) return false;
  if (s.place === 'owe' && !idiom && /\b(?:pays?|paid|paying)\b/.test(w) && !/\b(?:not|never|nobody|no one|who|late|slow|slowly|owes?|owed|wait|waiting|chase|chasing|half|some|months?|after|until|when|how|want|need|remind|forget|forgets|hard|\w+n't)\b/.test(w)) return false; // "everybody paid": nobody owes him
  if ((s.place === 'night' || s.place === 'talk') && OWN_CALL.test(w) || s.place === 'owe' && OWN_PAY.test(w) || s.place === 'talk' && OWN_WRITE.test(w)) return false; return true;
}
/** "Four hundred kids", "thirty two buildings": he tells how big he is, and a made-up list with 46 on it is no answer to that. */ const MANY = /^(?:(?:we have|i have|about|around|maybe|over|almost) )*(?:\d+|(?:a |one |two |three |four |five |six |seven |eight |nine |ten |twenty |thirty |forty |fifty |sixty )*(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|hundred|hundreds|thousand|dozen))(?: of)? \w+/;
/** Only the thing by its name, or where it is and whether it's ready. A sentence says something ABOUT it: "the card doesn't go through", "he doesn't know that". */
export const namesIt = (words: string): boolean => { const w = plain(words), n = w.split(' ').length; return (n < 3 && !MANY.test(w)) || !MANY.test(w) && !/\b(?:i|we|he|she|they|it|everybody|everyone|somebody|someone|people|if|when|because|(?:everything|nothing|something) (?:is|was)|don't|doesn't|didn't|can't|won't|isn't|wasn't|weren't|hasn't|haven't|aren't|not|never|nobody (?!came\b)|goes|go|does|do)\b/.test(w.replace(/^(?:show me|let me see|i want to see|where(?:'s| is| are)|what about|is(?: it)?|are|how about|do (?:you|i|we) have|what(?:'s| is) (?:with|on))\b/, '').replace(/\b(?:is|are) it\b/, '')); };
/** What of these words nobody has explained yet: `known` are the ones somebody knows. */
/** Words that go with a place and prove nothing by themselves: one SENDS a price, WRITES a message, and a phone STOPS or doesn't. */
const GOES: Partial<Record<Place, RegExp>> = { night: /^(?:hear|hears|stop|stops|busy|back|answering|lines?)$/, talk: /^(?:writes?|wrote|writing|find|read|reads|send|sends|stop|stops|answer|use|uses|back)$/, owe: /^(?:rent|rents|tuition|dues|balance|fees?|money|flow|wait|waiting|chase|chasing|wants?|send|back)$/, bill: /^(?:send|sends|sent|write|writing|sunday|sundays|wife|out)$/, price: /^(?:send|sends|sent|write|writing|list|lists|wait|waiting)$/, paper: /^(?:send|sends|sent|bring|brings|missing|lost|find|back|loans?|files?|deals?|jobs?|cases?)$/, own: /^(?:back|lose|losing|lost|ask|asks)$/, stars: /^(?:bad|good|write|writes|wrote|old)$/, tasks: /^(?:notes?|thought|writes?|listens?)$/, people: /^(?:old|find|lost|save|saved)$/, helper: /^(?:use|uses|writes?|writing|send|talk)$/, day: /^(?:free|late|send|sent|next)$/, stand: /^(?:find|lose|lost|open|check|checking)$/, sick: /^(?:late|again)$/, site: /^(?:old|new)$/, team: /^(?:use|open|read|charge)$/, program: /^(?:use|uses|old)$/ };
/** He needs it, or it goes wrong: then one word of it is enough in a short sentence. "Everybody pays me cash" has nothing wrong in it. */
const WRONG = /\b(?:i (?:need|want|hate|never|can'?t|don'?t|didn'?t)|(?:he|she|they) (?:wants?|needs?|never|don'?t|doesn'?t|didn'?t)|nobody|never|no one|crazy|mess|too (?:many|much)|not|all (?:day|night|week|morning|sunday|the time)|(?:the )?whole (?:day|night|week|morning)|every (?:single )?(?:day|night|week|morning)|again and again)\b/;
export const carries = (words: string, known: (w: string) => boolean = () => false): string[] => plain(words).split(' ').filter((x) => x && !SMALL.has(x) && !/^\d+$/.test(x) && !known(x));
/** What it understood, for the gate: the words of that place, and the ones that go with it. */
export const proves = (words: string, place: Place): Claim => ({ knows: [...provenBy(words, place), ...(place === 'owe' ? [/^who(?: still| else)?\b/i] : [])], also: GOES[place], always: true });
/** What of his words nothing here knows, for the check. */
export const open = (words: string, s: Sensed): string[] => explains(words, s.place).left.filter((x) => !small(x, s.place));

/**
 * He has something against it, he isn't sure, or he only thinks out loud about Kleegr: "too expensive", "my people won't use it", "I'm seventy years old, what do I need this for",
 * "I had such a program and threw it out". Nothing on the glass answers that, a person does, and silence is the worst answer there is. It only opens her mouth, so it may hear
 * one too many. */
const US = "(?:it|this|that|these things|such|one of (?:these|those)|kleegr|you|your|a system|the system|systems?|programs?|software|apps?|computers?|technology|a\\.?i\\.?|robots?|machines?)";
const MINDS = [
  /\btoo (?:\w+ )?(?:expensive|much|small|big|old|young|late|hard|good|risky|new|fancy|cheap|modern|high|busy)\b/, /\b(?:expensive|costs? (?:a lot|too|me)|afford|worth (?:it|the)|waste|cheaper|a fortune|the catch|contract with|locked in|stuck with|get out of it|my money back)\b/,
  /\bnot (?:really )?for (?:me|us|my \w+|people like|somebody like|a small)\b|\b(?:don'?t|do not|didn'?t|never|not) (?:really )?(?:need|believe|trust|like|want) (?:\w+ )?US\b|\bwhat do (?:i|we) need\b|\bwho needs\b|\bwhy (?:would|should|do) (?:i|we)\b/,
  /\b(?:ask|talk (?:to|with)|speak (?:to|with)|show (?:it )?(?:to )?|check with|bring|tell) my (?:\w+ )?(?:partner|wife|husband|brother|father|son|boss|accountant|uncle|cousin|office|manager)\b|\bmy (?:partner|wife|husband|brother|father|son|boss) (?:has to|decides|makes the|will|would|won'?t|says|thinks|doesn'?t)\b/,
  /\b(?:think (?:about it|it over)|have to think|come back (?:later|to you|with)|another time|some other time|next year|after (?:the show|pesach|sukkos|yom ?tov|the season)|not (?:now|today|yet|ready|interested|sure)|maybe later|we'?ll see|let me see first)\b/,
  /\bmy (?:\w+ )?(?:people|workers|guys|men|staff|wife|secretary|office|customers?|clients|father|partner|drivers?|girls|ladies|super|team) (?:will |would |can |could |are |is |do |does )?(?:never|won'?t|don'?t|doesn'?t|can'?t|couldn'?t|wouldn'?t|not|hates?|too|barely|only (?:know|want|use)|will never)\b/,
  /\b(?:trust|scared|afraid|worried|nervous|risky|crash\w*|goes down|breaks? down|make mistakes?|makes? a mistake|something wrong|the wrong (?:person|one|people)|steal|hack\w*|safe|private|if (?:the )?internet|no internet|power goes)\b/,
  /\b(?:had|have|tried|bought|used|paid for|threw (?:it )?(?:out|away)|gave up|cancelled)\b.{0,30}\b(?:such|another|a|one|two|three|this|that) (?:\w+ )?(?:program|system|software|app|thing|one)\b|\b(?:already|before) (?:had|have|tried|use)\b|\bnobody (?:used|uses|touched) it\b/,
  /\b(?:without (?:it|this|that|a system|a computer)|the old way|old.?fashioned|(?:fine|good|happy) (?:like this|the way it is|without|as it is)|works (?:fine )?for (?:me|us)|always (?:did|worked)|for (?:\w+ )?(?:thirty|twenty|forty|ten|fifteen|\d+) years|(?:thirty|twenty|forty|fifty|sixty|seventy|\d+) years (?:old|i|we)|manage(?:d)? (?:fine|without|until))\b/,
  /\b(?:not (?:a |so |very |that )?(?:good with|technical|computer)|computers?|technolog\w+|robots?|machines? (?:talk|answer|call)\w*|a machine|a\.?i\.? (?:is|will|can|talk)|(?:real|live) person|replace)\b/, /\b(?:does|do|will|would|can|is|are) US\b/,
].map((r) => new RegExp(r.source.replace(/US/g, US)));
export const minds = (words: string): boolean => { const w = plain(words); return MINDS.some((r) => r.test(w)); };

/** The words a line knows, out of its own pattern: "cancel\w*" is cancel, cancels, cancelled. */
const KNOWS = new Map<RegExp, string[]>();
const knows = (x: RegExp) => { let l = KNOWS.get(x); if (!l) KNOWS.set(x, l = [...new Set(x.source.replace(/\\[a-z][*+?]?/gi, ' ').replace(/ \?/g, '').replace(/['?]/g, '').split(/[^a-z]+/i).filter((y) => y.length > 2))]); return l; };
const same = (a: string, b: string) => a === b || (Math.min(a.length, b.length) > 2 && Math.abs(a.length - b.length) < 4 && (a.startsWith(b) || b.startsWith(a)));
/** Who comes to him, whatever his trade calls them. */
export const THEY = 'customers?|clients?|tenants?|patients?|parents?|students?|borrowers?|donors?|brides?|couples?|famil(?:y|ies)|members?|guests?|buyers?|sellers?|landlords?|shoppers?';
/** What of his words that pattern doesn't use: `also` are the ones that go along with it. Nothing left: the whole sentence is about it ("What if ...?", "How do I ...?"). */
export const unused = (words: string, x: RegExp, also: (w: string) => boolean = () => false): string[] => { const l = knows(x); return carries(words, (y) => also(y) || l.some((z) => same(y.replace(/'/g, ''), z))); };

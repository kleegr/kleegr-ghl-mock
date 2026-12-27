/**
 * The voice on a visit (lane 6). HE steers (Chaim, Dec 25): a story is something she may offer, whatever he says goes first, and nothing goes on by itself. The pieces, their order and their words are lane 7's (index.ts, troubles.ts); in here is the talking around it: it says what comes
 * before it comes, waits until it's said, hears what he means with his answer, lets him call his own office, and closes. While nobody talks (the sound is off, or no
 * microphone) it does nothing at all, and the fingers go their way (touch.ts).
 * The talk itself stays free: a real question goes to the voice, something else he wants to see to the brain, as always. Then it goes on from there.
 */
import { one } from '@/one';
import { thinks } from '@/assistant/kind';
import { num } from '@/assistant/num';
import type { Args } from '@/assistant/types';
import { saysBusiness, signs, tradeAsk, tradeFrom, tradeOf } from '@/assistant/ready';
import { nowIndustry } from '@/store/industry';
import { industryOf } from '@/data/industries';
import { spoken } from '@/assistant/time';
import { early, employs, front, goesOn as rest_, hangs, others } from './early';
import type { Lead, Talk } from '@/assistant/talk';
import { canvas, LINE, useCanvas, nav } from '@/canvas/state';
import { picked } from '@/canvas/Canvas';
import { troubleFor, troublesOf, WANTS, type Piece, type Want } from '@/data/industries/troubles';
import { useFrame } from '@/frame/parts';
import { closing } from '@/modules/close';
import { useClose } from '@/modules/close/state';
import { useCall } from '@/people/call';
import { everybodyStops } from '@/people/live';
import { useStore } from '@/store/useStore';
import { Lines } from './lines';
import { answer, asked, before, comes, coming, keyOf, left, means, mind, next, NOT_NOW as NOTNOW, shows, WRONG, wow, type Next, type Question } from './offers';
import { meets, type Meets } from './meets';
import { pace } from './pace';
import { stand, walk } from './walk';
import { page, type Page } from './walk.pages';
import { called } from './called';
import { shows as comesUp, useView } from '@/director/view';
import { forBoss, forList } from './boss';
import { can } from './can';
import { counts } from './counts';
import { told, wishes, type Wish } from './wishes';
import { team, TEAM } from './walk.asks';
import { manner } from './best';
import { does, mayBe } from './does';
import { what } from './what';
import { how, lightUp, type How } from './how';
import { stage } from '@/shows/stage';
import { asksTeam } from '@/agents/demo/team';
import { visitor } from '@/agents';
import { them } from '@/parts/these';
import { aside, asksHow, asksWhat, EASY, HOW, lost, plainly } from './calm';
import { idea } from '@/low/idea';
import { senses, type Sensed } from './senses';
import { carries, isAsked, minds, namesIt, refused, whole, proves } from './whole';
import { whose, WHOSE } from './whose';
import { leans } from './leans';
import { finds } from './finds';
import { newsOf, type News } from './news';
import { goesOn, left as open_, names, names_, type Claim } from './gate';
import { AROUND, asVerb, orderLeft } from './orders';
import { last } from '@/tools/which';
import { customer, standsWith, whereIs, type Where } from './where';
import { english } from './yiddish';
import { bestOf } from './best';
import { connects, CONNECTS, places, type Place } from './walk.hears';
import { stepsIn, todayIn } from './walk.hard';
import { BUSINESS, GROUPS, touch, TYPE, which, WRITE, writes } from './touch';
import { useVisit, visit, type At, type Says } from './index';
import { place } from '@/assistant/hands/screen';
import { putRight } from '@/agents/profile/right';
import { backTo, friends } from '@/agents/profile/two';

const S = useStore.getState, now = () => performance.now(), DEMO = 'Free demo', ELSE = 'Something else';
/** No, and it isn't an answer to a question: he doesn't want this. */
const NOT = /^(?:(?:no|nope|nah|please|ok(?:ay)?|wait|hold on)[,.! ]+)*(?:(?:i )?(?:don'?t|do not) (?:want|need|like|care|show|do|send|text|call|touch)\b|not (?:that|this|now|interested|for me|what i)\b|(?:skip|forget|leave|stop|drop|enough|never ?mind|something else)\b)|\b(?:i )?(?:don'?t|do not) (?:want|need|like|care about) (?:this|that|it|these|those|any of|to see)\b|\bnot interested\b|\bthat'?s not (?:it|what)\b/i;
/** An order, not a wish: "get me one of my customers and write him a price". */
const ORDER = /^(?:(?:please|can you|could you|now|okay|and|just)[ ,]+)*(?:get me|show|give|write|send|make|move|add|put|text|call|book|delete|create|open|find|turn|close|cancel|take)\b/i;
/** Under the end. */ const MORE = 'Show me more';
/** "So?", "and then?", "show me", "do something": he waits for the next thing. */
/** He steers only when his whole sentence is about it: "A driver didn't show and I have boxes" isn't "show me more", and "I go back and forth all day" isn't "back" (CHECK MIND, Dec 25). */
const STEER = /^(?:shows?|showing|next|others?|another|fast\w*|quick\w*|slow\w*|hurry|speed|before|stop|wait|pause|enough|close|clear|empty|screen|again|start|over|begin\w*|page|continue|keep|skip|idea|top|undo|previous|finish|hold|play|run|button|else|kleegr|picture|video|louder|quiet|talk\w*|bigger|smaller|veiter|vaiter|weiter|different|industr\w+|trade|move|moment|second|sec)$/;
/** He tells something: "a driver didn't show", "I never get to show it". "I want", "I need" and "I'd like" ask for something. */
const tells_ = (w: string): boolean => /^\W*(?:(?:and|but|so) )?(?:i|we|he|she|they|my \w+|the \w+|a \w+|it|nobody|everybody|somebody)(?:'s|'re|'m)? (?!(?:want|wanna|need|would|'?d|said|have to (?:go|see))\b)\w+/i.test(w);
const steers = (w: string): boolean => w.split(/\s+/).length < 4 || (!carries(w, (x) => STEER.test(x)).length && !tells_(w));
/** "Paid is paid", "a deal is a deal": said, and nothing in it to do. */
const SAME = /^\W*(?:(?:and|but|so|nu|look|listen)[, ]+)*(?:a |the |my )?(\w+)(?:'s| is| are|, that's) (?:a |the |my )?\1\W*$/i;
const NEXT = /^(?:(?:ok(?:ay)?|well|and|yes|yeah|no|please|just)[,. ]+)*(?:go on|go ahead|go for it|continue|keep going|so+|nu+|and|and then|then what|and now|now what|so what now|show me|let me see|let'?s see|show me (?:something|what (?:it|you|he|this|kleegr) (?:can do|does|got|has|have))|do something|you (?:tell|show) me|i don'?t know (?:what to (?:ask|say|do|press)|where to start)|what(?:'?s| is) (?:good|new|interesting) here|what should i (?:ask|press|say)|what can i (?:ask|see|do)(?: here)?|surprise me|give me an example|like what|for example|try me)[.!? ]*$/i;
/** "How much is ..." is a question for the voice. */ const asksPrice = (w: string) => /\bhow much (?:is|does|do you|would|are)\b/i.test(w);
/** He has no time: no question first, the best one at once. */
const HURRY = /\b(quick(ly)?|hurry|one minute|a minute|a second|no time|the best( thing)?|have to run)\b/i;
/** Her question offers something: then a bare "no" means no to it. */
const OFFERS = /^(?:should|shall|want|do you want|would you|can i|may i|go ahead)\b/i;
/** When the private words don't have one for it yet. */
const SAYS: Record<string, string[]> = { sys: ['Hi! What\'s your business?'], guest: ['Tell me your business, and I show you yours.', 'What do you do?'], 'walk.demo': ['Book a free demo, and we build yours.'], 'walk.over': ['Touch anything you like, or ask me to show you.'], 'no.ok': ['Okay. What do you want to see?', 'Sure. What then?', 'Okay, not that. What would help you?'], 'no.two': [WRONG, 'Okay. I\'m here. Just say it.'], 'no.one': ['Okay. What do you want to see?', 'Sure. What would help you?'], bye: ['No problem. The code\'s up there when you want it.'], leave: ['Before you go: book your free demo today, and get a two hundred fifty dollar Kleegr credit.'], thanks: ['My pleasure. The code\'s up there, it\'s yours.'], looks: ['Sure. The screen\'s yours, touch what you want.'], 'looks.empty': ['Sure. Touch one, or just tell me.'], polite: ['Be honest. Which one is really your problem?'], warm: ['Book a free demo, and we build yours.'], 'what.is': ['It runs your business: customers, calls, jobs, money. What do you do?'], best: ['Sure. What\'s your business?'], okay: ['Okay.', 'Sure.', 'No problem.'], 'its.back': ['Everything\'s back where it was.'], 'phone.offer': ['Want to see what happens when your phone rings?'], 'his.else': ['Just say what you want to see next.', 'Touch anything you like.'], 'steer.slower': ['Okay. One at a time.'], 'steer.empty': ['All gone. What do you want to see?'], 'steer.other': ["Sure. What's that business?"], 'steer.again': ['From the beginning. What do you want?'], 'steer.back': ['Okay, back.'], 'demo.more': ['Sure. What else do you want to see?'] };
/** An idea leads, and there she asks nothing. */ const ASKLESS: Record<string, string> = { 'steer.empty': 'All gone.', 'steer.other': 'Sure. Just say what you do.', 'steer.again': 'From the beginning.', 'no.ok': 'Okay.', 'no.one': 'Okay.', 'no.two': 'Okay.', 'demo.more': 'Sure.', still: '' };
/** One line for each way he steers, or none: it happens in the same second, he sees it. */
const WAYS: Record<string, string> = { slower: 'steer.slower', empty: 'steer.empty', other: 'steer.other', again: 'steer.again' };
const YES = /^(ok(ay)?|yes|yeah|yep|yup|yah?|avad(e|a)|shoin|gut|zicher|sure|alright|go( ahead| on| for it)?|please|show me|let'?s (see|go)|do (it|that)|why not|mhm|uh huh|wow|nice|cool|ha+)\b/i, NO = /^(no|nope|nah|not (really|now|yet))\b/i;
/** Nothing but a yes: "Sure, go ahead", "yeah, let me see that". But "show me tomorrow" and "okay, who owes me money?" are something he wants, and never a yes to what she offered. */
const SMALLYES = new Set("ok okay yes yeah yep yup ya yah sure alright all right fine great good perfect cool nice wow ha haha absolutely definitely course of go ahead on for it please show me let lets let's see do that this it's why not mhm uh huh i i'd want would like to love a the try nu shoin gut avade avada zicher yah now them her him one ask text both too man thanks thank you is be hear call write send can we just so then well what how looks work works".split(' '));
const sure = (w: string) => { const l = w.toLowerCase().replace(/[^a-z' ]+/g, ' ').split(/\s+/).filter(Boolean); return l.length > 0 && l.length < 9 && l.every((x) => SMALLYES.has(x)) && !NO.test(w) && !/\?\s*$/.test(w) && (YES.test(w) || /\b(yes|yeah|sure|okay|please|go ahead|do it|show me|let me|i want|try|nu)\b/i.test(w) || /^(ask|text|call|write|send) /i.test(w)); };
const ASKS = /\?\s*$|^(what|how|does|do you|can (it|you|i)|is (it|this|that)|are you|why|who|where|when|will it)\b/i, MANY = /\b(\d{1,3}|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|a hundred|a dozen)\b|\b(nobody|none|zero|many|lots?|plenty|always|all the time|every (day|week|month)|some|a few|a couple)\b/i;
/** What a man calls himself, and that's how she says it back. Kitchens and basements: a contractor. */
const CALLS = /\b(contractor|builder|plumber|electrician|handyman|landlord|property manager|realtor|lawyer|attorney|accountant|bookkeeper|dentist|doctor|mechanic|garage|restaurant|pizza|catering|insurance|mortgages?|staffing|plumbing|heating|clothing store|shoe store|wigs?)\b/i;
const HIS: Record<string, string> = { construction: 'Contractor', 'solo-contractor': 'Contractor' }, cap = (x: string) => x && x[0].toUpperCase() + x.slice(1);
/** He wants something done or shown: then the working brain gets it, with all its hands. Everything else he says in the middle of a visit is a remark, and the story goes on. */
const WISH = /^(ok(ay)?,? |so |and |now |please )*(show|open|go|take|make|change|add|send|write|delete|move|build|put|give|find|text|email|call|book|connect|switch|turn)\b|\b(show me|let me see|i(?:'d| would)? (?:want|like) to see|can (?:you|it|we|i) |could (?:you|it) |what about|how about|what if|i want (?:it|this|you|a|an) )/i, WORK = /\b(i do|we do|i have a|i run|i own|we have a|i'?m an? )\b/i;
const asksIt = (w: string) => w.split(/(?<=[.!?])\s+/).some((x) => ASKS.test(x)), plain = (w: string) => w.replace(/^[\s.,!?;:]+/, '').trim();
const HOME = /\b(free )?demo\b|\bsign me up\b|^\W*(?:(?:ok(?:ay)?|yes|so|and|please|nu)[, ]+)*sign up\b|\b(?:want|like|ready|how (?:do|can) i|let me|can i|to) (?:to )?sign up\b|how (?:do|can) (?:i|we) (?:start|buy|get (?:it|this|that|one|started|kleegr|the|such|in)\b|get[?.! ]*$)|i('ll| want to)? take it|where do i sign up|i want this\b/i, TROUBLE = /\b(never|nobody|no one|don'?t|doesn'?t|won'?t|can'?t|disappear|ghost|los(e|ing)|late|hate|forget|chas(e|ing)|headache|crazy|mess)\b/i;
const WANT: Record<Want, RegExp> = { more: /customers?\b|clients?\b|leads|more (work|jobs|business|calls)|\bgrow\b|sell more|losing|disappear|ghost|never (call|get|hear)|call(ed)? (me )?back/i, paid: /\bpa(id|y|ys|ying|yments?)\b|\bowes?\b|\bmoney\b|invoice|\bbills?\b|collect|chas(e|ing)|\bextras?\b/i, less: /headache|mess|control|organi[sz]ed|crazy|show up|no.?shows?|\bsubs?\b|\bcrew\b|my (guys|men|workers)|schedul|all day|tells me/i };
/** Words that say nothing about which pick he means. */
const SMALL = new Set('a an the it its that this them they her his him he she my me i to of on in for out up all one like have just please with and or is are be do go'.split(' '));
const bag = (t: string) => t.toLowerCase().replace(/[^a-z0-9$ ]/g, ' ').split(/\s+/).filter((w) => w && !SMALL.has(w));
/** "Say this is Diane Coleman. She wants her attic done." The first line of a story that begins with its second piece. */
const leadsIn = (trade: string, story: string) => { const t = troublesOf(trade), f = [...(t?.three ?? []), ...(t?.more ?? [])].find((x) => x.key === story)?.pieces[0]?.first ?? ''; return f.split(/\s+/).length > 4 ? f : ''; };
/** "I have a mortgage company" stands already, and he goes on "with six loan officers": they're built while he's still speaking. */
early.hears.push((w) => walk.at.on && team(w));
/** want, business: the empty screen asks · story: the pieces · phone: he may call himself · close · form: he signs up · his: he said what he wants, and that's what counts · free: nobody leads */
type Now = 'off' | /** His Kleegr stands there, and it's shown to him, place by place (walk.ts). */ 'walk' | 'want' | 'business' | 'story' | 'phone' | 'call' | 'close' | 'form' | 'his' | 'free';

/** He talks about what he does himself. */
/** He's asked what his business is. */
const WHATDO = /\bwhat (?:do you do|(?:kind|type|sort|line)\b|(?:business|trade)\b)|\bwhat(?:'s| is) (?:your|the) (?:business|trade|work)|\b(?:which|another|other) business\b/i;
const CLAIMS = /^(?:(?:i|we)(?:'m| am|'re| are) (?:an? |in (?:the )?|plumbers|electricians|contractors)|(?:i|we) (?:do|run|own|sell|fix|repair|build|make|rent|clean|install|teach|deliver|cater|print|import|bake|cook|sharpen|sew|paint|design|translate|haul|tow|wash|photograph|film|weld|engrave|frame|pave|plant|exterminate|inspect|appraise|train|tutor|groom|supply|distribute|export|lease|manufacture|produce|assemble|upholster|restore|refinish|decorate|service|wholesale|embroider|laminate|bind|knit|carve|(?:have|got|opened|manage) (?:an? |my |our |the )?|work (?:in|as|with) )\b|(?:it'?s|this is) (?:an? |my |our )|(?:my|our) (?:business|company|store|office|shop)\b|(?:i|we)(?:'m| am|'re| are) (?:the )?(?:managers?|owners?|directors?) of\b)/i;
/** "Yanky, take a picture", "Moishe, come here": that's to the one beside him. */
const BESIDE = /^(?:(?:hey|nu|wait|oh)[, ]+)?(?!Kleegr\b)\p{Lu}[\p{L}'-]+,? (?:come|look|take a|see this|see that|hold|bring|wait|listen|sit|hear|give me|did you|you (?:see|hear|want|know|should))\b|\bwhat'?s my name\b/u;
/** So he makes something, or it's a place: then a business nobody prepared may come out of it. "I have an idea" makes none. */
const MAKES = /^(?:i|we) (?:do|run|own|sell|fix|repair|build|make|rent|clean|install|teach|deliver|cater|print|import|bake|cook|sharpen|sew|paint|design|translate|haul|tow|wash|photograph|film|weld|engrave|frame|pave|plant|exterminate|inspect|appraise|train|tutor|groom|supply|distribute|export|lease|manufacture|produce|assemble|upholster|restore|refinish|decorate|service|wholesale|embroider|laminate|bind|knit|carve) (?!it\b|that\b|this\b|not\b|everything\b|nothing\b|all\b|too\b|so\b|my\b|myself\b|me\b|mistakes?\b|money\b|sense\b|sure\b|calls\b)|\b(?:store|shop|business|company|factory|office|practice|warehouse|agency|school|farm|studio|bakery|clinic|salon|service|firm|wholesale)\b/i;
/** What an idea under the desktop gives her when it leads itself (follows). */
export interface Follow { /** He said what he does: his trade, and how he calls himself. */ business: (key: string, word: string) => void; /** "More", "next", "what else?". false: the idea has nothing for that. */ more?: () => boolean | void; /** What he needs, understood out of a half sentence: the idea shows it itself (true), or it happens above. */ needs?: (place: Place, words: string) => boolean; /** His words first. true: the idea did it itself. */ hears?: (words: string) => boolean; /** An order or a page that isn't the idea's: what the idea was in the middle of ends. */ other?: () => void; /** When it did something last that "take that back" can take back (performance.now()). His own order after it goes back first. */ did?: () => number }
/** A question about what is: it's answered with the real page, whatever the idea would do about it. */
/** He wants to see something, and what goes along with that. */
const SHOWS = /\b(?:tell (?:me|us) about|show(?:s|ing)?(?: me| us)?|see|open(?: up)?|go(?: over)? to|take me to|bring(?: me| up)?|pull up|look(?:ing)?(?: at| like)?|give me|let me|let's|want|need|would like|like|can (?:i|you|we)|could (?:i|you|we)|what about|how about|what is|what's|where is|where are|where's|do you (?:guys )?(?:have|do|make)|you have|is there|does (?:it|kleegr)|where do i)\b/i;
/** He wants a yes or a no, and no page. */
const YESNO = /^\W*(?:(?:and|so|but|ok(?:ay)?|now)[, ]+)*(?:is|are|was|were|does|did|has|have (?:i|we|they)) (?!there\b|it all\b)/i;
/** What people in his trade are called, and the trade itself: "a mortgage broker with six loan officers". */
const TRADES_ = (): RegExp[] => { const l = `${nowIndustry()?.label ?? ''} ${Object.values(HIS).join(' ')}`.toLowerCase().match(/[a-z]{4,}/g) ?? []; return [new RegExp(`\\b(?:${[...new Set(l)].join('|')})s?\\b`, 'i'), CALLS]; };
const NEWBIZ = /\b(?:business|company|store|shop|for a living|factory|office)\b|^\W*(?:no|not|actually|i also|we also|my other)\b|\bi (?:don'?t|do not) (?:do|have|sell|fix)\b/i;
const FACT = /^(?:(?:and|so|ok(?:ay)?|now|nu|hey|tell me|show me|let me see|i want to (?:see|know))[, ]+)*(?:who|whom|who's|which|how (?:much|many))\b/i;
/** He wants the last thing undone. "No, put them back" too: until Dec 25, 7 PM that opened a page called "Put in". */
const UNDO = /^(?:(?:no+|nope|nah|wait|stop|ok(?:ay)?|so|please|actually|oops|sorry|hey)[,.! ]+)*(?:(?:take|put|bring|move|get|turn) (?:it|that|this|them|those|everything|everybody|it all|that all|them all|all of (?:it|them|that)|the last one) back|undo(?: (?:it|that|this|them|everything|the last one))?)(?: (?:please|again|now))*[.! ]*$/i;
/** "An office for mortgages" is a mortgage office. */ const kindIn = (said: string) => tradeOf(said) ?? tradeOf(said.replace(/\b(office|company|business|agency|firm|shop|store) for (?!sales?\b|people\b|kids\b|years?\b|others\b)((?:\w+ )?\w+(?:ing|s))\b/i, '$2 $1'));
/** "Show me my calendar", and not one word more. */ const PAGE = /^\W*(?:(?:ok(?:ay)?|so|and|now|please|yeah|yes|hey)[, ]+)*(?:(?:can|could|would) (?:you|i) (?:please )?)?(?:show (?:me|us)|open(?: up)?|let (?:me|us) see|let'?s see|see|go to|pull up|take me to|bring up|i(?:'d like to| want to|'d love to| need to) see)\s+(?:(?:all(?: of)?|the|my|our)\s+)*([a-z][a-z' -]{2,28}?)(?:\s+(?:page|screen|tab|please|now|again))*[.!? ]*$/i;
export class Leads implements Lead {
  now_: Now = 'off'; log: (what: string, data?: unknown) => void = () => undefined; /** 1 = as at the booth. A test makes it faster. */ pace = 1; /** The link by text is switched on in the real Kleegr. */ sends = false;
  private talk: Talk; private picks: string[] = []; private want: Want | '' = ''; private his = ''; private trade = ''; private here: Record<string, unknown> | undefined; private kept = ''; private no = 0; private first = true; private get ways() { return this.sends ? ['Text me', 'Right here', 'Scan'] : ['Right here', 'Scan', ELSE]; } /** words that were handed over already, and words that were no answer */ private over = ''; private heardIt = ''; /** since when the voice may talk by itself, because he asked something */ private own = 0; private takenAt = -1e9; private hi = ''; private saying = false; private hushed = false; private calm = 0; private when = ''; private later = '';
  private turn = 0; private held = false; private stir = 0; private asked = 0; private nudged = 0; private left = 0; private clock: ReturnType<typeof setInterval> | undefined; private hush: ReturnType<typeof setTimeout> | undefined;
  /** The form came up in the middle of the walk. */ private mid = false;
  private got = ''; private saidAt = 0; private all = ''; private used = ''; private words = ''; private wordsAt = -1e9; private taken = ''; private id: string | null = null; private finger = false; private began = 0;

  constructor(talk: Talk) {
    this.talk = talk; this.hands(); talk.work.ran = (n_, a) => { const w = String(a.who ?? a.for ?? (/^contact\.add$/.test(String((n_ as unknown as { name?: string })?.name ?? n_)) ? a.name : '') ?? '').trim(); if (/^\p{Lu}/u.test(w) && w.split(/\s+/).length < 4) { const c = customer(w)?.id; if (c) { this.shown = c; if (this.talk.thinks) this.whom = c; } } }; /* "her" is the one the last order was for */ talk.typed = (w) => (this.led ? this.writes_(w) : touch.business(w));      // also when only the finger leads
    useCall.subscribe((s, was) => { if (this.now_ === 'call' && was.call && was.call.state !== 'over' && (!s.call || s.call.state === 'over')) void this.hungUp(); });
    // his own finger on the offer: he fills it in now, so she's quiet. And when he closes it again, the three ways stand there as before
    useClose.subscribe((s, was) => { if (this.now_ === 'close' && s.step !== was.step && (s.step === 'who' || s.step === 'about' || s.step === 'when')) { this.begins('form'); this.offered = true; } });
    // he opened it himself in the middle of the walk (the three dots): the walk waits, or its next page would close it on him. Closed again, it's where it was
    useFrame.subscribe((s, was) => { if (!was.signs && s.signs && (this.now_ === 'walk' || this.now_ === 'his')) { this.stops(); this.begins('form'); this.mid = true; return; } if (was.signs && !s.signs && this.now_ === 'form') { if (this.mid) { this.mid = false; this.begins('his'); this.nudged = 1; this.ask('', this.more()); return; } this.begins('close'); this.ask('', this.ways); } });
    // the picks as they stand, whoever put them there
    useVisit.subscribe((v, was) => { if (this.on && was.busy && !v.busy && this.later) { const l = this.later; this.later = ''; setTimeout(() => this.go(l), 60); } });
  }
  /** What he said no to, in her words, and what kind of thing it was. It never comes again. */ private no_: string[] = [];
  /** What she offered him just now, and what happens after his yes. */ private deal: { q: string; yes: string; run: () => Promise<unknown>; key?: string } | null = null; private line_: Promise<unknown> = Promise.resolve(); private open_ = '';
  /** Her question about him that stands open (offers.ts). */ private to: Question | null = null;
  get on() { return this.now_ !== 'off'; }
  /** Somebody pressed or talked since it was empty. */
  get begun() { return !this.first || this.now_ !== 'want' || visit.at().trouble !== ''; }
  private voice() { return this.talk.line.on; }
  /** What the walk does for him are real orders, by voice and by finger the same. */
  private hands() { walk.use({ knows: (n) => this.talk.work.commands.has(n), run: async (n, a) => { const r = await this.talk.work.run(n, a, this.stopper.signal); if (r.did) this.talk.memory.turns.push({ who: 'screen', text: `shown to him: ${r.did.slice(0, 220)}` }); this.log('does', `${n}: ${r.did || r.say}`); return r; } }); }
  /** The empty screen, for whoever comes next. */
  begin() { stage.voice({ say: (t) => this.speak(t, this.turn) }); walk.end(); this.hands(); this.reset(); this.now_ = 'want'; touch.on(() => { if (this.voice()) void this.close(); else closing.open(); }); touch.empty(); this.asksFirst(); picked.on = (say) => this.press(say); visit.voice(this.says, true); clearInterval(this.clock); this.clock = setInterval(() => this.tick(), 200); }
  end() { this.reset(); this.now_ = 'off'; visit.voice(); touch.off(); clearInterval(this.clock); useCanvas.setState({ voice: false }); }
  private reset() { leans.forget(); this.real = now(); this.told = this.dullSaid = ''; this.turn++; this.moves_(); clearTimeout(this.hush); mind.clear(); Object.assign(this, { no_: [], said_no: false, pages_: [], sounds: undefined, whom: undefined, shown: undefined, man: '', knew: '', deal: null, to: null, open_: '', line_: Promise.resolve(), picks: [], want: '', his: '', trade: '', here: undefined, kept: '', no: 0, first: true, when: '', word: '', offered: false, later: '', held: false, finger: false, got: '', all: '', used: '', words: '', taken: '', over: '', heardIt: '', breath: '', front_: '', since: null, own: 0, saying: false, id: null, nudged: 0, asked: 0, stir: now(), began: 0, voiced: false, warm: 0, demos: 0, twice: false, dull: 0, guest: false, round: 0, stopped: false, hasty: false, orders: false, alone: 0, said_: {} }); }
  /** Nothing stands there: then her question is what's written big, never the first line of an empty screen (CHECK 365). */
  private big(q: string) { return useCanvas.getState().stands.length ? '' : q; }
  private ask(line: string, picks: string[], /** Her question, written over the answers: in a loud hall he reads it. */ says = '') { if (this.led && this.now_ !== 'close' && this.now_ !== 'form') { line = says = ''; picks = []; } this.picks = picks; canvas.ask(line, picks, picks.length ? says : ''); }
  /** The first question, with the four kinds of business he can press. */
  private asksFirst() { this.here = GROUPS; this.ask(LINE, Object.keys(GROUPS), LINE); }
  /** What can be picked right now. */
  private get open(): string[] { return this.now_ === 'story' ? visit.at().picks : this.now_ === 'his' || this.now_ === 'walk' ? useCanvas.getState().picks : this.picks; }

  // ── what he does ──
  /** One of the big words under his finger. It counts at once, always. The first one opens the line too, and the voice joins where he is by then; no voice comes, then it simply goes on by finger. */
  press(say: string) {
    if (this.led && this.now_ !== 'close' && this.now_ !== 'form') { this.stir = now(); if (say === DEMO) void this.close(); return; }
    this.alone = 0; this.moves_(); this.stir = now(); this.held = false; this.log('presses', say); if (this.voice()) { this.talk.line.know(`He pressed "${say}" on the screen.`); this.go(say); return; }
    this.line_opens(() => this.joins(say)); void touch.press(say);
  }
  /** The very first press opens the line too. `then`: the voice is there. */
  private line_opens(then: () => void) { if (!this.first || this.now_ !== 'want') return; this.first = false; const my = this.turn, comes = this.talk.start().then(() => { if (my === this.turn && this.voice()) then(); }); this.opens = Promise.race([comes, new Promise<void>((r) => setTimeout(r, 3500))]); void this.opens.then(() => { this.opens = null; }); }
  // ── what stands under the desktop leads, and not she (src/low, demo-system/FOUR.md) ──
  /** The idea that stands there and leads. */ private led: Follow | null = null; private calls_ = false; private readonly fingers = () => { this.stir = this.real = now(); };
  /** The last time something was really his while an idea leads: a finger, something that happened on his word. A word alone isn't: in a loud hall it always hears one, and the talk of somebody who left never ended. */ private real = 0; private toldAt = 0;
  /** The quiet brain, the same for every idea: she never asks, shows nothing by herself and has no answers to press. He says his business: only `business`. "More", "next": `more`. His own words
   * go to `hears` first (true: the idea did it). Everything else is an order or a page, and it happens. "I don't understand": one plain sentence, nothing changes. null: she leads again. */
  follows(f: Follow | null) { this.led = f; manner.set({ goes: !f, speaks: f ? 'answers' : 'all' }); removeEventListener('pointerdown', this.fingers, true); if (!f) return; addEventListener('pointerdown', this.fingers, true); if (!this.voice()) { walk.end(); this.ask('', []); } }
  /** The business he said himself. The one that stands there already is his too: then she says so, once. */ private told = '';
  /** His business, for the idea that leads. */
  private hands_(key: string) {
    if (nowIndustry()?.key !== key) leans.forget();
    this.real = now(); this.told = key; visit.end(); walk.end(); this.his = ''; this.guest = false; this.begins('his'); this.deal = this.to = null; this.nudged = 1;
    if (!this.calls_) { this.calls_ = true; try { this.led!.business(key, this.word); } finally { this.calls_ = false; } } if (nowIndustry()?.key !== key || tradeOf(this.talk.memory.does)?.key !== key) { if (nowIndustry()?.key !== key) this.talk.be(key); else { this.talk.memory.does = nowIndustry()?.label ?? key; this.talk.memory.turns.push({ who: 'screen', text: `done: the whole system is his business now: ${this.talk.memory.does}` }); } } this.asked = now();
  }
  /** He says that it's HIS business: "I'm a plumber", "we sell clothing", "Insurance". "Big screen", "my brother is a plumber" and "I have one bookkeeper" are nobody's, and make nothing. */
  private claims_(w: string, words: string, id: string | null): boolean {
    // nothing stands there yet: what he does, said his own way (does.ts). Not sure which trade it is: the thinking part makes it out of his words
    if ((!this.trade || this.trade === 'any') && !nowIndustry()) { const d = does(w), t = d && !ORDER.test(d.said) && !NOT.test(d.said) && !(minds(d.said) && d.list) ? kindIn(d.said)?.key : ''; if (t) { this.took(words, id); this.log('his business', d!.said); this.trade = t; this.word = cap(d!.said.match(CALLS)?.[0].toLowerCase() ?? HIS[t] ?? ''); this.into(); return true; } }
    for (const c of [w, ...w.split(/(?<=[.!?;])\s+|,\s+/)].map((x) => x.trim().replace(/^(?:(?:so|well|no|actually|hi|hello|yeah|yes|and|but|look|listen|okay|ok|um+|uh+)[, ]+)+/i, ''))) {
      if (!c || asksIt(c) || NOT.test(c) || others(c) || (ORDER.test(c) && !WORK.test(c))) continue; const n = c.split(/\s+/).length, t = tradeOf(c)?.key, his = CLAIMS.test(c) || (!!t && /^(?:we|i) (?:also )?(?:distribut|import|export|manufactur|suppl|ship|wholesal|produc|lend|develop|build)\w*\b/i.test(c));
      // one or two words with a trade in them say his own only when there's nothing else in them: "tell the lawyer" and "not the plumber" made his Kleegr a law office. And a known business gives way only to another one he plainly names
      if (!his && (asVerb(c) || goesOn(c) || /\b(?:the|this|that|these|those|his|her|their|not)\b/i.test(c))) continue; const known = !!this.led && !!this.trade && this.trade !== 'any'; if (known && (!t || (!his && open_(c, { knows: [CALLS], also: new RegExp(`^(?:${(industryOf(t)?.label.toLowerCase().match(/[a-z]{3,}/g) ?? ['x']).join('|')}|business|company|store|shop|office|firm|work)s?$`) }).length))) continue;
      const k = t && (his || n < 4) ? t : !t && this.trade && /^(?:i|we) (?:make|do|have|got|work)\b/i.test(c) && (this.sense(c)?.sure ?? 0) >= 1.6 ? '' : !t && his && n < 14 && MAKES.test(c) && saysBusiness(c) && !TROUBLE.test(c) && !pace.hears(c) && !wishes(c) && !page(c) && !meets(c) ? tradeFrom(c).key : ''; if (!k) continue; const all = w.split(/\s+/).length; if (this.trade && k === (nowIndustry()?.key ?? '') && (all > n + 2 || n > 6 || (!his && this.told === k))) return false; /* "I have three stores and I don't know what each one made": he says something about it */ if (this.trade && !NEWBIZ.test(w) && (!t || n > 6 || (!his && !!finds(c)))) continue; /* his business is known: "we make a dinner every year" is no other one */
      this.took(words, id); if (k === (nowIndustry()?.key ?? '')) { if (this.told !== k) { this.told = k; this.plain_(false, `Good, that's you. ${HOW[idea]}`); } return true; } this.log('his business', c); this.trade = k; this.word = cap(c.match(CALLS)?.[0].toLowerCase() ?? HIS[k] ?? ''); this.into(); return true;
    } return false;
  }
  /** The same for a voice that leads the talk by itself (assistant/him.ts): which business he plainly says is his, and whether that's all he said. Nothing happens in here. */
  hisTrade(words: string): { key: string; all: boolean; /** two kinds of business go by that word: this is the likely one, and what would settle it */ ask?: string } | undefined {
    const w = words.replace(/[\u2019`]/g, '\'').trim(), known = !!nowIndustry(), n_ = w.split(/\s+/).length; /* two friends: "ok back to me, the parties" (PLAYED 95) */ const back_ = known && w ? backTo(words) : undefined; if (back_) return { key: back_.trade, all: true }; const his_ = known && w ? friends(words) : undefined; if (his_) return { key: his_.key, all: true }; if (!w || lost(w) || (known && (thinks(w) || /\b(?:too|also|as well)\b/i.test(w)))) return undefined; /* "I have wholesale customers too" is no other business */ /* "not foundations, the whole house": he puts it right, and everything turns around at once (PLAYED 45) */ const right_ = known ? putRight(w, visitor.get().notes.does) : undefined; if (right_) return { key: right_.key, all: true }; const bare = !known || !this.answers_(w); // "who does your books?" "an accountant": that's no other business of his
    if (/\b(?:i|we) (?:want|need|have|got|like) to (?:say (?:yes|ok(?:ay)?)|approve|sign(?: off)?|see (?:it|that|them))\b/i.test(w) || /^\W*(?:an?|any|every|each|when|if)\b.{0,50}\b(?:over|above|more than) (?:\$ ?\d|[\w,]+ (?:hundred |thousand )?dollars)/i.test(w)) return undefined; /* "a return over two hundred dollars, I want to say yes first" is a rule, and no tax office (STRANGER) */
    if (!known) { const d = does(w), t = d && !ORDER.test(d.said) && !NOT.test(d.said) && !(minds(d.said) && d.list) ? kindIn(d.said)?.key : ''; if (t) return { key: t, all: n_ < d!.said.split(/\s+/).length + 4 }; }
    for (const c of [w, ...w.split(/(?<=[.!?;])\s+|,\s+/)].map((x) => x.trim().replace(/^(?:(?:so|well|no|actually|hi|hello|hey|yeah|yes|and|but|look|listen|okay|ok|um+|uh+)[, ]+)+/i, ''))) {
      if (!c || asksIt(c) || NOT.test(c) || others(c) || (ORDER.test(c) && !WORK.test(c))) continue; const n = c.split(/\s+/).length, his = CLAIMS.test(c), t = tradeOf(c)?.key;
      if (!his && (asVerb(c) || goesOn(c) || /\b(?:the|this|that|these|those|his|her|their|not)\b/i.test(c))) continue; if (known && ((!t && !/^(?:i|we)(?:'m| am|'re| are) in\b/i.test(c)) || (!his && !bare) || (!his && open_(c, { knows: [CALLS], also: new RegExp(`^(?:${(industryOf(t)?.label.toLowerCase().match(/[a-z]{3,}/g) ?? ['x']).join('|')}|business|company|store|shop|office|firm|work)s?$`) }).length))) continue;
      const k = t && (his || n < 4) ? t : !t && !known && his && n < 14 && MAKES.test(c) && saysBusiness(c) && !TROUBLE.test(c) && !pace.hears(c) && !wishes(c) && !page(c) && !meets(c) ? tradeFrom(c).key : ''; if (k) return { key: k, all: n_ < n + 3 };
      // "I'm in real estate": he sells houses, or he manages buildings. The likely one stands there at once, and he's asked which
      const a = !t && (known ? /^(?:i|we)(?:'m| am|'re| are) in\b/i.test(c) : his || n < 4) ? tradeAsk(c) : undefined; if (a && (his || !/^Is that /.test(a.question))) return { key: a.key, all: n_ < n + 3, ask: a.question };
    } return undefined;
  }
  /** The voice leads the talk by itself: this one says and asks nothing, shows nothing and never ends a visit. It lends its strict test and what it knows of the screen. */ chats = false;
  /** The thinking part wants to make his Kleegr another business: only when he really said that he does that. */
  mayFit(): boolean { const w = this.last.trim(); if (this.chats && nowIndustry() && this.answers_(w)) return false; return !this.led || (!nowIndustry() ? mayBe(w) : !w) || (!others(w) && !asksIt(w) && !lost(w) && (CLAIMS.test(w) || !!tradeOf(w) || WORK.test(w))); }
  /** He says something: what she was still saying ends. */ private stop_() { if (this.now_ === 'walk' && walk.at.busy) walk.halt(); }
  /** What he says while an idea leads. undefined: like always. */
  private follow(w: string, words: string, id: string | null): boolean | undefined {
    const f = this.led!, way = steers(w) || /\b(?:no|have|got) (?:much |any )?time\b/i.test(w) ? this.way_(w)?.split(' ')[0] : undefined; this.stop_(); if (this.trade !== (nowIndustry()?.key ?? '')) { this.trade = nowIndustry()?.key ?? ''; walk.end(); } if (this.now_ !== 'his' && this.now_ !== 'walk' && this.now_ !== 'close') { this.begins('his'); this.nudged = 1; }
    const un = UNDO.test(w), b = un || (way === 'back' && !pace.left(w)) ? this.talk.work.stands : undefined, mine = !!b && (un ? b.at > (f.did?.() ?? -1) : !b.finger && now() - b.at < 45_000 * this.pace && (/^\W*(?:no+|nope|wait|stop|oops|sorry)\b/i.test(w) || (b.path === nav.path() && !/\bgo\b/i.test(w))));
    if (SAME.test(w)) { this.log('only a saying', w); this.took(words, id); return true; }
    if (mine || (un && this.talk.atWork)) { this.real = now(); this.log('takes his order back', w); this.took(words, id); this.undoes_(); return true; }
    if (!(this.whom && /\b(?:him|her)\b/i.test(w)) && f.hears?.(w)) { this.real = now(); this.log('the idea has it', w); this.took(words, id); return true; }
    if (un) { this.real = now(); this.log('nothing to take back', w); this.took(words, id); this.undoes_(); return true; }
    if (aside(w)) { this.log('says it to somebody beside him', w); this.took(words, id); if (/^(?:(?:ok(?:ay)?|so|now|please|kleegr|can you|could you)[, ]+)*(?:call|text|ask|tell) my\b/i.test(w)) this.tell('That one I leave to you.', null); return true; }      // "Call my wife" is said to her: silence would look broken
    if (way && (way !== 'faster' || /\b(?:fast\w*|quick\w*|hurry|speed)\b/i.test(w)) && ['more', 'on', 'faster'].includes(way) && !pace.left(w)) { this.real = now(); this.log('more', w); this.took(words, id); this.more_(); return true; }
    if (way === 'faster' && !pace.left(w) && !this.sense(w)) { this.took(words, id); return true; }      // "I don't have time": a remark, and nothing is shown for it
    if (way === 'back' && !pace.left(w)) { this.real = now(); this.log('back', w); this.took(words, id); this.backs_(); return true; }
    if (NEXT.test(w)) { this.real = now(); this.log('more', w); this.took(words, id); this.more_(); return true; }
    if (/^(?:(?:wow|nice|oh|yes|okay)[,. ]+)*(?:(?:you|he|she|it)(?:'?re| are| did| do| does| is|'s)? (?:doing )?)?(?:an? )?(?:very |really )?(?:good|great|nice|excellent|amazing|beautiful|unbelievable) (?:job|work)[.! ]*$/i.test(w)) { this.took(words, id); return true; }
    if (this.means_(w, words, id)) { this.real = now(); return true; }
    if (minds(w) && w.split(/\s+/).length > 2 && !ORDER.test(w) && !wishes(w) && !lost(w) && !page(w) && !connects(w)) { this.real = now(); this.log('has something against it, or wonders', w); this.heardIt = words; return false; }      // a no with a reason behind it wants an answer, and not only that nothing happens
    { const m = wishes(w) || ORDER.test(w) ? undefined : meets(w); if (m && !['goes', 'thanks', 'looks', 'what'].includes(m)) { this.log('leaves it', m); this.took(words, id); if (m === 'best') this.more_(); return true; } }
    if (/^(?:no+|nope|nah|not that|okay?|nice|wow|cool|thanks?(?: you)?)[.! ]*$/i.test(w) || (way === 'no' && !wishes(w) && !pace.left(w))) { this.took(words, id); return true; }
    if (wishes(w) || ORDER.test(w)) f.other?.(); if (this.trade && !walk.at.on) walk.begins({}); return undefined;
  }
  /** The customer it was about last: "and what does he owe?" */ private whom: string | undefined;
  /** "Klein paid", "tell him yes" (news.ts): it's done, what follows from it too, and one sentence says what came of it. */
  private happens(x: News) { this.real = now(); this.led?.other?.(); walk.begins_(); this.puts_(x); this.walks(); }
  private puts_(x: News) { this.whom = x.who.id; const who = `${x.who.firstName} ${x.who.lastName}`.trim(), open: [string, Record<string, string>] = ['contact.open', { who }], says = () => standsWith(x.who, x.asks); walk.finds({ path: x.path, line: '', n: 9, does: x.runs.length ? { runs: x.runs, says: x.says, half: x.half, or: { open, says } } : { runs: [open], says: x.says } }); }
  /** "Where is Klein holding?": that page, and one sentence about it (where.ts). */
  private answers(q: Where) { this.real = now(); this.whom = q.who ?? this.whom; if (q.who) leans.to(q.asks === 'money' ? 'owe' : q.asks === 'when' ? 'day' : q.asks === 'said' ? 'talk' : 'stand', 2); this.led?.other?.(); walk.begins_(); walk.finds({ path: q.path, line: q.line, n: 9, ...(q.first ? { first: q.first } : {}), ...(q.who ? { opens: [q.asks === 'said' ? 'message.read' : 'contact.open', { who: q.name }] as [string, Record<string, string>] } : {}) }); this.walks(); }
  /** The same for an idea's own paper, by finger too: his words, the page opens, and the sentence comes back. She says it when she's on. '' = nobody is asked about. */
  async where(words: string): Promise<string> { const q = whereIs(words, this.whom); if (!q) return ''; if (this.on && this.voice() && !this.chats) { this.stir = now(); this.answers(q); return q.line; } this.whom = q.who ?? this.whom; await canvas.system(q.path); if (q.who) { const c = this.talk.work.commands.get(q.asks === 'said' ? 'message.read' : 'contact.open'); if (c) await this.talk.work.run(c.name, { who: q.name }, new AbortController().signal).catch(() => undefined); } return q.line; }
  /** He wrote it and nobody talks: the same as if he had said it, and the one sentence comes back for the idea's own big line. '' = that's for the thinking part. */
  async reads(words: string): Promise<string> { const f = this.written(words); return f ? f() : ''; }
  /** What's plain and only wants to be seen or known ("where is Klein holding?", "my jobs", "Klein paid"), for a voice that leads the talk by itself: it happens, and the one sentence about it comes back. undefined = that wants thinking about. */
  /** The voice asked him something, and this is his short answer to it: "who sends the bills?" "the bookkeeper". No order, no page and no other business: whoever thinks takes it. */
  private answers_(w: string): boolean { const q = [...this.talk.memory.turns].reverse().find((x) => x.who === 'you')?.text.slice(-160) ?? ''; return /\?/.test(q) && !WHATDO.test(q) && w.split(/\s+/).length < 7 && !CLAIMS.test(w) && !/\?\s*$/.test(w) && !/^\W*(?:(?:ok(?:ay)?|so|and|now|please|yeah|yes|hey|no)[, ]+)*(?:show|open|let|see|go|put|make|send|text|call|bring|pull|move|add|book|cancel|take|how|what|where|who|when|why|which|can|could|do|does|is|are|give|tell|remind|find|start|stop|back)\b/i.test(w); }
  /** He asks before Kleegr even stands there ("Meet Laura"): then it comes up with the answer. "Here are your departments" over an empty glass is nothing. */
  quick(words: string): (() => Promise<string>) | undefined { /* "What does my secretary see?": his team stands there already (assistant/him.ts), the voice only hears about it */ if (/^(?:demo|his)$/.test(visitor.get().step) && asksTeam(words) !== undefined) return async () => 'his team stands there now, one screen for each of them. He presses on whoever he wants'; const f = this.quick_(words); return f && (async () => { const r = await f(); this.talk.work.looked = performance.now(); /* the page he asked for is his: no show takes it away (agents/his.ts) */ if (useView.getState().v === 'light') void comesUp('kleegr'); return r; }); }
  /** The one quiet page (ONE.md: "Try to be really sharp"): only what's surely that and nothing else goes without thinking. A number that stands there, where a customer holds, what happened with one, a page by its name. No guess out of one word: "Open the reviews" opened
   *  a rule with that word in its name, "Who works today?" read a line out of a list. The thinking part takes one second. */
  private surely_(words: string, does = true): (() => Promise<string>) | undefined {
    if (thinks(words)) return undefined; /* "show me a report" gets one counted for him: no page by that name */ if (/^(?:idea\.|row\.open$)/.test(this.talk.work.order(words)?.[0]?.name ?? '')) return undefined; /* "open the last customer": that one, and not only the page */ const w = (english(words) ?? words.trim()).replace(/^(\W*(?:(?:so|and|ok(?:ay)?)[, ]+)*)what (did|do|have) (i|we) (make|made|earn|earned|take in|took in)\b/i, '$1How much $2 $3 $4'); if (/^\W*(?:ok(?:ay)?[, ]+)?(?:it|that|this|all|everything|i|we|they)(?:'?s|'?m|'?re| is| am| are)? (?:all )?(?:done|finished|ready|good|fine|paid|over|set)\W*$/i.test(w)) return undefined; const run = (n: string, a: Record<string, string>) => this.talk.work.run(n, a, new AbortController().signal);
    const him_ = this.whom && S().contacts.find((c) => c.id === this.whom); if (does && him_ && /^\W*(?:(?:ok(?:ay)?|so|now|please)[, ]+)*call (?:him|her|them)(?: back)?(?: (?:now|please|up))*\W*$/i.test(w)) return async () => { const r = await run('phone.call', { who: `${him_.firstName} ${him_.lastName}`.trim() }); return r.did || r.say; };
    const x = counts(w); if (x && this.sure_('counts', w, x.claim)) return async () => { x.these?.(); await canvas.system(x.path); if (x.who) await run('contact.open', { who: x.who }).catch(() => undefined); return x.line; }; if (this.answers_(w)) return undefined;
    const does_ = /^\W*(?:(?:ok(?:ay)?|so|and|now|please|can you|could you)[, ]+)*(?:move|put|change|cancel|book|give|make|send|mark|add|delete|remove|take|write|text|tell|call|remind|set|turn|push|schedule|create|build)\b/i.test(w), q = whose(w) || does_ ? undefined : whereIs(w, this.whom); if (q && this.sure_('where', w, q.claim)) return () => this.where(w);
    if (/\b(?:put|take|move|bring|change|give) (?:it|that|this|them|those|these|everything|all(?: of (?:it|them))?|him|her) back\b|\bundo\b|\bthe way it was\b/i.test(w)) return undefined; /* "Put them back" gave the last customer an hour */ const n_ = does ? newsOf(w, this.whom) : undefined, news = n_ && this.sure_('news', w, n_.claim) && !(/\b(?:bill|invoice)\b/i.test(w) && n_.runs.some(([y]) => /\.done$/.test(y))) /* "Send him the bill" is no word that the job is done */ ? n_ : undefined;
    if (news) return async () => { this.whom = news.who.id; let did = ''; await canvas.system(news.path); for (const [name, a] of news.runs) { const r = await run(name, a); if (!r.ok) return `It did NOT happen. ${r.say}`; did = r.did; } if (!news.runs.length) await run('contact.open', { who: `${news.who.firstName} ${news.who.lastName}`.trim() }).catch(() => undefined); return news.kind === 'when' && did ? did : news.says(); };
    const n = w.match(PAGE)?.[1], p = n && n.split(/\s+/).length < 4 && !/\b(?:and|then|for|with|from|to|of|in|on|how|what|where|who|if|that|this|it|them|him|her)\b/i.test(n) ? place(n) : null; return p ? async () => { await canvas.system(p[0]); return ''; } : undefined;
  }
  private quick_(words: string): (() => Promise<string>) | undefined {
    if (!this.chats) return undefined; if (one) return this.surely_(words); const whole_ = forBoss(words); if (whole_) return async () => { await canvas.system('/'); return whole_(); }; const his_ = forList(words); if (his_) return async () => { await canvas.system(his_.path); return his_.line; }; if (thinks(words)) return undefined; const w = english(words) ?? words.trim(), x = counts(w); /* "Text them the day before, and if they don't confirm call them" went out to a customer word for word */
    if (x && this.sure_('counts', w, x.claim)) return async () => { x.these?.(); await canvas.system(x.path); if (x.who) await this.talk.work.run('contact.open', { who: x.who }, new AbortController().signal).catch(() => undefined); return x.line; }; if (this.answers_(w)) return undefined; const f = this.written(words); if (f) return f;
    // "show me my calendar", and not one word more
    const n = w.match(PAGE)?.[1], p = n && n.split(/\s+/).length < 4 && !/\b(?:and|then|for|with|from|to|of|in|on|how|what|where|who|if|that|this|it|them|him|her)\b/i.test(n) ? place(n) : null;
    return p ? async () => { await canvas.system(p[0]); return ''; } : undefined;
  }
  /** Out of `quick`, what's only to be seen: nothing of his changes by it, so it may happen right after his last word, before anybody handed it over. "Klein paid" isn't in here. */
  looks(words: string): (() => Promise<string>) | undefined {
    if (!this.chats) return undefined; if (one) return this.surely_(words, false); const w = english(words) ?? words.trim(), x = counts(w); if ((x && this.sure_('counts', w, x.claim))) return this.quick(words); if (this.answers_(w)) return undefined;
    if (this.written(words)) { const q = whose(w) ? undefined : whereIs(w, this.whom); return q && this.sure_('where', w, q.claim) ? () => this.where(w) : undefined; } return this.quick(words);
  }
  private writes_(words: string): boolean { const f = this.written(words); if (f) void f(); return !!f; }
  private written(words: string): (() => Promise<string>) | undefined {
    const h = words.trim().slice(-220), w = english(h) ?? h, led = this.led; if (!w || !led) return undefined; if (this.on && this.voice() && !this.chats) return async () => { this.talk.type(words); return ''; };
    const t = tradeOf(w), own_ = whose(w), own = own_ && this.sure_('person', w, { knows: WHOSE, who: [own_.name], always: true }) ? own_ : undefined, q_ = own ? undefined : whereIs(w, this.whom), q = q_ && this.sure_('where', w, q_.claim) ? q_ : undefined, x_ = q || own ? undefined : newsOf(w, this.whom), x = x_ && this.sure_('news', w, x_.claim) ? x_ : undefined, biz = !q && !x && !own && (t && (CLAIMS.test(w) || w.split(/\s+/).length < 4) ? t.key : CLAIMS.test(w) && MAKES.test(w) && saysBusiness(w) && !TROUBLE.test(w) ? tradeFrom(w).key : '');
    if (q) return () => this.where(w); if (biz) return async () => { led.business(biz, cap(w.match(CALLS)?.[0].toLowerCase() ?? HIS[biz] ?? '')); return ''; };
    const s0 = x || own || this.chats /* half a sentence is a guess: he's in a talk, and the thinking part knows what it was about */ ? undefined : this.sense(w), s = s0 && (!s0.now || this.whole_(w, s0)) ? s0 : undefined, f0 = x || own || s?.now ? undefined : finds(w), f = f0 && this.sees_(w, f0.of) ? f0 : undefined; if (!x && !own && !s?.now && !f) return undefined; if (s?.now && led.needs?.(s.place, w)) return async () => '';
    return async () => {
      let line = ''; led.other?.(); walk.use({ say: async (l) => { line = l; }, ask: () => undefined }); if (!walk.at.on) walk.begins(nowIndustry() ? {} : { guest: true, places: [] }); walk.begins_();
      if (x) this.puts_(x); else if (own) { walk.about('person', w); walk.first(['person']); } else if (s?.now) { leans.to(s.place, 3); if (s.place === 'talk' || s.place === 'day') walk.about(s.place, w); if (!walk.first([s.place])) walk.wants([s.place]); } else if (f) walk.finds(f);
      await walk.next(); return line;
    };
  }
  /** What his words come to, with his own people and customers known by name. */ private sense(w: string): Sensed | undefined { const s = S(); return senses(w, { men: s.users.filter((u) => !u.isCurrentUser).map((u) => u.name.split(' ')[0]), customers: s.contacts.flatMap((c) => [c.lastName, c.firstName]).filter((n) => n && new RegExp(`\\b${n.replace(/[^A-Za-z' -]/g, '')}\\b`).test(w)) }); }
  /** Half a sentence, or a word: what he means by it (senses.ts), and that place is there in the same second. When it isn't plain, the thinking part has it, and hears what it sounds like. */
  private means_(w: string, words: string, id: string | null): boolean {
    this.sounds = undefined; if (BESIDE.test(w)) return false; const d = this.trade && this.trade !== 'any' ? undefined : does(w), own = d && d.said !== w ? undefined /* "me and my brother in law, we do roofs" is his business, and no login for the brother in law */ : whose(w); if (own && this.sure_('person', w, { knows: WHOSE, who: [own.name], always: true })) { this.log('somebody of his', own.name); this.took(words, id); if (!this.trade) { this.guest = true; this.trade = 'any'; if (!walk.at.on || !walk.at.guest) walk.begins({ guest: true, places: [] }); } else walk.begins_(); walk.about('person', w); walk.first(['person']); this.walks(); return true; }
    if (/^(?:(?:ok(?:ay)?|so|now|and|please|then|can you|could you)[, ]+)*(?:text|e-?mail|message|write|remind|call|send)\s+(?:to )?(?:them|all|every\w*|each|both|him|her|these|those)\b/i.test(w) && w.split(/\s+/).length < 8) return false;      // "Text all of them" is an order, and the thinking part knows who "them" is
    if (!this.trade && (tradeOf(w) || (CLAIMS.test(w) && MAKES.test(w)))) return false; const n = w.split(/\s+/).length, f0 = this.trade && n < 6 && !asksPrice(w) && !team(w) && !meets(w) && !pace.hears(w) && !refused(w) && !this.named_(w) && !/\b(?:him|her)\b/i.test(w) ? finds(w) : undefined, f = f0 && namesIt(w) && (w.trim().split(/\s+/).length < 3 || !f0.open?.length) && this.sees_(w, f0.of) ? f0 : undefined /* a word of his that isn't in there: "who APPROVED the change" */, has = (x: NonNullable<typeof f>) => { this.log('his own word', x.path || x.does?.place); this.took(words, id); this.led?.other?.(); walk.begins_(); walk.finds(x); this.walks(); return true; };
    const s0 = this.sense(w); if (f && f.n >= (n < 4 ? 0.8 : 0.9) && n < 5 && (f.list || !s0?.now)) return has(f); const y = s0 && n > 3 && !/\b(?:show\w*|see|you|here|screen|open)\b/i.test(w) ? undefined : wishes(w); if ((y && !(y.kind === 'not' && s0?.now && s0.sure >= 3 && n > 5) /* "I don't want my workers to see what I charge" is no no */ && (y.kind !== 'places' || n < 3 || /\b(?:show|see|open|go to|take me)\b/i.test(w))) || team(w) || (page(w) && n < 5) || (this.talk.work.order(w) && n > 2)) return false; const s = s0; if (f && ((n < 5 && !s?.now) || (f.n >= 0.9 && f.list)) && !(s?.now && s.sure >= 3 && n > 3)) return has(f); if (!s) return false;
    if (CLAIMS.test(w) && !!tradeOf(w) && (tradeOf(w)?.key ?? '') !== this.trade) return false; if (!s.now || !this.whole_(w, s)) { this.sounds = s; this.log('sounds like', s.place); return false; } this.log('means', `${s.place} ${s.sure.toFixed(1)}`); this.took(words, id); this.needs(s.place, w); return true;
  }
  /** Every word of it belongs to that place, and nobody is named in it: then it happens at once (whole.ts). */
  private whole_(w: string, s: Sensed): boolean { if (this.led && this.words_(w) !== w && /^(?:sick|day|bill|paper|stand)$/.test(s.place)) return false; /* "Rivky is sick", and another one would stand there */ return whole(this.words_(w), s, { who: this.named_(w) }) && this.sure_(s.place, this.words_(w), proves(this.words_(w), s.place)); }
  /** It's about one of his customers, by name or as "him". */ private named_(w: string): boolean { const u = S(); return u.contacts.some((c) => [c.lastName, c.firstName].some((n) => n && n.length > 2 && new RegExp(`\\b${n.replace(/[^A-Za-z' -]/g, '')}\\b`).test(w))) || ((!!this.whom || !!this.man) && /\b(?:he|she|him|her|his)\b/i.test(w)); }
  /** His people by name are his people. */ private words_(w: string) { return S().users.filter((u) => !u.isCurrentUser).reduce((x, u) => x.replace(new RegExp(`\\b${u.name.split(' ')[0].replace(/[^A-Za-z' -]/g, '')}\\b`, 'g'), 'the guy'), w); }
  /** He pressed his business, in any of the four or up in Kleegr, and nobody told the head: from his next word on it's known like one he said (CHECK MIND, 5). */
  private knows_() { const i = nowIndustry(), k = i?.key ?? ''; if (!this.led || k === this.knew) return; this.knew = k; if (!i) return; if (tradeOf(this.talk.memory.does)?.key !== k && this.talk.memory.does !== i.label) this.talk.knows(i.label ?? k); this.whom = undefined; if (this.trade !== k) { this.trade = k; if (walk.at.on) walk.end(); } }
  private knew = ''; /** The one of his people he named last: "Yossi", and then "what is he doing". A customer after that takes the "he" over. */ private man = '';
  /** The customer something was just shown with, by the page itself: "call him" means that one. */ private shown: string | undefined;
  /** "What is he doing", right after "Yossi": his people go by name too, so nobody has to guess. */
  private who_(words: string): string {
    const u = S().users.find((x) => !x.isCurrentUser && x.name && new RegExp(`\\b${x.name.split(' ')[0].replace(/[^A-Za-z'-]/g, '')}\\b`).test(words)); if (u) { this.man = u.name.split(' ')[0]; this.whom = this.shown = undefined; return words; } if (!this.man || this.whom) return words;
    return words.replace(/^(\W*(?:(?:and|so|but|nu|okay)[, ]+)*)((?:what|where)(?:'?s| is|'?re) )(?:he|she)\b/i, `$1$2${this.man}`).replace(/^(\W*(?:(?:and|so|but|okay|please|now)[, ]+)*(?:give|send|text|tell|call|ask|put|move|let|remind) )(?:him|her)\b/i, `$1${this.man}`);
  }
  /** An order he gives: whom, which, when and how much stand in what it will do, and every other word belongs to orders. "Put Klein by Yossi instead" with Luis in it isn't his order. */
  sure(words: string, l: { name: string; args: Record<string, unknown> }[]): boolean { const a = !!(this.whom ?? this.shown ?? this.man), l_ = orderLeft(words, l, { it: a || last.ids[last.key]?.length === 1, them: them().length > 0 || (last.ids[last.key]?.length ?? 0) > 1 }); if (this.twoOf(words)) l_.push('he or the other one'); if (l_.length && this.led) this.log('not sure', `order: ${l_.join(', ')}`); return !this.led || !l_.length; }
  /** Whoever he names is his "him" and "her" from then on, also when nothing came of it: "book a visit with Moskowitz", she had one already, and then "move her to Friday" moved Feldman (written, Dec 27, 2:41 PM). */
  names(w: string): void {
    const has = (n: string, flags = '') => !!n && n.length > 2 && new RegExp(`\\b${n.replace(/[^A-Za-z' -]/g, '')}\\b`, flags).test(w), small = (n: string) => !/^(?:green|price|brown|black|white|young|long|gold|stern|rich|little|rose|field|cook|baker|wise|gross|good|best|day|may|august|bills?|street|stone|wood|park|hill|king|small|sharp|short|grant|mark|will|weiss?man)$/i.test(n) && new RegExp(`\\b(?:with|to|for|by|from|of|about|tell|text|call|remind|ask|and|mr\\.?|mrs\\.?|bill|charge|email|move|book|show|open|find) (?:\\w+ )?${n.replace(/[^A-Za-z' -]/g, '')}\\b`, 'i').test(w);
    const l = S().contacts.filter((c) => has(c.lastName) || (c.lastName && small(c.lastName))), f = l.length > 1 ? l.filter((c) => has(c.firstName, 'i')) : l; if (f.length !== 1) return; this.whom = this.shown = f[0].id; this.man = '';
  }
  /** "Send her the bill", "mark it paid", "call him": whoever it was about last, by name, so no order takes the place's own example. */
  byName(w: string): string {
    const id = this.whom ?? this.shown, c = id && S().contacts.find((x) => x.id === id); if (!c || S().contacts.some((x) => x.lastName && x.lastName.length > 2 && new RegExp(`\\b${x.lastName.replace(/[^A-Za-z' -]/g, '')}\\b`).test(w))) return w; const who = `${c.firstName} ${c.lastName}`.trim();
    const note = w.match(/^\W*(?:(?:ok(?:ay)?|and|please)[, ]+)*(?:put|make|add|write|leave) (?:a|this|the) note(?: that| saying)?[:,]? (?!on |for |about |to )(.{3,})$/i); if (one && note) return `put a note on ${who}: ${note[1]}`;
    w = w.replace(/^(\W*(?:write down|note(?: down)?|remember|put down)\b.+ (?:at|for|in|on|with)) (?:his|her|their) (house|home|place|event|party|office|store|building|apartment|kitchen|wedding|job|yard|shop|order|file|account)\b/i, `$1 ${who}'s $2`);      // "Write down no dogs at his house"
    if (one) w = w.replace(/^(\W*(?:(?:ok(?:ay)?|so|and|now|yes)[, ]+)*)(?:he|she) (?=(?:said|wants|called|paid|signed|needs|cancell?ed|owes)\b)/i, `$1${who} `);
    return w.replace(/\b(?:mark|put|make|set) (?:it|that|this)(?: one)?(?: as| to| down as)? paid\b/i, `mark ${who} paid`).replace(/\b(send|text|call|write|e-?mail|remind|tell|ask|bill|charge|book|move|cancel|give|thank|answer|show|open|invite|follow up with|get back to|to|for|with|from|about) (?:him|her|that (?:customer|one|lady|guy|man)|the (?:lady|guy|customer|man))\b(?! (?:own|\w+ (?:is|to))\b)/i, `$1 ${who}`).replace(/\b(put|get|squeeze) (?:him|her) (in|down|on)\b/i, `$1 ${who} $2`);
  }
  /** His words in English, when he said them in Yiddish. */ private yid: string | undefined;
  /** What his words sounded like, when that wasn't plain. */ private sounds: Sensed | undefined;
  /** What he needs, by its place in his Kleegr: the idea shows it, or it happens above. Also for the thinking part (shows.need). */
  needs(k: Place, w = '', says = '') {
    walk.says(says); this.real = now(); leans.to(k, 3); if (!(k !== 'night' && FACT.test(w)) && this.led?.needs?.(k, w)) return; /* "who is late with paying?" wants the list, not that reminders go out */ this.led?.other?.(); if (!this.trade) { this.tours([k]); return; } if (!walk.at.on) walk.begins({}); if (k === 'talk' || k === 'day' || k === 'person') walk.about(k, w); /* only how it's shown: what he said about his people is never guessed */ if (k === 'program' && walk.connects(connects(w)?.name)) { this.walks(); return; } if (!walk.first([k])) walk.wants([k]); this.walks();
  }
  /** The same for a voice that leads the talk by itself: that place opens, the one thing happens on it, and the sentence about it comes back. */
  async brings(place_: string, w = '', says = ''): Promise<string> {
    const k = place_ as Place;    let line = ''; walk.says(says); this.real = now(); leans.to(k, 3); walk.use({ say: async (l) => { line = l; }, ask: () => undefined }); if (!walk.at.on) walk.begins(nowIndustry() ? {} : { guest: true, places: [] }); walk.begins_(); if (k === 'talk' || k === 'day' || k === 'person') walk.about(k, w);
    const c = k === 'program' ? connects(w)?.name : undefined; if (!(c && walk.connects(c)) && !walk.first([k])) walk.wants([k]); await walk.next(); return line;
  }
  /** "Nu?", "what else", "you tell me": the idea's own next thing. It has none: the next of the best things of his trade, the nearest to what he cared for first. */
  private more_() {
    if (this.led?.more && this.led.more() !== false) return; const l = bestOf(this.trade || undefined).map((b) => b.key), left = l.filter((k) => !walk.at.on || !walk.at.seen.includes(k)), k = leans.next(left.length ? left : l); if (!k) return; if (!this.trade) { this.tours([k]); return; } if (!walk.at.on) walk.begins({}); walk.first([k]); this.walks();
  }
  /** "Go back": the page that stood there before. */ private pages_: string[] = [];
  /** His last order goes back, also one that's still in the middle. And one sentence that's true. */
  private undoes_() { const my = this.begins('his'); this.nudged = 1; this.deal = null; void this.talk.drops().then(async (x) => { if (my !== this.turn) return; if (x === 'cut') { this.tell('Okay, I won\'t do it.', null); return; } const r = await this.talk.work.run('take.back', {}, new AbortController().signal); if (my !== this.turn) return; if (r.ok) this.did(r.did, null); else this.tell(r.say.split(/(?<=\.)\s/)[0], null); }).catch(() => undefined); }
  private backs_() { const l = this.pages_, here = nav.path(); while (l.length && l[l.length - 1] === here) l.pop(); const to = l.pop() ?? '/'; walk.halt(); this.begins('his'); this.nudged = 1; if (to !== here) void canvas.system(to); }
  /** One of the businesses under the desktop (src/low): his whole Kleegr is that one at once, and it's shown to him. */
  business(key: string, name: string) {
    if (this.led) { this.stir = now(); this.trade = key; this.word = name; this.hands_(key); return; }
    this.alone = 0; this.moves_(); this.stir = now(); this.held = false; this.log('presses', name); if (!this.voice()) { this.line_opens(() => this.joins(name)); void touch.begin(key); return; }
    this.talk.line.know(`He pressed "${name}" on the screen: that's his business now.`); this.stops(); walk.end(); this.card(false); this.his = this.word = ''; this.deal = this.to = null; mind.clear(); this.trade = key; this.into();
  }
  /** One of the features under the desktop (src/low): its page comes right away, and she shows it to him there. Nobody's business yet: then on the Kleegr that stands there. */
  feature(place: Place, name: string) {
    this.alone = 0; this.moves_(); this.stir = now(); this.held = false; this.log('presses', name); if (this.voice()) { this.features(place, name); return; }
    this.line_opens(() => { this.want = touch.at().want; touch.joined(); this.features(place, name); }); touch.feature(place);
  }
  private features(place: Place, name: string) { this.talk.line.know(`He pressed "${name}" on the screen: he wants to see that now.`); this.stops(); this.card(false); this.deal = this.to = null; visit.end(); const known = nowIndustry()?.key; if (!known) { this.tours([place]); return; /* she still doesn't know whose business it is: she asks in between, and hears it at any time */ } this.trade ||= known; if (!walk.at.on) walk.begins({ wants: this.want || undefined }); walk.wants([place]); this.walks(); }
  /** A piece of what was built for him, under the desktop: that page stands there now, and nothing goes on by itself. */
  looksAt(name: string, path: string) { this.alone = 0; this.moves_(); this.stir = now(); this.held = false; this.log('looks at', name); if (this.voice()) { this.talk.line.know(`He pressed "${name}" on the screen and looks at that page now.`); this.yields(true); this.settled(false); } else if (walk.at.on || visit.at().trouble) void touch.press('Stop'); void canvas.system(path); }
  /** How he calls himself: "Plumber". */
  get calls(): string { return this.word; }
  /** Her question that stands open now, for the big letters under the desktop. Never anything else she says (his word: no subtitles). */
  get question(): string { return this.now_ === 'walk' ? '' : this.now_ === 'his' ? this.deal?.q ?? '' : this.now_ === 'story' ? visit.at().asks ?? '' : this.now_ === 'business' ? which(this.here ?? GROUPS) : ''; }
  private opens: Promise<void> | null = null;
  /** The voice is there. His finger was faster: it goes on where he stands now. */
  private joins(say: string) {
    const f = touch.at(), v = visit.at(); this.want = f.want; if (walk.at.on) { this.trade = nowIndustry()?.key ?? 'any'; /* what he pressed is what she begins with, never the place after it: "New leads" stays New leads, and his first question is still asked */ const stands = walk.at.at; touch.joined(); if (stands && walk.at.busy) walk.wants([stands]); this.walks(); return; } if (v.trouble) { this.trade = v.trade; this.now_ = 'story'; this.stir = now(); if (!visit.busy) visit.asks(); return; }
    if (f.here && f.here !== GROUPS) { this.begins('business'); this.stood = nowIndustry()?.key ?? ''; this.here = f.here; this.picks = Object.keys(f.here); this.asked = now(); return; } this.go(say);
  }
  heard(all: string, anew = false) {
    stage.heard(); /* he shows something: at his first word it stands still */
    if (anew || !(all.length > this.all.length && all.startsWith(this.all))) Object.assign(this, { used: '', taken: '', over: '', heardIt: '' });      // he starts a new sentence: the same "yes" counts again. "No" and then "not for me" is a new one too
    else if (this.used && now() - this.wordsAt < 200 * this.pace && /\w$/.test(this.used) && all.startsWith(this.used) && /^[a-z]/.test(all.slice(this.used.length))) { this.used = this.used.replace(/\w+$/, ''); this.over = this.heardIt = ''; }      // "no" was only the beginning of "nobody"
    if (all.length > this.all.length) this.taken = '';      // something new came: a second "yes" is a new one
    if (anew || !all.startsWith(this.all) || now() - this.wordsAt > 2500 * this.pace) this.breath = ''; else if (this.breath && !all.startsWith(this.breath)) this.breath = '';
    this.alone = 0; this.moves_(); this.stir = now(); this.all = all; this.words = this.fresher(all); this.wordsAt = now(); clearTimeout(this.hush); if (this.now_ === 'form' || !this.words) return; this.held = true;
    if (this.own || (this.words !== this.taken && asksIt(this.words))) this.mine();
    if (this.now_ === 'walk' && walk.at.busy && !this.breath && this.words.split(/\s+/).length > 1 && (ORDER.test(this.words) || asksIt(this.words))) walk.halt();      // he orders something or asks: what came by itself stops in the middle, or it mixes in
    this.while_(all); this.hush = setTimeout(() => { if (this.words && this.words !== this.taken && this.words !== this.heardIt && !this.take(this.words, null) && this.led && this.heardIt === this.words) this.wonders_(this.words); }, (hangs(this.words) ? 1700 : 480) * this.pace);
  }
  /** The page doesn't have it at once. He sees in the same second that he was heard, and when it's a question or a doubt, she may answer it herself (CHECK MIND: seven of eight answers to a doubt were muted). */
  private wonders_(w: string) { this.talk.wonders(); if ((isAsked(w) || minds(w)) && !ORDER.test(w)) this.mine(); }
  spoken(t: string) { if (this.led && this.hushed) return; /* nobody heard that, so nobody said it */ this.got += t; this.saidAt = this.toldAt = now(); }
  /** His business out of the last words, and whether the rest of the sentence made it another one. */ private since: { at: number; all: string; words: string; key: string } | null = null;
  /** "I'm a plumbing", and his Kleegr came. "Supply store": it's put right at once, and nobody says a word about it. */
  private puts(words: string, id: string | null): boolean {
    const s = this.since; if (!s || this.trade !== s.key || now() - s.at > 5000 * this.pace || !this.all.startsWith(s.all) || !['walk', 'business', 'his'].includes(this.now_)) return false; const on = rest_(words); if (!on || ORDER.test(on) || NOT.test(on)) return false;
    const w = `${s.words} ${on}`, t = tradeOf(w)?.key ?? (saysBusiness(w) ? tradeFrom(w).key : ''); if (!t || t === s.key) return false; this.log('puts it right', `${w} = ${t}`); this.took(words, id); this.trade = t; this.word = cap(w.match(CALLS)?.[0].toLowerCase() ?? HIS[t] ?? ''); this.taken = w; this.his = ''; this.into(); return true;
  }
  /** What of this sentence is done already, while he's still at it, and which places of it. */ private breath = ''; private front_ = ''; private named: Place[] = []; private sofar = '';
  /** He's still speaking, and a part of it stands: that happens now, the rest of the sentence comes on top of it (early.ts). Nobody talks over him: her words wait until he's quiet. */
  private while_(all: string) {
    const n = this.now_, f = front(this.words); if (!f || f === this.front_ || !['want', 'business', 'walk', 'his'].includes(n) || this.deal) return; this.front_ = f; if (NOT.test(f) || NO.test(f) || asksIt(f) || others(f) || aside(this.words) || /\b(?:call|text|ask|tell|write|meet|is|are|was|has|and|or|the|an?|my|to|for|with|of)$/i.test(f) /* whom? "my wife" comes now */) return;
    const x = this.trade ? wishes(f) : undefined, own = early.hears.some((h) => h(f)), it = !this.trade || this.guest ? !!tradeOf(f) && !ORDER.test(f) : own || (x?.kind === 'places' && !(x as { no?: Place[] }).no?.length) || (n === 'walk' && !this.led && told(f).length > 0); if (!it) return; /* an idea leads: half a sentence decides nothing ("My phone is", my office) */
    const at = all.toLowerCase().replace(/[’`]/g, "'").lastIndexOf(f.toLowerCase()), part = at < 0 ? '' : all.slice(0, at + f.length); if (!part) return;
    this.all = part; this.log('while he speaks', f); const did = this.take(f, null); this.all = all; if (did) { if (!this.breath) { this.named = []; this.sofar = ''; } this.breath = part; this.sofar += ` ${f}`; this.named.push(...places(f)); this.words = this.fresher(all); this.taken = ''; this.held = true; this.wordsAt = now(); } else this.heardIt = '';
  }
  /** The voice handed it over. true = it's taken care of here. Everything else goes to the thinking part, with all its hands: a wish, a question, his own trouble. */
  hand(id: string, all: string): boolean {
    const w = this.fresher(all), line = this.talk.line; if (this.now_ === 'free' || this.now_ === 'off' || (id && id === this.passed)) return false;      // he went on talking before anything began: the same asking once more, with all of it
    // The voice hands the same words over again and again, as long as nothing new was said. Once is enough.
    if (!w || w === this.taken || w === this.over) { this.log('once more', w); line.quiet(id); return true; }
    this.all = all; this.words = w; if (hangs(w) && now() - this.wordsAt < 1500 * this.pace) { this.log('he goes on', w); line.quiet(id); return true; }      // "I do": the rest comes, and the pause after it hands it over
    if (this.take(w, id)) return true;
    // "Okay." after he stopped it, and nobody asked him anything: it goes on
    if (walk.at.on && this.trade && this.now_ === 'his' && !this.deal && !this.open_ && /^(ok(ay)?|yes|yeah|yep|sure|good|fine|al+ ?right|nice|cool|go ahead|continue)[ .,!]*$/i.test(w)) { line.quiet(id); this.log('goes on', w); this.used = this.all; this.taken = w; this.walks(); return true; }
    this.over = w; if (this.now_ === 'call') { line.quiet(id); return true; } if (HOME.test(w) && this.now_ !== 'form') { line.quiet(id); this.used = this.all; this.taken = w; void this.close(); return true; }
    // the rest of the answer he just gave: "Nobody. Nobody knows my number."
    if (!this.led && !WISH.test(w) && !asksIt(w) && !NOT.test(w) && !NO.test(w) && !TROUBLE.test(w) && w.split(/\s+/).length < 5 && (visit.busy || now() - this.takenAt < 5000 * this.pace)) { this.log('the rest of it', w); this.used = this.all; line.quiet(id); return true; }
    this.held = false; this.passed = id; this.used = this.all; this.handed = now(); this.log('his', w); if (WISH.test(w) || NOT.test(w) || (this.now_ === 'walk' && asksIt(w)) || this.now_ === 'his') { this.turn++; this.saying = false; this.stir = now(); if (this.now_ !== 'his') this.yields(); } return false;
  } private passed = ''; /** When the thinking part got something of his: what he wanted has its time, and nothing comes by itself into it. */ private handed = -1e9;
  get last() { return this.over || this.words; }
  /** What the thinking part has to know besides the talk. */
  /** Whose page stands open, by name. */
  private hisPage() { const f = S().focus, c = f?.kind === 'contact' && /^\/contacts/.test(nav.path()) ? S().contacts.find((x) => x.id === f.id) : undefined; return c ? `${c.firstName} ${c.lastName}`.trim() : ''; }
  stands(who: string) { const c = customer(who); return c ? standsWith(c) : ''; }
  means() { return this.led && !(this.man && !this.whom) ? [this.whom ?? this.shown] : []; }
  about(chats = false): string {
    const q = this.now_ === 'walk' ? '' : this.now_ === 'his' ? this.deal?.q ?? this.open_ : this.now_ === 'story' ? visit.at().asks ?? '' : this.now_ === 'want' ? LINE : this.now_ === 'business' ? which(this.here ?? GROUPS) : this.now_ === 'phone' ? 'Want to call your own office, or listen in?' : this.now_ === 'close' ? 'The free demo: right here on the screen, or with your phone?' : '', p = this.open, l = this.trade ? left(this.trade) : [];
    if (this.led) return [nowIndustry() ? `KLEEGR STANDS ON THE GLASS, filled for his business (${nowIndustry()!.key}).` : 'KLEEGR STANDS ON THE GLASS, and nobody knows his business yet. What he says now is nearly always what he does, in his own words ("I fly people to Israel", "me and my son, we do roofs"): then DO: business.fit {"does": "his words"} comes first. He plainly says something else: that.', chats ? '' : 'You ask nothing, offer nothing and begin nothing. ONE whole sentence, at most ten everyday words, never a question.', `OPEN NOW: ${this.hisPage() ? `the page of ${this.hisPage()}, with everything about them in one place.` : plainly(nav.path())}`, them().length ? `BY "THEM" HE MEANS ONLY: ${them().slice(0, 12).map((x) => S().contacts.find((c) => c.id === x.id)).map((c) => (c ? `${c.firstName} ${c.lastName}`.trim() : '')).filter(Boolean).join('; ')}${them().length > 12 ? ` and ${them().length - 12} more` : ''} (message.these)` : '', this.man && !this.whom ? `HE MEANS BY HIM, HER: ${this.man}, one of his own people` : (this.whom ?? this.shown) ? `HE MEANS BY HIM, HER, IT: ${S().contacts.filter((c) => c.id === (this.whom ?? this.shown)).map((c) => `${c.firstName} ${c.lastName}`.trim())[0] ?? 'nobody yet'}` : '', this.sounds ? `IT SOUNDS LIKE: ${this.sounds.place}${this.sounds.or ? `, or ${this.sounds.or}` : ''}` : '', this.yid ? `HE SAID IT IN YIDDISH, about: "${this.yid}"` : '', leans.top ? `HE CARED MOST FOR: ${leans.top}` : ''].filter(Boolean).join('\n');
    return [walk.at.on ? `HIS KLEEGR STANDS ON THE GLASS, filled for his trade, and it is being shown to him place by place. He saw: ${walk.at.seen.join(', ') || 'nothing yet'}. Open now: ${walk.at.at ?? 'nothing'}. When he says nothing, the next place comes by itself: ${walk.at.queue.filter((x) => !walk.at.seen.includes(x))[0] ?? 'none left'}.` : '', q || p.length ? `SHE ASKED: "${q || 'nothing'}"${p.length ? `, and the buttons are: ${p.join(' · ')}` : ''}` : 'SHE ASKED: nothing, he may say whatever he wants', this.no_.length ? `HE DOESN'T WANT: ${this.no_.slice(-8).join(' · ')}` : '', this.want ? `HE SAID HE WANTS: ${WANTS.find((x) => x.key === this.want)?.pick}` : '', visit.at().trouble && this.now_ === 'story' ? `A SMALL STORY IS ON, about: ${visit.at().trouble}. It goes on only when he wants it to.` : '', l.length ? `READY TO OFFER:\n${l.map((o) => `${o.key}: ${o.offer}`).join('\n')}` : ''].filter(Boolean).join('\n');
  }
  /** He wants something: the story is over, nothing more comes by itself, and it never pushes itself in again. */
  yields(no = false) { this.real = this.came = now(); if (!no) this.orders = true; if (this.now_ === 'form' || this.now_ === 'off' || this.now_ === 'free') return; if (this.now_ !== 'his') { this.stops(); this.card(false); this.now_ = 'his'; this.asked = 0; this.stir = now(); } this.deal = null; this.to = null; this.said_no = false; walk.halt(); this.stopper.abort(); this.stopper = new AbortController(); if (!no) mind.hears(); /* a no is no change of heart: after the second one she asks what he wants (CHECK 360) */ this.ask('', []); }
  private stops() { walk.halt(); if (visit.at().trouble) { this.was = visit.at().trouble; visit.stop(); visit.end(); } } /** The last story he saw something of. */ private was = '';
  /** One after the other, never over him, and gone as soon as he wants something else. */
  private lines(f: (my: number) => Promise<unknown>) { const my = this.turn; this.line_ = this.line_.then(() => (my === this.turn ? f(my) : undefined)).catch(() => undefined); }
  /** When something of an answer came last, and when she last said that it takes a second. */ private came = 0; private wait_ = -1e9;
  tell(t: string, id: string | null) {
    this.came = now();
    if (this.led && /what your customers hear/i.test(t)) { if (id) this.talk.line.quiet(id); this.needs('night'); return; } if (this.led && /^say that once more/i.test(t)) { this.lines((my) => { this.id = id ?? this.id; return this.speak('I didn\'t get that one. Say it once more.', my); }); return; }      // the line was gone for a moment: what it sounded like, or an honest word. Silence looks broken
    this.lines((my) => { this.id = id ?? this.id; return this.speak(t, my); }); }
  did(t: string, id: string | null) { if (/^taken back\b/i.test(t)) { this.tell(SAYS['its.back'][0], id); return; } /* the report of it is long and easy to say wrong: he sees it */ this.lines((my) => { this.id = id ?? this.id; return this.speak(t, my, `This just happened on the screen, and he sees it. Say it in one short sentence, the way a person does, at most fourteen words. Every number, name and day exactly as it stands here, nothing added: "${t}"`); }); }
  offer(q: string, yes: string, run: () => Promise<unknown>, key?: string) { if (this.led) return; this.lines(async (my) => { if (this.now_ !== 'his') { this.stops(); this.card(false); this.now_ = 'his'; } this.to = null; this.deal = { q, yes: yes || 'Yes, show me', run, key }; this.ask(this.big(q), [this.deal.yes, NOTNOW], q); await this.speak(q, my); if (my === this.turn) this.asked = now(); }); }
  pieces() { return `PIECES, canvas.show {"piece":"..."} brings one:\n${canvas.list().map((p) => `${p.name}: ${p.shows.slice(0, 48)}`).join('\n')}`; }
  before(name: string, args: Record<string, unknown>) { const t = this.led ? coming(name, args as Args) : before(name, args as Args); if (!t) return; this.line_ = this.line_.then(() => this.speak(t, this.turn)).then(() => undefined).catch(() => undefined); }
  ready(key: string): boolean { if (this.led) return false; const o = left(this.trade).find((x) => x.key === key) ?? asked(this.trade, key); if (!o) return false; if (walk.at.on) this.lines(async () => { await this.gives(o, true); }); else this.sells(o); return true; }
  pick(say: string) { const l = this.open, x = l.find((y) => y.toLowerCase() === say.toLowerCase()) ?? l.find((y) => y.toLowerCase().includes(say.toLowerCase()) || say.toLowerCase().includes(y.toLowerCase())); this.taken = this.words; this.takenAt = now(); this.used = this.all; if (x) { this.log('answers', `${this.words} = ${x}`); this.go(x); } }
  /** The thinking part is through. It found out what he does? Then he isn't asked that any more. */
  settled(open: boolean, said = true) { this.lines(async () => { const no = this.said_no; this.said_no = false; if (no && !open && !said && !this.deal && this.now_ === 'his') { this.turns_(); return; }
    // he told what goes wrong by him, and the thinking part had nothing to say to it: what answers it stands ready
    if (!open && !said && !this.deal && this.now_ === 'his' && this.trade && this.last.split(/\s+/).length > 3 && !asksIt(this.last)) { const l = walk.at.on && !this.led /* the thinking part said nothing comes: then nothing guesses after it */ ? told(this.last) : []; if (l.length) { walk.first(l.slice(0, 1)); this.walks(); return; } /* what nobody understood changes nothing (Chaim, Dec 25, 3:33 PM) */ const o = walk.at.on || this.led ? undefined : means(this.trade, this.last, mind.known()); if (o) { this.sells(o); return; } } const k = this.talk.memory.does ? nowIndustry()?.key ?? 'any' : ''; if (k && k !== this.trade && this.now_ !== 'story' && this.now_ !== 'form' && this.now_ !== 'close') { this.trade = k; this.word = ''; mind.clear(); if (!open && !this.deal) { this.into(); return; } } if (this.now_ !== 'his') return; this.open_ = open && !this.deal ? 'what she just asked, see the talk' : ''; if (!this.deal) this.ask('', this.more()); this.asked = now(); this.nudged = open ? 1 : 0; }); }
  /** What he can press when nothing stands open: the next two that fit him, and the free demo. Never what he said no to. */
  private more(): string[] { if (walk.at.on && this.trade) { const l = walk.names(2); if (l.length) return [...l, DEMO]; } return [...(this.trade ? pace.stand(2) : WANTS.map((x) => x.pick).slice(0, 2)), DEMO]; }

  // ── what she may offer: one thing, because of what he said (offers.ts, lane 4), and never by itself ──
  private sells(o: Next, lead = '') { this.log('offers', o.key); this.offer(`${lead} ${o.offer}`.trim(), o.yes, () => this.gives(o), o.key); }
  /** He said yes to it. One short word, then it comes, and what belongs to it happens. */
  private async gives(o: Next, /** he asked for it already: no question first, one sentence that says what comes */ straight = false): Promise<unknown> {
    this.orders = false; walk.halt(); const w = o.does; this.log('gives', o.key); const my = this.begins('his'); this.ask('', []);
    if ('story' in w && visit.has(this.trade)) { if (straight) { await this.speak(shows(o.offer).replace(/ (Watch|Look)\.$/, ''), my); if (my !== this.turn) return; } const who = w.n === 1 ? leadsIn(this.trade, w.story) : ''; /* who that is, before anybody gets a text */ if (who) { await this.speak(who, my); if (my !== this.turn) return; } this.now_ = 'story'; this.after(await visit.one(w.story, this.trade, w.n)); return; }
    if (!('story' in w) && w.piece === 'call') { mind.saw(o.key); await this.speak(o.word, my); if (my === this.turn) await this.ring(false); return; }
    const said = this.speak(straight ? shows(o.offer) : o.word, my), was = S(), sent = () => S().messages.length + S().estimates.length + S().papers.length; const n = was.messages.length + was.estimates.length + was.papers.length; await Promise.all([said, comes(this.trade, o)]); if (my !== this.turn) return;
    this.talk.memory.turns.push({ who: 'screen', text: straight ? `done, he asked for it: ${shows(o.offer)}` : `done, he said yes to "${o.offer}": ${o.word}` }); this.log('does', sent() - n); this.ask('', this.more()); this.nudged = 0; this.asked = now();
  }
  /** The one that answers what he picked: its own story first, and for money the one that asks for it. */
  private best(): Next | undefined { const l = left(this.trade), t = this.want && troubleFor(this.want, this.trade)?.key, k = mind.known(); return l.find((o) => 'story' in o.does && o.does.story === t) ?? (this.want === 'paid' ? l.find((o) => /money|\bowe|\brent\b|your bill|his part|balance|tuition/i.test(o.offer)) : undefined) ?? next(this.trade, k.seen, k.no, this.want || undefined); }
  /** One question about him, either this or that. */
  private asksHim(q: Question, lead = '') { mind.asked(q.key); const my = this.begins('his'); this.deal = null; this.to = q; this.open_ = q.says; this.nudged = 1; this.ask(this.big(q.says), q.picks, q.says); void this.speak(`${lead} ${q.says}`.trim(), my).then(() => { if (my === this.turn) this.asked = now(); }); }
  /** Nothing stands open: one question about him, or one thing to offer. Two noes in a row, or he saw it all: then he says what he wants. */
  private whatElse(lead = '',  x = this.trade ? mind.now(this.trade, this.want || undefined, true) : undefined) {
    if (this.led) { this.asked = now(); return; }
    if (walk.at.on && this.trade) { this.walks(); return; } if (x && 'says' in x) { const q = x, k = mind.known(), to = q.picks.map((p) => answer(this.trade, q.key, p, k)).filter(Boolean); /* one of the two leads to what he turned down: then not that question */ if (to.length > 1) { this.asksHim(q, lead); return; } mind.asked(q.key); this.whatElse(lead, to[0] ?? this.best()); return; } if (x) { this.sells(x, lead); return; }
    this.ask('', this.more()); this.nudged = 1; const my = this.begins('his'); void this.say(lead ? (mind.noes > 1 ? 'no.two' : 'no.one') : 'his.else', my).then(() => { if (my === this.turn) this.asked = now(); });
  }

  // ── he steers ──
  /** "No, not that." It stops at once, stays stopped, and she asks what he does want. He said it in the same breath: then that happens. */
  private refuses(w: string, id: string | null): boolean | undefined {
    const n = this.now_, q = n === 'his' ? this.deal?.q ?? '' : n === 'phone' ? 'want to call' : n === 'story' ? visit.at().asks ?? '' : '', bare = NO.test(w) && (!!this.deal || (n === 'his' && !!this.to && w.split(/\s+/).length < 4) || (n === 'story' && !!visit.at().offer) || (w.split(/\s+/).length < 5 && OFFERS.test(q)));
    // nothing was offered, she asked what he wants to see, and he says no: then he wants nothing right now, and she lets him be
    if (n === 'his' && !this.deal && !this.to && /^(?:no+|nope|nah|nothing|not really)(?:[,. ]+(?:no+|nope|nah|nothing|thanks?|thank you|i'?m (?:good|fine)))*[.! ]*$/i.test(w)) { this.log('wants nothing', w); if (id) this.talk.line.quiet(id); this.taken = w; this.takenAt = now(); this.used = this.all; this.nudged = 1; this.asked = now(); return true; } if (!['story', 'phone', 'his', 'walk'].includes(n) || !(NOT.test(w) || bare || (n === 'walk' && NO.test(w) && w.split(/\s+/).length < 5))) return undefined;
    if (n === 'walk') { const r = w.replace(/^(?:(?:no|nope|nah|stop|okay?|wait|please|not (?:that|this)(?: one)?|i don'?t (?:want|need) (?:that|this|it))[,.!? ]*)+/i, ''), y = r === w ? undefined : wishes(r); if (y && this.sees(r, id, y)) return true; walk.not(); }
    this.log('refuses', w); if (this.deal) this.no_.push(this.deal.q); else if (n === 'phone') this.no_.push('calling his own office'); else if (n === 'story') this.no_.push(visit.at().asks || `the story about ${visit.at().trouble}`);
    const at = visit.at(), k_ = this.deal?.key ?? (n === 'phone' ? left(this.trade).find((o) => o.kind === 'phone')?.key : n === 'story' ? keyOf(this.trade, at.trouble) : undefined); const big = useCanvas.getState().stands.find((x) => x.where === 'big')?.name; if (big && n !== 'his') pace.turns(big);
    this.turn++; this.saying = false; this.yields(true); if (k_ || this.trade) mind.no(this.trade, k_ ?? 'that'); const rest = w.replace(/^(?:(?:no|nope|nah|stop|okay?|wait|please|not (?:that|this|now)|i don'?t (?:want|need) (?:that|this|it)|something else|enough|forget it|never ?mind)[,.!? ]*)+/i, '').trim(), k = rest.split(/\s+/).length; if (k > 2 && (WISH.test(rest) || asksIt(rest) || WORK.test(rest) || k > 4)) { this.said_no = true; return false; }      // he says right away what he wants instead
    if (id) this.talk.line.quiet(id); this.taken = w; this.takenAt = now(); this.used = this.all; this.turns_(); return true;
  }
  /** He said no, and more behind it, and the thinking part had nothing to say to that. */ private said_no = false;
  private turns_() { if (this.led) return; if (walk.at.on && this.trade) { if (mind.noes > 1) this.chooses(); else void this.say('okay', this.turn).then((ok) => { if (ok) this.walks(); }); return; } const o = SAYS.okay; this.whatElse(o[this.no_.length % o.length]); }
  /** Faster, slower, more, back, stop, all of it off, only the calendar, another business (visit/pace.ts, lane 12). It happens in the same second, without the thinking part. */
  private steers(way: string, w: string, id: string | null): boolean {
    this.log('steers', way); const k = way.split(' ')[0], rest = pace.left(w); if (rest && this.trade && HOME.test(rest) && !NOT.test(rest)) { this.took(this.words || w, id); void this.close(); return true; } if (k === 'no') { const x = this.refuses(w, id); return x ?? false; } this.taken = w; this.takenAt = now(); this.used = this.all; this.turn++; this.saying = false; this.asked = 0; this.stir = now(); this.held = false; const my = this.turn, story = this.now_ === 'story';
    if (k === 'back' && !rest && this.now_ === 'his' && this.orders && this.talk.work.commands.has('take.back')) { this.took(w, id); this.deal = null; void this.talk.work.run('take.back', {}, this.stopper.signal).then((r) => { if (my !== this.turn) return; if (r.ok) this.did(r.did, null); this.settled(false); }); return true; }
    if (walk.at.on && this.trade && ['more', 'on', 'faster', 'slower', 'stop', 'back', 'only'].includes(k)) {
      const more = rest ? wishes(rest) : undefined; if (more && this.sees(rest!, id, more)) return true; const l = k === 'only' ? wishes(way.slice(5)) : undefined; if (l && this.sees(way.slice(5), id, l)) return true;
      if (k !== 'only') {
        this.alone = 0; mind.hears(); if (story) visit.end(); if (id && !rest) this.talk.line.quiet(id); this.talk.memory.turns.push({ who: 'screen', text: `done: he said ${k}` });
        if (k === 'faster') walk.quick(true); if (k === 'slower') walk.quick(false); if (k === 'more' || k === 'on' || k === 'faster') { if (walk.at.over || !walk.at.queue.length) walk.again(); this.walks(); } else { walk.halt(); this.stopped = k === 'stop'; if (this.stopped) this.rests ??= everybodyStops(); const b = this.begins('his'); this.nudged = 1; this.deal = null; this.to = null; this.ask('', ['Go on', ELSE, DEMO]); if (k === 'back') void walk.back().then(() => { if (b === this.turn) { this.ask('', ['Go on', ELSE, DEMO]); this.asked = now(); } }); else if (k === 'slower') void this.say('steer.slower', b).then((ok) => { if (ok) this.walks(); }); else this.asked = now(); }
        if (rest) { this.words = rest; this.log('and', rest); if (id) return false; this.talk.think(); } return true;
      }
    } if (k === 'empty' || k === 'other' || k === 'again') walk.end(); else walk.halt();
    if (k === 'more' && !rest && !story && this.now_ === 'his' && this.trade) { const o = wow(this.trade, this.want || undefined); if (o) { this.id = id; mind.hears(); void this.gives(o, true); return true; } }
    void pace.do(way, (l) => this.speak(l, my)).then(async (r) => {
      if (my !== this.turn) return; if (!r.ok) { this.now_ = 'his'; this.whatElse(); return; } this.talk.memory.turns.push({ who: 'screen', text: `done: ${r.did}` });
      if (r.begins === 'business') { this.trade = this.want = this.word = ''; mind.clear(); this.no_ = []; const b = this.begins('business'); this.stood = nowIndustry()?.key ?? ''; this.here = GROUPS; this.ask(BUSINESS, Object.keys(GROUPS), BUSINESS); if (r.what && tradeOf(r.what)) { this.words = r.what; this.trade = tradeOf(r.what)!.key; this.into(); return; } if (r.what) { this.talk.think(); return; } await this.say('steer.other', b); if (b === this.turn) this.asked = now(); return; }
      if (k === 'again') { this.reset(); this.first = false; const b = this.begins('want'); this.asksFirst(); await this.say('steer.again', b); if (b === this.turn) this.asked = now(); return; }
      if (!(story && visit.at().trouble)) { this.now_ = 'his'; this.deal = null; this.to = null; this.nudged = 1; if (r.begins === 'want' || k === 'empty') this.ask('', this.more()); } if (WAYS[k] && !rest) await this.say(WAYS[k], my); if (my === this.turn) this.asked = now();
    }); if (rest && k !== 'other') { this.words = rest; this.log('and', rest); if (id) return false; this.talk.think(); return true; } if (id) this.talk.line.quiet(id); return true;
  }
  /** He goes, he thanks, he only looks, he likes it, he has no idea what he wants (meets.ts). false = it isn't that here. */
  private meets(m: Meets, w: string, id: string | null): boolean {
    const n = this.now_, d = this.deal, story = n === 'story' ? visit.at() : undefined, offered = !!d || !!story?.offer, seen = mind.known().seen!.length > 0 || !!story || walk.at.seen.length > 0;
    if (m === 'what' && (id === null || (n !== 'want' && n !== 'business'))) return false; /* a question about what stands there. And at first it waits: the voice may have the answer itself */ if (m === 'likes' && story && !offered && !story.asks) return false;
    this.log('meets', m); this.taken = w; this.takenAt = now(); this.used = this.all; this.held = false; this.own = 0; const quiet = () => { if (id) this.talk.line.quiet(id); this.stir = now(); if (this.asked) this.asked = now(); return true; };
    /** It ends here or he looks by himself: nothing comes any more before he wants something. */
    const calm = (key: string, picks: string[], then?: () => void) => { walk.halt(); const my = this.begins('his'); this.deal = null; this.to = null; this.nudged = 1; this.ask('', picks); this.id = id; void this.say(key, my).then(() => { if (my === this.turn) { this.asked = now(); then?.(); } }); return true; };
    switch (m) {
      case 'goes': { if (this.led) { this.stops(); if (!this.offered) { this.offered = true; closing.open({ way: 'code' }); } const my = this.begins('his'); this.id = id; this.nudged = 9; void this.speak('Scan the code on top, and take it with you.', my).then(() => { if (my === this.turn) this.left = now(); }); return true; } this.stops(); const first = !this.offered && seen; if (first) { this.offered = true; closing.open({ way: 'code' }); } return calm(first ? (Lines.has('close.leave') ? 'close.leave' : 'leave') : Lines.has('close.bye') ? 'close.bye' : 'bye', [DEMO], () => { this.nudged = 9; this.left = now(); }); }
      case 'thanks': return n === 'want' || n === 'business' ? quiet() : calm('thanks', this.more());
      case 'looks': { const empty = !useCanvas.getState().stands.length; if (n === 'want') { this.nudged = 2; this.id = id; void this.say('looks.empty', this.turn); return true; } if (story) { this.nudged = 1; this.id = id; void this.say('looks', this.turn); return true; } return calm(empty ? 'looks.empty' : 'looks', this.more()); }
      case 'polite': { if (walk.at.on && this.trade && n !== 'close') { if (id) this.talk.line.quiet(id); this.deal = null; this.walks(); return true; } if (!offered) return n === 'phone' || n === 'close' ? false : quiet(); const q = this.trade ? mind.mine(this.trade) : undefined; if (story) this.stops(); if (q) this.asksHim({ ...q, says: Lines.take('polite') || SAYS.polite[0] }); else { this.deal = null; this.begins('his'); this.whatElse(SAYS.okay[0]); } return true; }
      case 'likes': case 'needs': { if (m === 'likes' && (++this.warm < 2 || offered || n !== 'his' || !seen || this.demos > 0)) return quiet(); if (n === 'close') return false; if (!this.trade || !seen) { if (m === 'needs') return false; return quiet(); } this.demos++; this.warm = 0; if (id) this.talk.line.quiet(id); this.offer(Lines.take('warm') || SAYS.warm[0], DEMO, () => this.close(), 'demo'); return true; }
      case 'best': {
        if (n === 'close' || n === 'phone') return false; if (d) { this.id = id; this.go(d.yes); return true; } if (story?.offer) { this.go(story.picks[0]); return true; }
        if (this.trade && walk.at.on) { this.id = id; this.walks(); return true; } const o = this.trade ? wow(this.trade, this.want || undefined) : undefined; if (o) { this.stops(); this.id = id; void this.gives(o, true); return true; } if (this.trade) return false;
        const my = this.begins('business'); this.stood = nowIndustry()?.key ?? ''; this.here = GROUPS; this.his = w; this.hasty = true; this.ask(BUSINESS, Object.keys(GROUPS), BUSINESS); this.id = id; void this.say('best', my).then(() => { if (my === this.turn) this.asked = now(); }); return true;
      }
      case 'what': { const my = this.begins('business'); this.stood = nowIndustry()?.key ?? ''; this.here = GROUPS; this.ask(BUSINESS, Object.keys(GROUPS), BUSINESS); this.id = id; void this.say('what.is', my).then(() => { if (my === this.turn) this.asked = now(); }); return true; }
    }
  }
  /** The last thing that happened was his own order: then she asks what else, and our things don't come back by themselves (CHECK, H). */ private orders = false;
  /** How often he liked something, how often she came with the free demo by herself. And he said "show me", before she knew his business. */ private warm = 0; private demos = 0; private hasty = false;
  /** A remark that is one, and not the end of the answer he just gave: "Nobody. Nobody knows my number." */
  private says_(w: string) { return w.split(/\s+/).length > 3 && now() - this.takenAt > 5000 * this.pace && !this.saying && (this.now_ === 'story' || this.now_ === 'phone' || this.now_ === 'close' || this.now_ === 'his') && !visit.busy; }
  /** What he said since his last answer. */
  private fresher(all: string) { return plain(this.used && all.startsWith(this.used) ? all.slice(this.used.length) : all); }
  private take(words: string, id: string | null): boolean {
    this.knows_(); if (words.trim() && !words.startsWith(this.lastly_.now)) this.lastly_ = { now: words, before: now() - this.lastly_.at < 60_000 ? this.lastly_.now : '', at: now() }; else if (words.trim()) this.lastly_.now = words; if (this.led) words = this.who_(words); const heard = words.trim().slice(-220), yid = heard && this.now_ !== 'form' && this.now_ !== 'call' && !pace.hears(heard) ? english(heard) : undefined, w = yid ?? heard, walks = this.now_ === 'walk'; this.yid = yid; if (yid) this.log('in Yiddish', yid); if (w && this.now_ !== 'form' && this.now_ !== 'call' && this.now_ !== 'close') { const q_ = whereIs(w, this.whom), q = q_?.first && page(w) ? undefined : q_; /* a page's name with a big letter is nobody's name */ if (q && (this.led ? this.sure_('where', w, q.claim) : walk.at.on)) { this.log('asks about somebody', `${q.name} ${q.asks}`); this.took(words, id); this.answers(q); return true; } const sum = ORDER.test(w) && /\$ ?\d|\b(?:dollars?|bucks)\b|\b(?:bill|invoice|estimate|price|quote)\b.*\bfor (?:\d|\w+ (?:hundred|thousand))/i.test(w) && !!this.talk.work.order(w), x = !q && !sum /* "send Klein a bill for $400": his own sum, and not what the job stands at */ && this.led && this.trade ? newsOf(w, this.whom ?? (/\b(?:him|her)\b/i.test(w) && ORDER.test(w) ? this.shown : undefined)) : undefined; if (x && this.sure_('news', w, x.claim)) { this.log('news about somebody', `${x.kind} ${x.who.firstName} ${x.who.lastName}`); this.took(words, id); this.happens(x); return true; } }
    if (w && this.now_ !== 'form' && this.now_ !== 'call' && lost(w) && !(this.led && !asksHow(w) && !/\b(?:mean|understand|clear|(?:are|r) you|explain|get it|for me|confus\w+|lost me)\b|^(?:it'?s|this is|that'?s|it is)(?: \w+){0,2} complicated\W*$/i.test(w) && (this.sense(w)?.sure ?? 0) >= 1.6) && (asksWhat(w) || (!wishes(w) && !(walk.at.on && page(w))))) { this.took(words, id); this.plain_(false, this.led && asksHow(w) ? HOW[idea] : ''); return true; }
    if (w && HOME.test(w) && !NOT.test(w) && !/\bdemo\b.{0,12}\b(?:data|system|version)\b/i.test(w) && (walks || this.now_ === 'his') && walk.at.on) { this.took(words, id); void this.close(); return true; }
    if (w && (this.led || (walk.at.on && this.trade)) && (this.led || walks || this.now_ === 'his') && this.now_ !== 'form' && this.now_ !== 'call' && this.now_ !== 'close') { const q = what(w); if (q && this.sure_('what', w, q.claim)) { this.log('what if', q.rule ?? q.place ?? q.path); this.real = now(); this.took(words, id); if (q.place) { this.needs(q.place, w); return true; } this.led?.other?.(); if (q.rule) { walk.begins_(); walk.finds({ path: q.path, line: q.line, n: 9, does: { rule: q.rule } }); this.walks(); } else this.opens_({ path: q.path, line: q.line }); return true; } const h = how(w); if (h && this.sure_('how', w, h.claim)) { this.log('asks how', h.line); this.real = now(); this.took(words, id); if (!h.path) { this.plain_(false, h.line); return true; } this.led?.other?.(); if (h.show && stage.can) { this.shows_(h); return true; } this.opens_({ path: h.path, line: h.line }, h.light); return true; } const x = counts(w); if (x && this.sure_('counts', w, x.claim)) { this.log('counts', x.line); this.real = now(); this.took(words, id); if (!this.trade) { this.guest = true; this.trade = 'any'; if (!walk.at.on || !walk.at.guest) walk.begins({ guest: true, places: [] }); } this.led?.other?.(); if (x.who) { walk.begins_(); walk.finds({ path: x.path, line: x.line, n: 9, opens: ['contact.open', { who: x.who }] }); this.walks(); } else { x.these?.(); this.opens_({ path: x.path, line: x.line }); } return true; } const g = can(w); if (g === null) { this.log('asks what it can', w); this.heardIt = words; return false; } if (g && this.sure_('can', w, g.claim)) { this.log('asks what it can', g.path); this.real = now(); this.took(words, id); if (!this.trade) { this.guest = true; this.trade = 'any'; if (!walk.at.on || !walk.at.guest) walk.begins({ guest: true, places: [] }); } if (g.pref) S().setPref(...g.pref); this.led?.other?.(); this.opens_({ path: g.path, line: g.line }); return true; } }
    if (w && (this.led || (walk.at.on && this.trade)) && (this.led || walks || this.now_ === 'his') && this.now_ !== 'form' && this.now_ !== 'call' && this.now_ !== 'close' && called(w)) { const g = page(w); if (g && !g.place && this.sure_('page', w, { knows: [SHOWS, g.by], also: AROUND, says: g.of })) { this.log('the page by its name', g.path); this.real = now(); this.took(words, id); if (!this.trade) { this.guest = true; this.trade = 'any'; if (!walk.at.on || !walk.at.guest) walk.begins({ guest: true, places: [] }); } this.led?.other?.(); this.opens_(g); return true; } }
    if (w && this.led && this.now_ !== 'form' && this.now_ !== 'call') { const y = this.follow(w, words, id); if (y !== undefined) return y; if (this.claims_(w, words, id)) return true; }
    if (w && this.guest && !this.led && this.nowKnown(words, id)) return true;
    if (w && this.since && this.puts(words, id)) return true;
    if (w && !this.trade && !this.led && this.finds(words, id)) return true;      // his business, somewhere in what he said
    { const y = wishes(w); if (w && this.trade && !(this.led && isAsked(w)) /* "How many jobs can one man do in a day?" tells nothing about his men */ && !(this.led && /\b(?:mistake|problem|wrong|trouble|hate|never|nobody|headache)\b/i.test(w)) && !(y?.kind === 'places' && y.places.length && !team(w)) && (!this.led || this.sure_('team', w, { knows: [TEAM, ...TRADES_()], always: true, many: true }) || (!team(w) && stepsIn(w).length > 1) || (!team(w) && !!todayIn(w))) && walk.tells(w, !!this.led, !!this.sounds)) { this.log('tells about himself', w); this.took(words, id); this.walks(); return true; } }
    { const c = walk.at.on && this.trade && (walks || this.now_ === 'his') ? connects(w) : undefined; if (c && this.sure_('connects', w, { knows: [SHOWS, ...CONNECTS], also: AROUND, always: true })) { this.log('asks if it connects', c); this.took(words, id); if (walk.connects(c.name)) this.walks(); else this.opens_({ path: '/settings/integrations', line: 'Sure. Our team sets that up with you.' }); return true; } }
    const y = wishes(w), order = ORDER.test(w) || asksIt(w) || !!this.talk.work.order(w); if (y && !(this.led && w.split(/\s+/).length > 3 && tells_(w)) && !(this.led && y.kind === 'places' && w.split(/\s+/).length > 3 && !/\b(?:show\w*|see|open|go to|take me|look\w*|give me|let me|want|need|bring|what about|how about|where (?:is|are))\b|,/i.test(w) && !namesIt(w)) /* "everything is by itself", "when is my next job": he names nothing he wants to see */ && !(this.led && this.sounds && w.split(/\s+/).length > 3 && !/\b(?:show\w*|see|open)\b/i.test(w)) && (!('places' in y && y.places.length) || !(this.led && /\bgive me an? \w+/i.test(w)) && this.sure_('places', w, { knows: [SHOWS, ...places.of(y.places)], also: AROUND, when: y.places.length === 1 && y.places[0] === 'day' ? 'span' : undefined, always: false })) && this.sees(words.trim().slice(-400), id, wishes(words.trim().slice(-400)) ?? y)) return true;
    const m = this.now_ === 'form' || this.now_ === 'call' || !w ? undefined : meets(w); if (m && this.meets(m, w, id)) return true; if (walks && ((sure(w) && !/^(?:ask|text|call|write|send)\b/i.test(w)) || /^(?:(?:ok(?:ay)?|yes|yeah|so|and|please)[,. ]+)*(?:go on|continue|keep going|go ahead)[.! ]*$/i.test(w))) { this.took(words, id); this.alone = 0; this.walks(); return true; } const way = this.now_ === 'form' || this.now_ === 'close' || (this.now_ === 'call' && !/stop|back|enough/i.test(w)) || (!w) ? undefined : this.way_(w); if (way && !(['want', 'business'].includes(this.now_) && !/^(everything|only|again|other|empty|slower)/.test(way))) return this.steers(way, w, id); if (walks && /^(?:(?:no+|nope|nah)[,. ]*)+$/i.test(w)) { this.took(words, id); this.walks(); return true; } /* no answer to that one: the next place */
    // any other page of his Kleegr, by its name
    if (!y && (walks || this.now_ === 'his') && walk.at.on && this.trade && !this.deal && (!this.led || ((order || WISH.test(w) || w.split(/\s+/).length < 4) && !/^(?:take a|is (?:this|it)|are you|do you have an? app)\b/i.test(w)))) { const g = page(w); if (g && this.sure_('page', w, { knows: [SHOWS, g.by], also: AROUND, says: g.of }) && !(this.led && ((asVerb(w) && !/^\W*ask ai\W*$/i.test(w)) || YESNO.test(w)))) { this.log('wants the page', g); this.took(words, id); this.opens_(g); return true; } }
    // he tells what goes wrong by him: the place that ends it stands there
    if ((walks || (this.now_ === 'his' && walk.at.on)) && !order && !this.led) { const l = told(w); if (l.length) { this.log('tells', l); this.took(words, id); walk.first(l.slice(0, 1)); this.walks(); return true; } }
    const no = this.refuses(w, id); if (no !== undefined) return no; const c = this.match(w); if (!c) { this.log(id ? 'free' : 'not sure', w); this.heardIt = words; return false; }
    this.taken = words; this.takenAt = now(); this.used = this.all; this.id = id; this.held = false; this.own = 0; this.log('answers', `${w} = ${c}`);
    this.go(c); return true;
  }
  /** The one gate (gate.ts): whatever happens in the same second goes through it. Something in his words that nobody took: then it's the next one's turn, and in the end the thinking part's. */
  /** What he said just now, and the sentence before. */ private lastly_ = { now: '', before: '', at: 0 };
  /** "Send Luis to Klein." "Tell Klein he's coming.": he is Luis, or Klein. Two people, one "he": nobody guesses. */
  private twoOf(w: string): boolean { if (!/\b(?:he|she|him|her|his)\b/i.test(w)) return false; const l = [...names()], has = (x: string) => l.filter((n) => new RegExp(`\\b${n.replace(/[^\p{L}'-]/gu, '.')}\\b`, 'u').test(x)), a = has(w), b = has(this.lastly_.before); if (!a.length || !b.length) return false; const one = (n: string) => S().contacts.filter((c) => c.lastName === n || c.firstName === n).map((c) => c.id).join() || n; return b.some((y) => !a.some((x) => one(x) === one(y))); }
  /** How he steers. "Take it off", while his Kleegr stands there: what "it" is he said before ("is the bus on the bill?"), and nobody clears the whole screen for that. */
  private way_(w: string) { const x = pace.hears(w); return this.led && x === 'empty' && /\b(?:it|this|that|them)\b/i.test(w) && !/\b(?:screen|everything|all|glass)\b/i.test(w) ? undefined : x; }
  /** A word of his own shows a page only when he plainly wants to see that: no "tell the teacher", no "is the permit in?", which wants a yes or a no. */
  private sees_(w: string, of: string | undefined): boolean { return !(this.led && (asVerb(w) || YESNO.test(w))) && this.sure_('his own word', w, { knows: [SHOWS], also: AROUND, says: of }); }
  private sure_(by: string, w: string, c: Claim = {}): boolean { if (!this.led) return true; const l = open_(w, c); if (by !== 'order' && by !== 'where' && by !== 'news' && goesOn(w)) l.push('it goes on'); if (/^(?:order|news)$/.test(by) && this.twoOf(w)) l.push('he or the other one'); if (/^(?:counts|his own word|what|how)$/.test(by) && this.whom && /^\W*(?:(?:and|so|but) )?(?:what|how|when|which|is it)\b/i.test(w) && w.trim().split(/\s+/).length < 4 && !/\b(?:i|me|my|we|our)\b/i.test(w)) l.push('about whom'); /* "Did Stern send everything?" "What's missing?" */ if (l.length) this.log('not sure', `${by}: ${l.join(', ')}`); return !l.length; }
  private took(words: string, id: string | null) { if (id) this.talk.line.quiet(id); this.taken = words; this.takenAt = now(); this.used = this.all; this.held = false; this.own = 0; }
  /** Which one of the picks does he mean? */
  private match(w: string): string | undefined {
    const n = w.split(/\s+/).length, asks = ASKS.test(w), l = this.now_ === 'story' ? [...this.open, ...(visit.at().also ?? [])] : this.open; if (this.now_ === 'form' || this.now_ === 'call' || !w) return undefined; if (this.led && this.now_ !== 'close') return HOME.test(w) && !NOT.test(w) ? DEMO : undefined;
    // "the second one", "number three", "the last": he reads them off the screen
    const nth = n < 6 && l.length > 1 ? w.toLowerCase().match(/^(?:(?:ok(?:ay)?|um+|yeah|yes|that'?s|probably|maybe|i think|definitely)[, ]+)*(?:the |number )?(first|one|second|two|third|three|last|middle|top|bottom)(?: one)?(?: (?:please|for sure|definitely|sounds like me|is me|i think))?[.! ]*$/)?.[1] : undefined; if (nth && !(nth === 'one' || nth === 'two' || nth === 'three') || (nth && /number/i.test(w))) return l[{ first: 0, one: 0, top: 0, second: 1, two: 1, middle: 1, third: 2, three: 2, last: l.length - 1, bottom: l.length - 1 }[nth!] ?? 0];
    if (this.now_ === 'want' || this.now_ === 'business' || ((this.now_ === 'free' || (this.now_ === 'his' && !this.deal)) && !this.trade)) {
      const own = signs(w, this.trade), t = tradeOf(w)?.key ?? '', x = ORDER.test(w) && !/\b(more|new) (customers|clients|work|jobs|business)\b|get(ting)? paid/i.test(w) ? undefined : WANTS.find((y) => WANT[y.key].test(w)); if (asks && !x) return undefined; const kind = this.here && Object.keys(this.here).find((k) => k !== 'More' && bag(k).some((y) => bag(w).includes(y)) && typeof this.here![k] !== 'string');
      if (t) this.word = cap(w.match(CALLS)?.[0].toLowerCase() ?? HIS[t] ?? '');
      if (x) { this.his = w; if (t) this.trade = t; return x.pick; } if (t) { this.trade = t; if (!this.want && (n > 4 || HURRY.test(w))) this.his = w; return '@business'; } if (kind) return kind; if (tradeAsk(w)) return '@which';
      // nobody prepared it: it stands there at once all the same, out of his own words (lane 12)
      if (!ORDER.test(w) && !NOT.test(w) && !TROUBLE.test(w) && saysBusiness(w) && (own || this.now_ === 'business' || this.now_ === 'want' || /^(i|we|i'?m|my|it'?s)\b/i.test(w))) { this.trade = tradeFrom(w).key; return '@business'; } return undefined;
    }
    if (this.now_ === 'his' && this.to && !WISH.test(w) && !asks && n < 9) { const mine = bag(w), hit = l.map((p) => ({ p, n: bag(p).filter((x) => mine.includes(x)).length })).sort((a, b) => b.n - a.n)[0]; if (hit?.n && !l.some((x) => x !== hit.p && bag(x).filter((y) => mine.includes(y)).length === hit.n)) return hit.p; }
    if (this.now_ === 'his') { const d = this.deal, hit = l.find((x) => w.toLowerCase().replace(/[^a-z ]/g, '').trim() === x.toLowerCase().replace(/[^a-z ]/g, '')); return HOME.test(w) ? DEMO : hit ?? (d && sure(w) ? d.yes : undefined); }
    if (HOME.test(w) && l.includes(DEMO)) return DEMO; const many = w.match(MANY); if (many?.[1]) this.kept = many[1].toLowerCase();
    if (this.now_ === 'close') return NO.test(w) || /later|think about it|not now|something else/i.test(w) ? ELSE : /scan|code|camera/i.test(w) ? 'Scan' : /text|number|email/i.test(w) && l.includes('Text me') ? 'Text me' : /here|\bnow\b|screen/i.test(w) || sure(w) ? 'Right here' : undefined;
    if ((this.now_ === 'story' || this.now_ === 'phone') && !l.some((x) => /together/.test(x)) && /\bput (it|this|that|them|everything) (all )?together\b|(show|see) (me )?(all of it|the whole thing)\b/i.test(w)) return '@end';
    if (this.now_ === 'phone') return /listen|loud|you do/i.test(w) ? 'Let me listen' : /call|\btry\b/i.test(w) || sure(w) ? 'Call' : undefined;
    if (this.now_ === 'story' && visit.at().offer) return sure(w) ? l[0] : l.find((x) => x.toLowerCase() === w.toLowerCase().replace(/[^a-z' ]/g, '').trim());
    if (asks && n > 5) return undefined; if (ORDER.test(w) && !sure(w) && (n > 3 || this.now_ === 'walk')) return undefined; /* "Take that back" is never "How long does it take?" */ const mine = bag(w), hits = l.map((p) => ({ p, n: bag(p).filter((x) => mine.includes(x)).length })).sort((a, b) => b.n - a.n)[0]; if (hits?.n) return hits.p; if (/by (it|them)sel(f|ves)|automatic|without me/i.test(w) && l.includes('By itself, please')) return 'By itself, please';
    const sum = l[0]?.startsWith('$') ? num(w) : undefined; if (sum) return `$${sum}`; if (asks) return undefined; if (((YES.test(w) || NO.test(w)) && n < 7) || (many && n < 9 && !WISH.test(w))) return l[0]; return undefined;
  }
  touched(on: boolean) { this.stir = now(); this.finger = on; }

  // ── the way ──
  private go(say: string) {
    this.nudged = 0; const w = WANTS.find((x) => x.pick === say); if (w && this.now_ !== 'close') { this.want = w.key; this.into(); return; } if (say === '@business') { this.into(); return; } if (say === '@which') { void this.speak(tradeAsk(this.words)?.question ?? '', this.turn); return; }
    const to = this.now_ === 'business' || this.now_ === 'want' ? this.here?.[say] : undefined; if (to === TYPE) { const my = this.turn; this.ask(WRITE, []); writes(); void this.speak('What do you do?', my).then(() => { if (my === this.turn) this.asked = now(); }); return; } if (typeof to === 'string') { this.trade = to; this.into(); return; } if (to) { this.here = to as Record<string, unknown>; const q = which(to), my = this.now_ === 'want' ? this.begins('business') : this.turn; this.ask(q, Object.keys(this.here), q); if (say !== 'More') void this.speak(q, my).then(() => { if (my === this.turn) this.asked = now(); }); return; }
    if (say === ELSE) { this.other(this.now_ === 'close'); return; }
    if (this.now_ === 'close') { void this.form(say === 'Scan' ? 'code' : say === 'Text me' ? 'link' : 'type'); return; } if (this.now_ === 'phone' && say === '@end') { this.begins('story'); void visit.to('end').then((r) => this.after(r)); return; } if (this.now_ === 'phone') { if (say === DEMO) void this.close(); else void this.ring(say !== 'Call'); return; }
    if (this.now_ === 'walk') { if (say === DEMO) void this.close(); else if (!this.sees(say, null)) { const y = pace.hears(say); if (y) this.steers(y, say, null); } return; }
    if (this.now_ === 'his') {
      const d = this.deal, q = this.to, way = d && say === d.yes ? undefined : pace.hears(say);
      if (d && say === d.yes) { this.deal = null; mind.hears(); const my = this.begins('his'); this.ask('', []); void (async () => { await this.pause(150); if (my === this.turn) await d.run(); })(); return; }
      if (d && say === NOTNOW) { this.no_.push(d.q); mind.no(this.trade, d.key ?? 'that'); this.log('refuses', say); this.deal = null; this.begins('his'); this.turns_(); return; }
      if (q && q.picks.includes(say)) { this.begins('his'); this.to = null; mind.hears(); this.whatElse('', answer(this.trade, q.key, say, mind.known()) ?? mind.now(this.trade, this.want || undefined, true)); return; }
      if (say === DEMO) { void this.close(); return; } if (this.sees(say, null)) return; if (way) this.steers(way, say, null); return;
    }
    if (this.now_ !== 'story') return; if (visit.busy && !visit.at().his) { this.later = say; return; } if (say === DEMO) { void this.close(); return; } if (say === '@end') { void visit.to('end').then((r) => this.after(r)); return; } if (visit.goes(say) === 'phone') { void this.phone(say !== 'My phone rings'); return; } void visit.pick(say).then((r) => this.after(r));
  }
  private after(r: At & { demo?: boolean; else?: boolean; no?: boolean; own?: boolean }) { if (r.no) { this.no_.push(r.asks ?? ''); this.stops(); mind.no(this.trade); this.begins('his'); this.turns_(); } else if (r.demo) void this.close(); else if (r.else) this.other(); }
  /** He goes somewhere else: what still runs on the old page ends there. */ private stopper = new AbortController();
  private begins(n: Now) { this.stopper.abort(); this.stopper = new AbortController(); this.now_ = n; this.saying = false; this.asked = 0; this.stir = now(); return ++this.turn; }

  /** He said what he wants, and what he does. Nothing comes by itself: she offers the one thing that answers it, and waits for his yes. */
  private into(said = this.words) {
    if (this.led) { if (this.trade && this.trade !== 'any') this.hands_(this.trade); return; } if (this.trade !== 'any') this.guest = false; const w = WANTS.find((x) => x.key === this.want); if (!w && !this.trade) { void this.wants('open.hi'); return; }
    if (!this.trade) { const my = this.begins('business'); this.stood = nowIndustry()?.key ?? ''; this.here = GROUPS; this.ask(BUSINESS, Object.keys(GROUPS), BUSINESS); void (async () => { if (!(await this.say(TROUBLE.test(this.his) ? 'biz.trouble' : `want.${w!.key}`, my))) return; await this.say('biz.ask', my); if (my === this.turn) this.asked = now(); })(); return; }
    if (this.trade !== 'any' && !this.since) this.since = { at: now(), all: this.used, words: this.taken, key: this.trade }; else this.since = null;
    // his business is known: his whole Kleegr stands there, and it's shown (Chaim after his first talk, Dec 25). What he named or what goes wrong by him comes first
    if (this.trade !== 'any' && tradeOf(this.talk.memory.does)?.key !== this.trade) this.talk.be(this.trade); const words = this.his, x = wishes(words), l = x && 'places' in x ? x.places : []; this.his = ''; visit.end(); if (this.want) this.seen.add(this.want); pace.knows({ want: this.want }); this.began++;
    walk.begins({ wants: this.want || undefined, places: l, hurts: told(words), no: x && 'no' in x ? x.no : [], said: `${said} ${words}` }); if (this.hasty || HURRY.test(words)) walk.row(3); this.hasty = false; this.walks();
  }
  // ── his Kleegr stands there, and it's shown (walk.ts) ──
  /** Nobody said a word to so many places in a row. */ private alone = 0; /** He said stop: it rests until he says something, his customers too. */ private stopped = false; private rests: (() => void) | undefined; private moves_() { this.stopped = false; this.rests?.(); this.rests = undefined; }
  /** He said something and nobody has it yet: nothing new comes before that. */ private get open_words() { return !!this.words && this.over !== this.words && this.taken !== this.words && (this.heardIt === this.words || now() - this.wordsAt < 3000 * this.pace); }
  /** The next place: something moves, one short line, one question about his day. `silent`: it just comes. */
  private walks(silent = false): void {
    if (this.guest && this.round >= 3 && !walk.at.row && !walk.at.named.length && manner.goes) { this.round = 0; const my = this.begins('business'); this.stood = nowIndustry()?.key ?? ''; this.here = GROUPS; this.nudged = 0; this.ask('', Object.keys(GROUPS), BUSINESS); void this.say('guest', my).then(() => { if (my === this.turn) this.asked = now(); }); return; } this.round++;
    if (walk.built && !walk.at.queue.length && !this.guest && !this.demos && !this.no && !mind.noes && !silent && manner.goes && !walk.at.row && !walk.at.named.length) { this.demos++; const my = this.begins('his'), q = Lines.take('walk.demo') || SAYS['walk.demo'][0]; this.to = null; this.nudged = 0; this.deal = { q, yes: DEMO, run: () => this.close(), key: 'demo' }; this.ask('', [DEMO, MORE]); void this.speak(q, my).then(() => { if (my === this.turn) this.asked = now(); }); return; }
    if (this.demos && !walk.at.queue.length && !walk.at.over && !this.twice) { this.twice = true; walk.again(); }      // he saw his six and says nothing: there's more, and the screen goes on moving, without her voice as long as nobody speaks
    const my = this.wire(), quiet = silent || manner.speaks === 'never' || (manner.speaks === 'answers' && !walk.at.named.length && now() - this.wordsAt > 9000 * this.pace) || (this.twice && this.alone > 0 && !walk.at.named.length); this.nudged = 0;
    void (async () => {
      const on = await walk.next(quiet); if (my !== this.turn) return; if (!on) { this.now_ = 'his'; this.ask('', this.more()); this.nudged = 1; if (!walk.at.over) { walk.at.over = true; if (manner.speaks === 'all') await this.say('walk.over', my); } if (my === this.turn) this.asked = now(); return; }
      if (!manner.goes && !walk.at.row && !walk.at.named.length) { this.now_ = 'his'; this.nudged = 1; this.asked = now(); return; }      // one at a time: the next comes when he presses or says something
      await this.pause(walk.at.row || walk.at.quick ? 600 : walk.at.his || now() - this.wordsAt < 8000 * this.pace ? 4200 : 1900); if ((await this.free(my)) && !this.open_words) this.walks(); else if (my === this.turn) this.asked = now();
    })();
  }
  /** "What do you mean?", "I don't understand": everything stops, the page stays, and one plain sentence says what he's looking at. Nothing changes, nothing is asked, and it goes on when he says or presses something. */
  private plain_(what = false, how = '') {
    const again = what || this.dull > 0 && now() - this.dullAt < 40_000 * this.pace; this.dull = again ? this.dull + 1 : 1; if (!again || what && this.dull < 2) this.dullSaid = ''; this.dullAt = now(); this.stops(); this.card(false); const n = this.now_, first = !walk.at.on && (n === 'want' || n === 'business'), my = this.begins(first ? n : 'his'); this.deal = this.to = null; this.held = false; this.nudged = first ? 1 : 2; this.stopped = !first; this.log('explains', nav.path());
    if (!first) this.ask('', this.more()); const p = this.dull > 2 && this.dull % 2 ? EASY : plainly(nav.path(), again || !walk.at.on), t = how || (p !== this.dullSaid ? p : this.led ? HOW[idea] : EASY); /* never the same sentence twice in a row */ this.dullSaid = t; void this.speak(t, my).then(() => { if (my === this.turn) this.asked = now(); });
  }
  private dull = 0; private dullAt = 0; private dullSaid = ''; private twice = false;
  private wire(): number { const p_ = nav.path(); if (this.pages_[this.pages_.length - 1] !== p_) this.pages_ = [...this.pages_.slice(-9), p_]; const my = this.begins('walk'); this.deal = null; this.to = null; this.open_ = ''; this.orders = false; walk.use({ pace: this.pace, say: (l) => this.speak(l, my), ask: (p, says) => this.ask('', p, says) }); return my; }
  /** "I want to see the system", "scheduling, invoicing, billing", "not a call", "you're not showing me anything": it stands there at once, without the thinking part. */
  private sees(w: string, id: string | null, x: Wish | undefined = wishes(w)): boolean {
    const n = this.now_; if (!x || n === 'form' || n === 'call' || n === 'off' || n === 'free' || (!this.trade && (tradeOf(w) || WANTS.some((y) => w.toLowerCase().replace(/[^a-z ]/g, '').endsWith(y.pick.toLowerCase()))))) return false;
    if (this.led && x.kind === 'not' && w.split(/\s+/).length > 5) return false; if (this.led && !('places' in x && x.places.length)) { this.took(w, id); if (x.kind === 'alarm') this.more_(); else if (x.kind !== 'not') this.plain_(true); return true; }      // "what can it do?", "show me the system": it stands there already, so she says in one sentence what it is
    this.log('wants to see', x); if (id) this.talk.line.quiet(id); this.taken = w; this.takenAt = now(); this.used = this.all; this.held = false; this.own = 0; this.alone = 0; mind.hears(); const l = 'places' in x ? x.places : [], no = 'no' in x ? x.no : [];
    if (this.breath && this.trade && walk.at.on && x.kind === 'places' && l.length && !no.length) { const more = places(`${this.sofar} ${w}`).filter((p) => !this.named.includes(p)); this.named.push(...more); walk.adds(more); if (n !== 'walk' || !walk.at.busy) this.walks(); return true; }      // the next one in the same sentence comes behind the last one
    if (this.breath && x.kind === 'alarm' && !l.length && walk.at.on && walk.at.busy) { walk.row(1); return true; }      // "you're not showing me anything", and what he named before it is just coming
    if (!this.trade || this.guest) { this.tours(l); return true; } if (x.kind === 'system' && !no.length && walk.at.on && walk.at.busy && walk.at.seen.length < 2) return true; /* "I'm a plumber. What can you give me": it's just coming */
    this.card(false); if (visit.at().trouble) { this.was = visit.at().trouble; visit.stop(); } visit.end(); if (!walk.at.on) walk.begins({ wants: this.want || undefined }); for (const k of no) walk.not(k); walk.wants(l); this.walks(x.kind === 'alarm'); return true;
  }
  /** A page that isn't a place of the walk. It stands there, one short line, and after a while the walk goes on. */
  /** "How do I send an invoice?": he shows it, press by press, and says it while he does it (shows/). It can't be shown right now: the page and one sentence, as before. */
  private shows_(h: How) { const my = this.wire(); this.alone = 0; mind.hears(); this.now_ = 'his'; void this.talk.work.run('show.how', { what: h.show }, new AbortController().signal).then((r) => { if (!r.ok) { if (my === this.turn) this.opens_({ path: h.path, line: h.line }, h.light); return; } if (my !== this.turn) return; this.nudged = 0; this.orders = false; this.ask('', this.more()); this.asked = now(); }); }
  private opens_(g: Page, light?: string) { if (g.place) { walk.wants([g.place]); this.walks(); return; } const my = this.wire(); this.alone = 0; mind.hears(); void walk.page(g.path, g.line).then(async () => { if (my !== this.turn) return; lightUp(light); this.now_ = 'his'; this.nudged = 0; this.orders = false; this.ask('', this.more()); this.asked = now(); }); }
  /** "Make it quick, I got two minutes, I'm a builder. Show me invoicing": his business is one part of it, and the rest counts too. */
  private finds(words: string, id: string | null): boolean {
    if (!['want', 'business', 'his'].includes(this.now_)) return false; const l = words.trim().split(/(?<=[.!?;])\s+|,\s+|\s+(?:but|and)\s+(?=(?:i|we|my)\b)/i).filter((x) => x.trim()); if (l.length < 2) return false;
    for (const c of [...l.filter((y) => !others(y)), ...l.filter(others)]) { if (asksIt(c) || (ORDER.test(c) && !WORK.test(c)) || TROUBLE.test(c) || NOT.test(c)) continue; const t = tradeOf(c)?.key ?? (/^(?:i|we|it'?s|my)\b/i.test(c) && WORK.test(c) && saysBusiness(c) ? tradeFrom(c).key : ''); if (!t) continue; this.log('finds his business', c); this.took(words, id); this.trade = t; this.his = words; this.into(); return true; } return false;
  }
  private guest = false; /** So many places since he was asked. */ private round = 0;
  /** He doesn't say what he does, or he wants to see it first: he's shown around the real pages all the same, and after every two of them she asks again. */
  private tours(l: Place[] = []) { this.guest = true; this.trade = 'any'; this.his = ''; this.round = 0; this.card(false); const one = !!this.led && l.length === 1; if (!walk.at.on || !walk.at.guest) walk.begins({ guest: true, places: one ? [] : l }); else if (l.length && !one) walk.wants(l); if (one && !walk.first(l)) walk.wants(l); /* one sentence, about what happens there */ this.walks(); }
  /** Now he says it, in the middle of it. */
  private nowKnown(words: string, id: string | null): boolean {
    const w = words.trim(), own = this.now_ === 'business' || w.split(/\s+/).length < 5; const l = [w, ...w.split(/(?<=[.!?;])\s+|,\s+/)];
    for (const c of l) { if (!c.trim() || employs(c) || asksIt(c) || (ORDER.test(c) && !WORK.test(c)) || NOT.test(c)) continue; const t = tradeOf(c)?.key ?? ((own && c === w) || (/^(?:i|we|it'?s|my)\b/i.test(c) && WORK.test(c)) ? (saysBusiness(c) && !TROUBLE.test(c) && !sure(c) && !pace.hears(c) && !wishes(c) && !page(c) && !meets(c) ? tradeFrom(c).key : '') : ''); if (!t) continue; this.log('now he says his business', c); this.took(words, id); this.guest = false; this.trade = t; this.word = cap(c.match(CALLS)?.[0].toLowerCase() ?? HIS[t] ?? ''); this.his = w; this.into(); return true; } return false;
  }
  /** He turned two things down, or he wants something else: he says what, and the names of what he didn't see stand there. */
  private chooses(line = 'no.one') { if (this.led) { this.begins('his'); this.nudged = 1; this.asked = now(); return; } const my = this.begins('his'); this.deal = null; this.to = null; this.nudged = 1; this.ask('', [...walk.names(2), DEMO]); void this.say(line, my).then(() => { if (my === this.turn) this.asked = now(); }); }
  private async wants(line: string) { const my = this.begins('want'); canvas.clear(); this.asksFirst(); await this.say(line, my); if (my === this.turn) this.asked = now(); }
  /** Something else than what stands there. `demo`: he doesn't want to sign up now. */
  private other(demo = false) { if (walk.at.on && this.trade) { this.card(false); if (demo && ++this.no > 1) { const my = this.begins('his'); this.nudged = 1; this.ask('', [...walk.names(2), DEMO]); void this.say('close.bye', my).then(() => { if (my === this.turn) this.asked = now(); }); } else if (demo) this.walks(); else this.chooses(); return; } this.card(false); this.stops(); if (demo) this.no++; if (!useCanvas.getState().mine) canvas.on(); /* all of his Kleegr stands there: it stays */ this.begins('his'); this.deal = null; this.to = null; if (demo && this.no > 1) { this.ask('', this.more()); void this.say('close.bye', this.turn); return; } if (!demo && !useCanvas.getState().mine) canvas.clear(); if (!this.trade) { void this.wants('else.ask'); return; } if (!demo) { this.whatElse(); return; } this.ask('', this.more()); this.nudged = 1; const my = this.turn; void this.say('demo.more', my).then(() => { if (my === this.turn) this.asked = now(); }); }
  private seen = new Set<Want>(); private stood = ''; /** The word he himself has for his business, only when he said it. */ private word = ''; private heardOnly = false; private offered = false;

  /** The words of the visit, one after the other, and never over him. */
  private says: Says = async (what, p, place) => {
    if (!this.on) return; if (!this.voice() && this.opens) await this.opens; const my = this.turn; if (place === 'phone' && what === 'then' && this.voiced) await this.back(my); if (!this.voice()) return; this.voiced = true; if (this.want) this.seen.add(this.want);
    if (what === 'offer') { this.asked = 0; if (!(await this.free(my))) return; await this.speak(p.offer!, my); if (my === this.turn) this.asked = now(); return; }
    if (what === 'touch' || what === 'good') { await this.say(`touch.${what === 'touch' ? 'ask' : 'good'}`, my); return; }
    if (place === 'phone' && what === 'first') return;      // that's said already, before he picked how
    if (place === 'phone' && what === 'then') { await this.pause(500); await this.say(!this.when ? 'phone.over' : this.heardOnly && Lines.has('phone.heard') ? 'phone.heard' : 'phone.booked', my); return; }
    if (what === 'first') { const nice = !this.began++ && this.word ? Lines.take('biz.nice', { trade: this.word }) : ''; await this.speak(nice ? `${nice} ${p.first}` : p.first, my); this.tells(p); return; }
    if (what === 'turn') { if (p.turn) await this.speak(p.turn, my); return; }
    if (what === 'then') { if (p.then) await this.speak(this.second(p), my); await this.pause(900); if (place === 'end') void this.ends(my); return; }
    if (place === 'end') return; this.asked = 0; if (!(await this.free(my)) || visit.busy) return; if (p.asks) await this.speak(p.asks, my); if (my !== this.turn || visit.busy) return; this.asked = now();      // the question first, and only then it counts how long he's quiet
    if (!p.asks && p.turn && my === this.turn && this.open[0] === 'My phone rings') { await this.pause(700); if (my === this.turn && !visit.busy) await this.say('phone.offer', my); this.asked = now(); }      // he signed. What could come next she offers, it doesn't come by itself
  };
  /** The first wording is the best one, the others are for the second time. */
  private second(p: Piece) { const n = this.times.get(p) ?? 0, l = [p.then!, ...(p.or ?? [])]; this.times.set(p, n + 1); return l[n % l.length]; }
  private times = new Map<Piece, number>(); private voiced = false;

  /** A customer calls, and the office's own AI picks up. She never calls anybody herself: he is the customer, or he listens. */
  private async phone(itself = false) { const my = this.begins('phone'); this.when = ''; this.ask('', []); if (!(await this.say(itself ? 'phone.lead.itself' : 'phone.lead', my))) return; await this.pause(350); if (my !== this.turn) return; this.ask('', ['Call', 'Let me listen', DEMO]); await this.say('phone.ask', my); if (my === this.turn) this.asked = now(); }
  private async ring(listens: boolean) {
    const my = this.begins('call'); this.ask('', []); this.heardOnly = listens; if (listens) { if (!(await this.say('phone.listen', my))) return; this.now_ = 'story'; this.after(await visit.to('phone')); return; }
    const r = await this.talk.work.run('call.comes-in', { answered: 'himself', why: '' }, new AbortController().signal); this.log('does', r.did || r.say); if (!r.ok && my === this.turn) { void this.hungUp(); }
  }
  /** He hung up. Our voice comes back, and what stands there now is what counts. */
  private async hungUp() {
    if (visit.at().trouble) { this.begins('story'); if (!visit.busy) await visit.rang(); return; }
    const my = this.begins('his'); this.when = ''; this.ask('', []); await this.back(my); if (my !== this.turn || !this.voice()) return; await this.pause(500); await this.say(this.when ? 'phone.booked' : 'phone.over', my); if (my !== this.turn) return; this.ask('', this.more()); this.nudged = 0; this.asked = now();
  }
  /** Our voice closed for the call, it's back in a second or two. And what stands in the calendar since then. */
  private async back(my: number) {
    for (let i = 0; i < 50 && !this.voice(); i++) await new Promise((r) => setTimeout(r, 200)); if (my !== this.turn) return;
    const a = S().appointments.filter((x) => Date.now() - +new Date(x.createdAt ?? 0) < 6 * 60_000).sort((x, y) => +new Date(y.createdAt ?? 0) - +new Date(x.createdAt ?? 0))[0]; this.when = a ? spoken(new Date(a.startTime)).replace(/:00 (AM|PM)/, ' $1') : '';
  }
  /** It came together. What that is, and then the free demo. */
  private async ends(my: number) { if (!(await this.say('end.then', my))) return; await this.pause(1100); if (!(await this.say('end.team', my))) return; await this.pause(1300); if (my !== this.turn) return; this.was = visit.at().trouble; this.begins('his'); if (this.no) { this.ask('', this.more()); this.asked = now(); return; } const t = Lines.take('close.ask') || 'Want that for real?'; this.offer(t, DEMO, () => this.close(), 'demo'); }
  /** He wants it: the offer, and right here. */
  async close(line = '') {
    const my = this.begins('close'), k = visit.at().trouble || this.was; this.deal = null; this.to = null; this.offered = false; this.ask('', this.ways); if (line) { this.card(false); await this.say(line, my); if (my === this.turn) this.asked = now(); return; }
    this.card(true); if (!(await this.say('close.offer', my))) return; this.offered = true; /* only when he heard all of it */ this.asked = now(); await this.say(this.sends ? 'close.how' : Lines.has(`close.${k}`) ? `close.${k}` : 'close.any', my);
  }
  /** What he gets, big and in Chaim's own words, in the second she says it (P7). The form comes under it, on the same card. */
  private card(on: boolean) { if (on) closing.open(); else if (useFrame.getState().signs) closing.close(); }
  private form(way: 'type' | 'code' | 'link') { const my = this.begins('form'); /* he said yes before he heard what he gets */ if (!this.offered) { this.offered = true; void this.say('close.offer', my); } this.log('form', closing.open({ way })); }
  /** The sign up went out, or it didn't. */
  booked(ok: boolean) { if (!this.on) return; const my = this.begins('close'); this.ask('', [ELSE]); this.asked = now(); void this.say(ok ? 'close.booked' : 'close.failed', my); }

  // ── saying it ──
  private pause(ms: number) { return new Promise<void>((r) => setTimeout(r, ms * this.pace)); }
  /** Until he's done, with his finger or with what he says. */
  private async free(my: number) { while (my === this.turn && (this.held || this.finger)) await new Promise((r) => setTimeout(r, 80)); return my === this.turn; }
  private async say(key: string, my: number): Promise<boolean> { if (this.led && ASKLESS[key] !== undefined) { const q = ASKLESS[key]; return q ? this.speak(q, my) : my === this.turn; } const own = SAYS[key], t = Lines.take(key, { n: this.kept || undefined, when: this.when || undefined }) || (own ? own[this.said_[key] = ((this.said_[key] ?? -1) + 1) % own.length] : ''); if (!t || !this.voice()) return my === this.turn; return this.speak(t, my); }
  private said_: Record<string, number> = {};
  /** One sentence or two, and it comes back when they're said. He cuts in: then he's first. `how`: not word for word, but told like this. */
  private async speak(t: string, my: number, how = ''): Promise<boolean> {
    if (!(await this.free(my)) || !this.voice()) return my === this.turn; const n = how ? 3 : t.split(/\s+/).length, from = now(), end = from + 4500 + Math.min(16, t.split(/\s+/).length) * 480; this.got = ''; this.saidAt = 0; for (let i = 0; i < 15 && this.hushed && this.talk.line.level() > 0.04; i++) await this.pause(80); this.saying = true; this.own = 0; this.loud(true); this.log('says', t); this.talk.line.tell(/* nobody to say it aloud: then it's read, and only the sentence itself */ this.talk.line.paper ? t : how || Lines.take('form.say', { t }) || `Say exactly this and nothing else: "${t}"`, this.id); this.id = null;
    await this.until(my, n, from, end); await this.pause(260); if (my === this.turn) this.saying = false; return this.free(my);
  }
  private async until(my: number, n: number, from: number, end: number) { while (my === this.turn && this.voice() && now() < end) { await new Promise((r) => setTimeout(r, 60)); if (this.wordsAt > from && this.held) break; if (this.saidAt && this.got.trim().split(/\s+/).length >= n * 0.75 && now() - this.saidAt > 420 * this.pace && this.talk.line.level() < 0.04) break; } }
  /** He asked something, now the voice may talk by itself. Else one hears it only while it says a line of the visit: whatever comes into its head in between stays there. */
  private mine() { this.own = now(); this.loud(true); }
  private loud(on: boolean) { if (this.hushed !== on) return; this.hushed = !on; this.talk.line.hush(!on); }
  private gate() {
    const t = now(), line = this.talk.line, k = this.pace; if (line.level() > 0.04) this.calm = t; const still = t - Math.max(this.calm, this.saidAt); if (this.own && !this.talk.thinks && (this.saidAt > this.own ? still > 1500 * k && t - this.wordsAt > 1500 * k : t - this.own > 9000 * k)) this.own = 0;
    if (this.now_ === 'free' || this.saying || this.own) this.loud(true); else if (!this.hushed && still > 600 * k) this.loud(false); else if (this.hushed) line.hush(true);
  }
  /** So that a free question gets an answer that fits what stands there. */
  private tells(p: Piece) { this.talk.line.know(`On the screen now: ${Object.values(p.sight).filter((v) => typeof v === 'string').join(', ') || 'a piece of Kleegr'}. He can pick: ${(p.picks ?? []).map((x) => x.say).join(', ') || 'nothing yet'}.`); }

  /** Five times a second: did he finish, does it have to go on, is he still there? */
  private tick() {
    if (this.stopped && this.now_ === 'his') this.nudged = Math.max(1, this.nudged); const t = now(), k = this.pace, line = this.talk.line; if (useCanvas.getState().voice !== this.voice()) useCanvas.setState({ voice: this.voice() }); if (!this.voice() || this.chats) { this.stir = t; return; } this.gate(); const quiet = t - Math.max(this.wordsAt, this.saidAt);
    // he said something, and the voice didn't hand it over: then the page does it itself
    if (this.heardIt && this.words && this.heardIt === this.words && this.over !== this.words && !this.talk.thinks && (!this.own || (!!this.led && this.saidAt < this.own)) && this.now_ !== 'form' && this.now_ !== 'call' && t - this.wordsAt > (this.led && !minds(this.words) && !isAsked(this.words) ? 1300 : 2400) * k && (this.saidAt < this.wordsAt || (this.now_ === 'walk' && !this.saying))) { const w = this.words; this.heardIt = ''; this.log('nobody handed it over', w); if (!this.hand('', this.all)) this.talk.think(); }
    // he waits, and nothing came yet: one word that a person would say too, and not again for a while
    if (this.led && this.talk.thinks && !this.saying && t - this.wordsAt > 2600 * k && this.came < this.wordsAt && this.saidAt < this.wordsAt && t - this.wait_ > 25_000 * k && this.words.split(/\s+/).length > 2) { this.wait_ = t; this.lines((my) => this.speak('One second.', my)); }
    if (this.held && quiet > 1300 * k && line.level() < 0.04 && !this.talk.thinks) { this.held = false; this.stir = t; }
    if (this.finger || this.now_ === 'form' || this.now_ === 'call' || visit.busy) this.real = t;
    if (this.finger || this.now_ === 'form' || this.now_ === 'free' || this.now_ === 'call' || this.talk.thinks || visit.busy || (!this.asked && !this.led)) { this.stir = t; return; } if (this.saidAt > this.stir) this.stir = this.saidAt; const still = t - Math.max(this.stir, this.asked);
    // an idea leads: she says nothing by herself. Nobody spoke and nobody touched the glass for a long while: he's gone
    if (this.led) { if (!this.saying && (t - Math.max(this.real, this.toldAt) > 60_000 * k || t - this.real > 150_000 * k /* she answers the hall now and then, and still nobody's there */)) { this.log('left'); this.talk.next(); } return; }
    // the brain understood what he does, and opened it
    const k0 = this.now_ === 'business' ? nowIndustry()?.key ?? '' : ''; if (k0 && k0 !== this.stood && !this.held && !this.talk.thinks) { this.trade = k0; this.into(); return; }
    // nothing stands open any more, and he looks: once, after a while, she asks what else
    if (walk.at.on && this.trade && this.alone < 5 && !this.open_words && manner.goes && !this.stopped && ((this.now_ === 'walk' && !walk.at.busy && still > 5000 * k) || (this.now_ === 'his' && !this.nudged && still > (this.orders || t - this.handed < 30_000 * k ? 16_000 : this.deal ? 11_000 : 6000) * k))) { this.alone++; this.stir = t; this.walks(); return; }
    if (this.now_ === 'his' && !this.deal && !this.nudged && still > 9000 * k && !(walk.at.on && this.trade && manner.goes && this.alone < 5)) { this.nudged = 1; this.stir = t; if (this.orders) { const my = this.turn; this.ask('', this.more()); void this.say('his.else', my).then(() => { if (my === this.turn) this.asked = now(); }); } else this.whatElse(); return; }
    if ((this.now_ === 'want' || this.now_ === 'business') && (!this.trade || this.guest) && this.alone < 3 && this.nudged >= (this.guest ? 0 : 1) && still > 6000 * k) { this.alone++; this.stir = t; this.tours(); return; }
    if ((this.now_ === 'want' || this.now_ === 'business') && !this.guest && this.nudged < (this.now_ === 'want' ? 2 : 1) && still > 6000 * k) { this.nudged++; this.stir = t; void this.say(this.now_ === 'want' ? `open.wait${this.nudged}` : 'biz.wait', this.turn); return; }
    if (still > 30_000 * k && this.nudged < 9) { this.nudged = 9; this.left = t; void this.say('still', this.turn); } else if (this.nudged === 9 && t - this.left > 11_000 * k && still > 9000 * k) { this.log('left'); this.talk.next(); }
  }
  // ── what the talk asks ──
  hello(): string { this.hi = this.led ? !this.first ? '' : (nowIndustry() ? 'Hi! Just tell me what you want to see.' : 'Hi! Just tell me what business you have.') : this.now_ === 'want' && !this.want && this.first ? Lines.take('open.hi') : ''; return this.hi ? `The line is open and he stands in front of you. Your first words, right now, word for word: "${this.hi}" Then be quiet and wait for him.` : ''; }
  opened(): string { this.stir = this.real = now(); this.hushed = false; this.saying = false; if (this.hi) { this.first = false; void this.greets(this.hi, this.turn); this.hi = ''; } return Lines.take('form.lead'); }
  /** It has its first words already, when it knows that the page leads. Does nothing come in three seconds, then it's told. */
  private async greets(t: string, my: number) {
    const n = t.split(/\s+/).length, from = now(); this.got = ''; this.saidAt = 0; if (this.talk.line.led) { this.saying = true; while (my === this.turn && !this.got && !this.words && now() - from < 3200 * this.pace) await new Promise((r) => setTimeout(r, 60)); }
    if (this.got) { this.log('says', t); await this.until(my, n, from, now() + 3000 + n * 480); if (my === this.turn) this.saying = false; } else if (my === this.turn && !this.words) await this.speak(t, my); if (my === this.turn) this.asked = now();
  }
  fresh() { if (this.on) { this.seen.clear(); this.times.clear(); Lines.fresh(); this.begin(); } }
}

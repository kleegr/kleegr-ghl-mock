/**
 * What a text really asks for. A weekday in a sentence is not an offer, and the word "open" is not a
 * bill: only the question that stands last counts, and a time counts when somebody can take it.
 */
import type { Person } from './who';
import { timesIn } from './times';

type Say = (l: Partial<Record<Person['manner'], string[]>>, about: string, more?: { time?: string }) => { words?: string; about: string; time?: string };
/** "It's $2.50. Sunday at 9:00, ok?" in two pieces. */
export const sentences = (w: string): string[] => (w.replace(/\s*\n+\s*/g, '. ').match(/(?:[^.!?]|[.](?=\d|[a-z]))+[.!?]*/gi) ?? []).map((x) => x.trim()).filter((x) => /[a-z0-9]/i.test(x));
const ASKS = /^(?:(?:hi|hello|hey|good (?:morning|afternoon|day))[^,.!]*[,.!] ?)?(?:and |so |but |ok,? )?(can|could|may|do|does|did|is|are|was|were|has|have|will|would|should|shall|when|where|what|which|how|who|why|any)\b/i;
/** The question he has to answer: the last one, with or without its mark. */
export function question(l: string[]): { text: string; i: number } | undefined { for (let i = l.length - 1; i >= 0; i--) if (/\?/.test(l[i]) || (l.length === 1 && ASKS.test(l[i]))) return { text: l[i].toLowerCase().replace(/^(hi|hello|hey|good (morning|afternoon|day))[^,.!]*[,.!] ?/, ''), i }; return undefined; }

/** A time that belongs to something else: a policy that renews, a paper that lies there since Thursday. */
const FACT = /\b(renews?|ends?|ended|expires?|runs? out|since|until|was|were|passed|closed|due|sent|came|in writing|cost|open for|moved? (it |this |the \w+ )?(to|from)|have to move)\b/i;
const TAKES = /\bor\b|good|works?\b|\bok\b|okay|suits?|better|possible|fine|\b(can|could|would) you\b|do you want|should (i|we)|shall|free|coming|come|be there|see you|put you|answer yes/i;
/** The times he can take. Nothing = nobody offered him one. */
export function offered(l: string[], q?: { text: string; i: number }): string[] {
  const takes = (i: number) => { const t = timesIn(l[i] ?? ''); return t.length && (!FACT.test(l[i]) || /\?/.test(l[i]) && timesIn(l[i].replace(/^.*\b(renews?|ends?|since|until|due)\b[^.,:]*[.,:]/i, '')).length) ? t : []; };
  if (q) {
    const own = takes(q.i); if (own.length && TAKES.test(q.text)) return own;
    // "I have Sunday at 9 or Tuesday at 1. Which is better?"
    if (!own.length && q.i > 0 && /^(which|what|does|do|is|are|would|will|can|could|ok|good|and|should|how) ?.{0,34}\b(better|best|works?|good|suits?|one|you|that|ok|it|those|these|for you)\b.{0,18}\?/.test(q.text) && !/chang|happen|new|wrong/.test(q.text)) { const b = takes(q.i - 1); if (b.length && (/\bor\b|\b(can|could)\b|have|free|open|come|there'?s|we'?re|shift/i.test(l[q.i - 1]))) return b; }
    return [];
  }
  const i = l.findIndex((x, n) => takes(n).length > 0 && /\bor\b|\b(can|could) (come|be there|do it|see you|take you|put you)|(have|there'?s|is) .{0,24}(free|an? (opening|place|spot)|room)|free (on|at)|you can come|put you (in|down)/i.test(x)); return i < 0 ? [] : takes(i);
}
/** Somebody comes, and he doesn't have to choose anything. */
export const comes = (l: string[]): boolean => l.some((x) => timesIn(x).length > 0 && !/\?|\bor\b/.test(x) && !FACT.test(x) && !/\b(can|could|may) (come|be there)\b/i.test(x) && /\bsending you\b|\b(we|he|i|somebody|someone|they|\w+)('ll| will)? (come|comes|be there|be with you|are there|is there)\b|\b(see|visit)\b.*\byou\b|is (home|set) for/i.test(x));

/** "Text or email?" "The big one or the small one?" He takes one of the two. */
export function oneOfTwo(q: string, say: Say): ReturnType<Say> | undefined {
  const two = q.match(/(?:^|[,: ])((?:in |by |the |a |an )?[\w'-]+(?: [\w'-]+)?),? or ((?:in |by |the |a |an )?[\w'-]+(?: [\w'-]+)?)\?/); if (!two || /\b(not|no|yes|do|is|are|should|later|so|you|i|we|it|\d+|am|pm)\b/.test(two[2])) return undefined;
  const x = two[2], X = x[0].toUpperCase() + x.slice(1); return say({ warm: [`${X}, please!`], short: [x], careful: [`${X}, I think. What do most people take?`], busy: [`${X}.`], formal: [`${X}, please.`] }, `takes ${x}`);
}
/** What people get asked and told every day, in any trade. `q` is the question, `t` the whole text. */
export function everyday(q: string, t: string, say: Say): ReturnType<Say> | undefined {
  if (q) {
    if (/how (did you|do you) (hear|find|know)|who (recommended|sent|told)|where did you (hear|find)/.test(q)) return say({ warm: ['My neighbor told me about you, twice!'], short: ['my brother in law'], careful: ['I read what people write about you. It sounded good.'], busy: ['Saw your sign.'], formal: ['A colleague recommended you.'] }, 'said where he heard of us');
    if (/how old|how long (have|has|did) (you|it)/.test(q)) return say({ warm: ['Oh, ten years for sure!'], short: ['10 yrs or so'], careful: ['About ten years, maybe eleven.'], busy: ['Ten years.'], formal: ['Approximately ten years.'] }, 'said how old it is');
    if (/when did (it|this|that)|since when/.test(q)) return say({ warm: ['Yesterday evening, just before dinner!'], short: ['yesterday'], careful: ['I saw it yesterday evening. Maybe it was there before.'], busy: ['Yesterday.'], formal: ['It began yesterday evening.'] }, 'said since when');
    if (/^how('s| is| are| was| were| did) .*(new|kitchen|bathroom|boiler|work|floor|apartment|house|dress|visit|it go|car)\b/.test(q)) return say({ warm: ['We love it! Everybody who comes in asks who did it.'], short: ['very good thx'], careful: ['Good. We\'re still getting used to it.'], busy: ['Good.'], formal: ['Very good, thank you.'] }, 'is happy with it');
    if (/what (do|did) you think|how do you like/.test(q)) return say({ warm: ['I like it a lot!'], short: ['i like it'], careful: ['I like it. I\'ll sleep on it one night.'], busy: ['Good.'], formal: ['It looks very good to me.'] }, 'likes it');
    if (/what (color|size|kind|style)|which (color|size|kind|style|one)|do you prefer|would you (take|like better)/.test(q)) return say({ warm: ['Something light, I think. What would you take?'], short: ['something simple'], careful: ['What do most people take?'], busy: ['The regular one.'], formal: ['I would go with what you recommend.'] }, 'leaves the choice to us');
    if (/let (us|me|him|them|her) in/.test(q)) return say({ warm: ['Yes, just ring the bell!'], short: ['yes ring'], careful: ['Yes, from 9 on somebody is there.'], busy: ['Yes. Ring.'], formal: ['Yes, somebody will open the door.'] }, 'lets us in');
    if (/(can|may|could|should) (i|we) call\b/.test(q)) return say({ warm: ['Sure, call me!'], short: ['yes'], careful: ['Yes, I have a few minutes.'], busy: ['Text is better. I\'m driving.'], formal: ['Yes, please call.'] }, 'can be called');
    if (/(can|could|would) you (please )?(send|give|email|text) (me|us|him|them)\b/.test(q) && !/picture|photo|video/.test(q)) return say({ warm: ['Sure, you get it in a minute!'], short: ['ok sending'], careful: ['Of course. To this number?'], busy: ['Tonight.'], formal: ['Certainly, I will send it today.'] }, 'sends it');
    if (/what happened/.test(q)) return say({ warm: ['It just stopped, and I didn\'t touch anything!'], short: ['no idea, it just stopped'], careful: ['I\'m not sure. I came home and it was like that.'], busy: ['Don\'t know. Come look.'], formal: ['I cannot say exactly. It stopped working this morning.'] }, 'said what happened');
    return undefined;
  }
  if (/\byour (part|share) (for|of)\b|numbers (for|of) your building|here are (your|the) numbers|\byour building\b|\b\d+ of \d+ (are )?(rented|paid|full)\b/.test(t)) return say({ warm: ['Thank you, now I see everything at once!'], short: ['thx, looks good'], careful: ['Thank you. When does the rest of the rent come in?'], busy: ['Good. Thanks.'], formal: ['Thank you for the report.'] }, 'got the numbers');
  if (/birthday|congratulations|mazel tov|good luck/.test(t)) return say({ warm: ['Oh, thank you so much! That\'s so nice of you.'], short: ['thank you!!'], careful: ['Thank you, that\'s very kind.'], busy: ['Thanks!'], formal: ['Thank you, that is very kind.'] }, 'is touched');
  if (/^(hi [a-z]+, )?thank(s| you)( so much| very much)? for\b/.test(t)) return say({ warm: ['Thank YOU! It was a pleasure.'], short: ['thank you too'], careful: ['Thank you too.'], busy: ['Sure.'], formal: ['Thank you as well.'] }, 'said thanks too');
  if (/you (left|forgot) your\b/.test(t)) return say({ warm: ['Oh, thank you! I\'ll pick it up tomorrow.'], short: ['oh thx, coming'], careful: ['Thank you. Until when are you there?'], busy: ['Ok. Will send somebody.'], formal: ['Thank you. I will pick it up.'] }, 'picks it up');
  if (/\b(price|cost|it|they|material)s? (went|goes|is going|are going) up|\bmore (expensive|now)\b/.test(t)) return say({ warm: ['Oh. Well, if it has to be. Thank you for telling me first!'], short: ['hm ok'], careful: ['Is that the last change? I had it planned differently.'], busy: ['Hm. Ok.'], formal: ['I understand. Thank you for telling me.'] }, 'takes the new price');
  if (/need your (signature|name|address|ok|yes)/.test(t)) return say({ warm: ['Of course! Send it to me.'], short: ['send it'], careful: ['Send it, I\'ll read it first.'], busy: ['Send it.'], formal: ['Please send it to me.'] }, 'waits for it');
  if (/you have an (appointment|visit)|your (appointment|visit) is/.test(t)) return say({ warm: ['Yes, I have it written down. Thank you!'], short: ['yes i know, thx'], careful: ['Yes, I have it here. Thank you.'], busy: ['Yes.'], formal: ['Thank you, I have it noted.'] }, 'knows the time');
  if (/\bplease (send|give|bring|write|fill|check|tell|call|look|let|keep|close|open)\b/.test(t)) return /please call\b/.test(t) ? say({ warm: ['Sure, I\'ll call in a minute!'], short: ['ok calling'], careful: ['Ok. Until when are you there?'], busy: ['Later today.'], formal: ['I will call today.'] }, 'calls') : say({ warm: ['Sure, I\'ll do that right away!'], short: ['ok will do'], careful: ['Yes, I\'ll do that today.'], busy: ['Will do.'], formal: ['Certainly, today.'] }, 'does it today');
  if (/\d+ ?% off|\bspecial\b|on sale/.test(t)) return say({ warm: ['Oh nice! Until when is that?'], short: ['how long is it good for'], careful: ['Is that for everything?'], busy: ['Good. Put me in.'], formal: ['Thank you. Until when does it apply?'] }, 'asks about the special');
  return undefined;
}
const AM: Record<string, string> = { do: 'do', are: 'am', have: 'have', did: 'did', were: 'was' };
/** A question nobody wrote a rule for: the answer at least fits its grammar, so it's never beside the point. */
export function plainly(q: string, say: Say, money = false): ReturnType<Say> {
  const no = (about = 'says nothing changed') => say({ warm: ['No, nothing. Thank you for asking!'], short: ['no nothing'], careful: ['No, nothing I know of.'], busy: ['No.'], formal: ['No, nothing. Thank you.'] }, about);
  // "Should he bring the new handles too?"
  const b = q.match(/^(?:so |and |then )?(?:should|shall) (?:we|i|he|she|they|[a-z]+) (?:also )?(bring|take|leave|send|order|paint|fix|change|clean|pack|print) (?:the|your|a|an|some|one|it|them|that|those|both|new|old)\b\s?(.*?)( out| off| down| up| away| back)?( too| also| along| as well| for you| with (?:him|her|us|them))?\W*\?/);
  if (b && !/\bor\b/.test(q)) { const it = `${b[1]} ${/[^s]s$/.test(b[2]) || /\b(them|both|those)\b/.test(q) ? 'them' : 'it'}${b[3] ?? ''}${/too|also|as well/.test(b[4] ?? '') ? ' too' : ''}`; return say({ warm: [`Yes please, ${it}!`], short: ['yes please'], careful: [`Yes, please ${it}. It doesn't cost extra, right?`], busy: [`Yes, ${it}.`], formal: [`Yes, please ${it}.`] }, 'said yes'); }
  const go = (about = 'said yes') => say({ warm: ['Yes, please go ahead!'], short: ['yes'], careful: [money ? 'Yes, if the price stays the same.' : 'Yes, that\'s good for me.'], busy: ['Yes. Go ahead.'], formal: ['Yes, please go ahead.'] }, about);
  if (/\b(any(thing|body|one|thing else)?|something)\b/.test(q) && !/^(can|could|would|will|should|may)\b/.test(q)) return no('says no');
  if (/(\byes|ok with you|okay with you|do you agree|go ahead|approve[ds]?|is (that|this) (ok|okay|good|fine)|alright|all right)\W*\?/.test(q) || /^(so |and |then )?(should|shall|may|can|could) (i|we)\??$/.test(q)) return go();
  const m = q.match(/(?:^|[,;:] ?|\b(?:and|so|but|then) )(can|could|may|should|shall|will|would|do|does|did|is|are|was|were|has|have) (\w+)(?: (\w+))?/), aux = m?.[1] ?? '', who = m?.[2] ?? '';
  if (/^(can|could|may|should|shall)$/.test(aux) && /^(i|we|he|she|they|somebody|someone)$/.test(who)) return /should|shall/.test(aux) ? go('said yes to it') : say({ warm: ['Yes, of course!'], short: ['yes'], careful: ['Yes, that\'s fine with me.'], busy: ['Yes.'], formal: ['Yes, that is fine.'] }, 'is fine with it');
  if (/^(can|could|will|would)$/.test(aux) && who === 'you') return /^(like|want)$/.test(m?.[3] ?? '') ? say({ warm: ['Yes, please!'], short: ['yes'], careful: ['Yes, please. Does it cost extra?'], busy: ['Yes.'], formal: ['Yes, please.'] }, 'would like that') : /^(hear|see)$/.test(m?.[3] ?? '') || /\byou (still )?(hear|see) me/.test(q) ? say({ warm: ['Yes, I hear you!'], short: ['yes'], careful: ['Yes, I hear you well.'], busy: ['Yes.'], formal: ['Yes, I can hear you.'] }, 'can hear us') : /will|would/.test(aux) && /^(be|have|come|need)$/.test(m?.[3] ?? '') ? say({ warm: ['Yes, I will!'], short: ['yes'], careful: ['Yes. If something changes, I tell you.'], busy: ['Yes.'], formal: ['Yes, I will.'] }, 'said yes') : say({ warm: ['Sure, of course!'], short: ['ok'], careful: ['Yes, I can do that.'], busy: ['Will do.'], formal: ['Certainly.'] }, 'does it');
  if (who === 'you' && AM[aux]) return /^(want|need)$/.test(m?.[3] ?? '') ? say({ warm: ['Yes, please!'], short: ['yes pls'], careful: ['Yes, please, if it\'s no trouble.'], busy: ['Yes.'], formal: ['Yes, please.'] }, 'would like that') : say({ warm: [`Yes, I ${AM[aux]}!`], short: [`yes i ${AM[aux]}`], careful: [`Yes, I ${AM[aux]}, thank you.`], busy: ['Yes.'], formal: [`Yes, I ${AM[aux]}.`] }, 'said yes');
  if (/^(he|she|somebody|someone)$/.test(who) || /\b(did|does|is|was|has) (the|our|your) (plumber|painter|driver|man|guy|inspector|electrician|technician|cleaner|crew|team|men|worker|office)\b/.test(q)) return say({ warm: ['Yes, everything went well!'], short: ['yes'], careful: ['Yes, and right on time.'], busy: ['Yes.'], formal: ['Yes, thank you.'] }, 'said yes');
  if (/^(do|does|did|is|are|was|were|has|have|will)$/.test(aux)) { const many = /^(they|those|these|we|people|all)$/.test(who), be = aux === 'are' && !many ? 'are' : aux; return say({ warm: [`Yes, ${many || be === 'are' || be === 'were' ? 'they' : 'it'} ${be}!`], short: ['yes'], careful: [`Yes, as far as I can see ${many || be === 'are' || be === 'were' ? 'they' : 'it'} ${be}.`], busy: ['Yes.'], formal: [`Yes, ${many || be === 'are' || be === 'were' ? 'they' : 'it'} ${be}.`] }, 'said yes'); }
  // "Want a time before it gets cold?", "Ready for another year?", "Still need it?": the way our own texts ask
  if (/^(so |and |but |hey |hi |ok |then |[a-z]+, )?(still )?(want|need|ready|interested|time|up) ?(for|in|to|a|an|the|it|us|me|another|one|some|your|more|new|that|this)?\b/.test(q)) return /\b(time|times|slot|visit|appointment|day|hour|morning|table|spot|come|stop by)\b/.test(q) ? say({ warm: ['Yes, please! When can you do it?'], short: ['yes pls, when?'], careful: ['Yes, please. A morning is best for me.'], busy: ['Yes. Early in the week.'], formal: ['Yes, please. When do you have time?'] }, 'wants a time') : say({ warm: ['Yes, please!'], short: ['yes pls'], careful: ['Yes, please. Does it cost the same?'], busy: ['Yes.'], formal: ['Yes, please.'] }, 'would like that');
  if (/^(ok|good|right|yes|deal)\W*\?/.test(q) || /\b(ok|good|right|fine)\?$/.test(q)) return go();
  return say({ warm: ['Good question! Let me look, and I\'ll write you tonight.'], short: ['have to look, tonight'], careful: ['I\'m not sure. I\'ll look and tell you tonight.'], busy: ['Don\'t know yet. Tonight.'], formal: ['I have to look that up. You will hear from me tonight.'] }, 'looks it up');
}

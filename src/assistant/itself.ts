/**
 * What somebody asks about Kleegr itself, said the way people say it at a booth ("How does it work?", "Can I keep my number?", "I'm bad with computers", "I want this"). The facts are KNOW's cards (know/cards.json), here stands only which one
 * he means. For whoever writes, without the thinking part; asked aloud, the voice has the same cards. Whatever isn't about Kleegr goes on to the rest. `node scripts/check-quiet.mjs`, part 15.
 */
import { card } from '@/know';

const HOW = 'Everything about a customer stands in one place: his calls, WhatsApp, jobs and bills. And the small things, like texting back whoever you missed, it does by itself.';
/** He wants it, or wants somebody to call him: the sign-up opens. */
/** "Okay, let's schedule a meeting" (Chaim, Dec 27, 3:29 PM: that's all he has to say): the last page comes in the same second, written or said. */
export const MEETS_IT = /^\W*(?:(?:ok(?:ay)?|yes|yeah|sure|so|and|wow|nice|good|great|fine|all ?right|alright|please|perfect)[, .!]+)*(?:(?:let'?s|let us|i(?:'d like| would like| want|'ll| will)(?: to)?|(?:can|could|should) (?:i|we|you)|how (?:do|can) (?:i|we))[, ]+)?(?:please )?(?!make (?:a|the|my) call)(?:schedule|book|set up|make) (?:me )?(?:a|the|my) (?:free )?(?:meeting|demo|call|demonstration)(?: with (?:you(?:r team| guys)?|the team|kleegr|somebody|a person))?(?: (?:please|then|now))?\W*$/i;
export const WANTS_IT = /^\W*(?:(?:ok(?:ay)?|yes|so|and|wow|nice|good|great)[, .!]+)*(?:i(?:'ll| will)? (?:want|need|take|buy|like) (?:this|it|that|one|kleegr)(?: (?:for (?:my|our) \w+|too|now))?|i'?m in|sign me up|where do i (?:sign|pay)(?: up)?|how (?:do|can) i (?:get|buy|sign up|start|have)(?: (?:this|it|that|one|kleegr|with (?:it|this)))?|(?:can|could) i (?:get|buy|have) (?:this|it|one)|book (?:me )?(?:a|the|my) (?:free )?demo|i want (?:a|the) (?:free )?demo|let'?s do (?:it|this)|somebody should call me|(?:can|could) (?:you|somebody) call me|(?:take|here'?s|i give you) my (?:phone )?number)\W*$/i;
const ABOUT: [RegExp, /** a card's name, or the words themselves */ string, /** in front of it, when he asked yes or no */ ('Yes.' | 'No.')?][] = [
  [/\b(?:how (?:does|do|is) (?:kleegr|it|this|this thing|the system|all this) work|what(?:'s| is) (?:a )?kleegr\b|what does (?:kleegr|it|this|this thing|the system) do\b|explain (?:me )?(?:kleegr|this|it)|what am i buying|what do i get)/i, HOW],
  [/^\W*(?:and |but |so )?can (?:kleegr|it) do (?:this|that|it|everything)\W*$/i, 'Tell me what, and I do it right here in front of you.'],
  [/^\W*(?:is|isn'?t) (?:it|this|kleegr)\b.{0,12}\b(?:hard|difficult|complicated)\b/i, 'kleegr.training', 'No.'],
  [/\b(?:hard|difficult|easy|complicated|long) to (?:learn|use|understand)\b|\b(?:bad|not good|terrible) with computers\b|\bnot (?:a |an? )?(?:computer|technical)\b|\bwho (?:teaches|trains|shows)\b|\b(?:i|we) (?:hate|don'?t (?:like|know|understand)) computers\b/i, 'kleegr.training'],
  [/^(?!.*\b(?:answer|pick|calls?|number)\b).*\b(?:work|use|see|open|run|have)\b.{0,24}\b(?:on|from) (?:my|the|a) (?:phone|cell|iphone|android|smartphone)\b|\b(?:is there|do you have|have you got) an app\b/i, 'app.what', 'Yes.'],
  [/\bkeep (?:my|our|the same|the) (?:own |old |phone |business )*(?:number|line)\b|\b(?:change|new|other|lose) (?:my |our )?(?:phone )?number\b.*\?|\bsame (?:phone )?number\b/i, 'phone.port', 'Yes.'],
  [/\bquick ?books\b.*\?/i, 'money.quickbooks', 'Yes.'],
  [/\b(?:yiddish|hebrew|russian|which languages?|what languages?|other languages?)\b|\b(?:speak|talk|answer) (?:in )?(?:spanish|french)\b/i, 'ai.languages'],
  [/\b(?:info(?:rmation)?|data|customers?|everything|stuff|it|this)\b.{0,20}\b(?:safe|secure|private|hacked|steal|stolen)\b|\bwho (?:else )?(?:can )?sees? my (?:customers|information|data|stuff)\b/i, 'kleegr.security'],
  [/\b(?:workers?|drivers?|guys|people|secretar\w+|employees|girls|staff|men|crew|office)\b.{0,16}\bsees?\b.{0,24}\b(?:money|bills?|numbers|everything|prices|what i make)\b.*\?/i, 'money.who-sees'],
  [/\b(?:internet|computer|power|system|wi-?fi|server|kleegr|it)\b.{0,14}\b(?:is|goes|went|gets?) (?:down|out|off)\b|\bno internet\b|\bwithout internet\b/i, 'kleegr.goes-down'],
  [/\$ ?250\b|\btwo hundred (?:and )?fifty\b|\b(?:discount|special|deal) (?:for|today|now|at) (?:the )?(?:show|expo)?\b|\bshow (?:price|special|offer)\b/i, 'kleegr.offer'],
  [/\bhow many (?:people|users|workers|logins)\b.{0,16}\b(?:can|may|could|use|have|get)\b|\bpay (?:for|per) (?:each|every|person|user|worker|head)\b/i, 'kleegr.people'],
  [/\b(?:can|does|will|could) (?:it|kleegr|the ai|this)\b.{0,12}\b(?:answer|pick up|take)\b.{0,16}\b(?:phone|calls?)\b/i, 'ai.phone-agent'],
  [/\b(?:can|does|will|could) (?:it|kleegr|the ai|this)\b.{0,12}\b(?:answer|reply|write back|write)\b.{0,20}\bwhats ?app\b/i, 'whatsapp.ai'],
  [/\b(?:ai|it|this|robot|computer)\b.{0,20}\bmistakes?\b|\bmistakes?\b.{0,16}\b(?:ai|it)\b|\bsays? something (?:wrong|stupid)\b|\bcan i trust (?:it|the ai)\b/i, 'ai.mistakes'],
  [/\b(?:do|does|run|make|pay)\b.{0,14}\bpayroll\b|\bpay my (?:workers|people|guys)\b.*\?/i, 'field-job.wages'],
  [/\b(?:put|bring|move|get|take|type|import)\b.{0,12}\b(?:in )?(?:my|our|all my) (?:old |whole |existing )?(?:customers?|list|contacts|data|excel)\b.{0,30}(?:\?|\bin(?:to)?\b|\bover\b)|\bfrom (?:my )?(?:excel|my old|the old)\b.*\?/i, 'kleegr.move-over'],
  [/\bis there (?:a|any) (?:contract|commitment)\b|\bhave to sign\b|\bsign (?:a|any) contract\?|\blocked in\b/i, 'kleegr.leave', 'No.'],
  [/\bcancel any ?time\b/i, 'kleegr.leave', 'Yes.'],
  [/\bmonth to month\b|\bhow do i (?:cancel|get out)\b/i, 'kleegr.leave'],
  [/\b(?:how much|cost|price|prices|charge)\b.{0,16}\bwhats ?app\b|\bwhats ?app\b.{0,16}\b(?:cost|price|extra)\b/i, 'whatsapp.several-numbers'],
  [/\bplans?\b.{0,20}\b(?:difference|price|cost|cheaper|bigger|have|are there)\b|\b(?:difference|which|what)\b.{0,16}\bplans?\b|^\W*(?:so |and |ok(?:ay)? )*how much(?: (?:is|does|do you|would) (?:it|this|kleegr|charge|all this)(?: (?:cost|run|be))?(?: me)?)?\W*$|\bwhat(?:'s| is) the price\b/i, 'kleegr.prices'],
  [/^\W*why (?:should|would|do) i\b.{0,40}\b(?:take|buy|need|use|pay|you|this|kleegr)\b|\bwhat(?:'s| is) (?:so )?(?:special|different)\b|\bbetter than\b.*\?|\binstead of (?:something|another)\b/i, 'One place instead of five programs that don\u2019t know each other. And our own team in Monsey sets it up around your business.'],
  [/\b(?:talk|speak) (?:to|with) (?:somebody|someone|a (?:real )?person|a human|a man|your boss)\b|\b(?:have|get|what'?s) your (?:phone )?number\b|\bwho (?:helps|do i call)\b|\bcall you\?/i, 'kleegr.support'],
  [/\b(?:do|will|can) you (?:guys )?(?:do|make) (?:the |all the )?set ?up\b|\bset (?:it|this|everything) up (?:for|with) (?:me|us)\b/i, 'kleegr.start', 'Yes.'],
  [/\bwho sets (?:it|this) up\b|\bhow long (?:does|will|would) (?:it|this|that) take\b/i, 'kleegr.start'],
  [/\b(?:only|just|too big|too small|good|made)\b.{0,12}\bfor (?:a )?(?:big|small|little|bigger|large)\b|\btoo small\b.*\?|\bi'?m (?:only|just) one (?:man|person)\b/i, 'No. A man alone gets a small one, and a company with sixty people gets all of it. You only see what you need.'],
  [/\bwhat (?:can'?t|can not|doesn'?t|does it not) (?:it |kleegr )?do\b|\bwhat (?:is|'s) missing\b/i, 'kleegr.not-there'],
  [/\bwho (?:are you|made (?:this|it)|makes (?:this|it)|is behind)\b|\bwhere are you (?:from|located)\b/i, 'kleegr.who'],
];
/** What he hears about it, or '' when he asks something else. */
export function aboutKleegr(said: string): string { return aboutIt(said)?.say ?? ''; }
/** The same, with the card it comes from ('' = the words stand here). */
export function aboutIt(said: string): { id: string; say: string } | undefined { const w = said.replace(/[\u2018\u2019]/g, "'").trim(), f = ABOUT.find(([r]) => r.test(w)), x = f?.[1] ?? '', of = /^[a-z-]+\.[a-z-]+$/.test(x), say = of ? card(x)?.say ?? '' : x; if (!say) return undefined; const yes = f?.[2] && !/^(?:yes|no)\b/i.test(say) && /^\W*(?:(?:and|so|but|ok(?:ay)?|wait)[, ]+)*(?:is|isn'?t|does|do|can|could|will|would|are|have) /i.test(w); return { id: of ? x : '', say: yes ? `${f![2]} ${say}` : say }; }
/** A sentence that's no order and no question ("My wife does the bills", "Nobody answers the phone after five"): the page a good worker would open now. */
const HINTS: [RegExp, string][] = [
  [/\breviews?\b|\bstars\b|\bon google\b/i, '/reputation'], [/\b(?:phone|calls?|ring\w*|voicemail)\b/i, '/phone'], [/\bwhats ?app\b/i, '/whatsapp'], [/\b(?:bills?|invoices?|pays?|paid|owes?|money|books|bookkeep\w*|collect\w*|check(?:s|book))\b/i, '/payments'],
  [/\b(?:texts?|messages?|emails?|writes?|wrote|answers?|answered)\b/i, '/conversations'], [/\b(?:who comes|comes? tomorrow|shows? up|no.?shows?|appointments?|schedul\w*|calendar|booked|cancell?\w*)\b/i, '/calendars'], [/\b(?:where .* stands|which step|quotes?|estimates?|prices? (?:goes|go|went) out|leads?|follow(?:ing|s|ed)?.?up)\b/i, '/opportunities'],
  [/\b(?:forgets?|forgot|remembers?|late|who does what|did(?:n'?t| not) do|to.?dos?|tasks?)\b/i, '/productivity'], [/\b(?:paper|excel|spreadsheets?|notebooks?|my head|addresses|where .* (?:live|phone number))\b/i, '/contacts'],
];
export const hintOf = (said: string): string | undefined => { const w = said.replace(/[\u2018\u2019]/g, "'"); return HINTS.find(([r]) => r.test(w))?.[1]; };

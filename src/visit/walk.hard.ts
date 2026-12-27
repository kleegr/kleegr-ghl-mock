/**
 * What he tells by himself, and what comes of it. Nobody asks him any of it (Chaim, Dec 25, 3:36 PM: "he started to ask me questions. It was very complicated for me. Don't box in
 * the user"). But when he says "I wait for my money", "it's all in spreadsheets" or "we take a deposit and then we order", he sees exactly that happen on the page that stands
 * there. The words are the ones his own demo meetings are full of (demo-system/STRUGGLES.md).
 */
import type { Place } from './walk.hears';

const plain = (t: string) => t.toLowerCase().replace(/[’`]/g, '\'').replace(/["“”.!?]+/g, '').trim();
/** What hurts, and the place where one sees it end. The first one that fits. */
const HEARS: [Place, RegExp][] = [
  ['paper', /\b(?:papers?|paper ?work|signatures?) (?:\w+ ){0,3}(?:missing|sign|signed|late|mess)|\b(?:missing|owes? (?:me|us)|wait\w* (?:for|on)) (?:a |the |their |his |my )?(?:papers?|documents?|signatures?)\b/i],
  ['owe', /\b(?:(?:get(?:ting)?|be(?:ing)?) paid|(?:don'?t|doesn'?t|won'?t|nobody|never|late|not) pay\w*|pay(?:s|ing)? (?:me )?late|collect\w*|chas\w+ (?:the |my )?(?:money|payments?|bills?|checks?)|owes?|(?:for |after |where(?:'s| is) |chase )(?:\w+ )?my money|cash ?flow)\b/i],
  ['sick', /\b(?:(?:guys?|workers?|men|crew|people|employees?|drivers?|staff) (?:\w+ ){0,3}(?:show up|sick|call(?:s|ing)? out|no[- ]show|quit))\b/i],
  ['stand', /\b(?:where (?:each|every|the|my|all|it|things?|jobs?)\b.{0,24}\b(?:stands?|holds?|holding|up to|is|are)|what'?s stuck|call around|where we'?re holding|(?:lose|losing) track|falls? through|cracks?)\b/i],
  ['night', /\b(?:miss(?:ed|ing)? (?:\w+ ){0,2}calls?|(?:can'?t|don'?t|nobody|never|no one) (?:pick|picks|answer|answers)(?:s|ing)?(?: up)?(?: the phone)?|phone (?:\w+ ){0,3}(?:all day|ringing|rings|non.?stop)|everybody calls)\b/i],
  ['own', /\b(?:follow(?:ing|s)?[- ]?ups?|go(?:es|ing)? (?:cold|quiet)|no answer|(?:don'?t|doesn'?t|never|nobody) (?:get back|call(?:s|ed)? back|write back|follow\w*))\b/i],
  ['talk', /\b(?:write (?:to )?(?:me|us) everywhere|(?:all|everything|everybody) (?:\w+ ){0,3}whats ?app|on whats ?app all|too many (?:messages|texts|chats)|messages everywhere)\b/i],
  ['price', /\b(?:prices?|quotes?|estimates?) (?:\w+ ){0,2}(?:by hand|at night|take (?:too )?long)|\b(?:type|typing|enter\w*) (?:\w+ ){0,4}(?:twice|again|three times|by hand)\b/i],
  ['day', /\b(?:who goes|double[- ]book\w*|running around|who'?s going)\b/i],
  ['tasks', /\b(?:who'?s doing|who does what|for(?:get|gets|got|gotten)|nobody remembers|too much on my head|delegat\w*)\b/i],
];
/** "I wait months for my money": where he sees that one end. Nothing: he didn't tell anything like that. */
export function hurts(words: string): Place | undefined { const w = plain(words); return w.split(/\s+/).length > 30 ? undefined : HEARS.find(([, r]) => r.test(w))?.[0]; }

/** What he works with today, when he says so: a few things, spreadsheets, WhatsApp, or paper and his head. */
export interface Today { few: boolean; sheets: boolean; whatsapp: boolean; paper: boolean }
export function todayIn(words: string): Today | undefined {
  const w = plain(words); if (!/\b(?:i|we|it'?s|everything|all|my|our)\b/.test(w) || !/\b(?:have|use|using|work|run|keep|write|do|got|is|it'?s|on|in|with)\b/.test(w) || /\b(?:show|open|send|text|can (?:i|you|it)|does it|do you)\b/.test(w)) return undefined;
  const t: Today = { few: /\b(?:a few (?:things|programs|systems)|(?:three|four|five|six|different|several) (?:programs|systems|places|apps))\b/.test(w), sheets: /\b(?:spread ?sheets?|excel|google sheets?)\b/.test(w), whatsapp: /\b(?:whats ?apps?)\b/.test(w), paper: /\b(?:on paper|note ?books?|in a book|(?:in|out of) my head|by hand|post-?its?|sticky notes?|binders?|white ?board|have no system|don'?t have (?:a|any) (?:system|program|software))\b/.test(w) };
  return Object.values(t).some(Boolean) ? t : undefined;
}

/** Something that already was ("we ate and then he told me"), said to somebody beside him: no work goes that way. */
const TOLD = /\b(?:was|were|told|said|did(?:n'?t)?|went|came|ate|had|saw|met|thought|drove|parked|forgot|looked|walked|talked|spoke|heard|knew)\b/i;
/** And at least one of them is work. */
const WORK = /\b(?:deposit|order|estimate|quote|price|proposal|contract|sign|permits?|inspect\w*|install|build|design|measure|deliver\w*|pick ?up|schedule|appointments?|book|invoice|bill|pay|paid|charge|collect|appl(?:y|ication)|papers?|paperwork|documents?|files?|review|approv\w+|underwrit\w+|clos(?:e|ing)|submit|hire|interview|onboard|train|clean|paint|fix|repair|check|look at|come (?:out|down|over)|go (?:out|there|down|see)|visit|call|cut|print|pack|ship|finish|start|frame|pour|wash|fit|serve|sell|materials?|parts?|jobs?|rough ?in|walk ?through|treatment|exam|consult\w*|follow ?up|try)\b/i;
/** "We take a deposit and then we order the parts": the steps he goes, each one as the name of a column. Only when he really tells how it goes: in a loud hall it hears other people talk (EASY, Dec 25: "and then he told me" stood on the board). */
export function stepsIn(words: string): string[] {
  const w = words.replace(/[’`]/g, '\''); if (TOLD.test(w) || !WORK.test(w) || !/\b(?:and then|then|after that|first)\b/i.test(w) || !/\b(?:we|i|they|he)\b/i.test(w) || /\?|\b(?:show|open|can you|move|send|text)\b/i.test(w)) return [];
  const l = w.replace(/["“”.!?]+/g, ' , ').split(/\s*(?:,|;|\band then\b|\bthen\b|\bafter that\b|\bafterwards?\b)\s*/i).map((x) => x.replace(/^(?:(?:so|well|um+|uh+|ok(?:ay)?|first(?: of all)?|next|now|usually|and|also)\s+)+/i, '').replace(/^(?:we|i|they|he|she|you|my \w+|somebody|the (?:guys?|men|office|crew|customer|client))\s+(?:(?:have|has|need|needs|got|go|goes)\s+(?:to\s+)?)?(?:just |usually |always |also |gotta )?/i, '').trim())
    .filter((x) => x.length > 2 && x.split(/\s+/).length < 7 && !/^(?:yes|no|yeah|nothing|that'?s it|done|what)$/i.test(x)).map((x) => x[0].toUpperCase() + x.slice(1)); return l.length > 1 ? l.slice(0, 4) : [];
}

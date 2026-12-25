/**
 * What he wants to SEE, read without any AI, so it stands there in the same second (Chaim, Dec 25: "I want to see X" is an order, and "you're not showing me anything" is an
 * alarm). Only words in here: `node scripts/check-wishes.mjs` tries it. What comes then stands in walk.ts and leads.ts.
 */
import { places, type Place } from './walk.hears';

export type Wish = /** He sees nothing: the next thing comes at once, big, without a word before it. */ { kind: 'alarm'; places: Place[] } | /** "I want to see the system." */ { kind: 'system'; no: Place[] } | /** "Scheduling, invoicing, billing." */ { kind: 'places'; places: Place[] } | /** "Not a call." */ { kind: 'not'; no: Place[]; places: Place[] };

const ALARM = /(?:\bnot|n'?t|\bnothing|\bnever|\bstop talking|\bjust)\b[^.!?]{0,24}\bshow(?:ing|n|ed)?\b(?! up)|\bwhat (?:are|r) you (?:even |actually )?showing\b|\b(?:don'?t|can'?t|do not|cannot) see (?:anything|nothing|it|the (?:screen|system)|a thing)\b|\bi (?:see|got) nothing\b|\bnothing (?:is )?(?:happen\w*|there|here|mov\w*|on the screen|com(?:es|ing))\b|\bwhere is (?:it|the (?:system|screen))\b|\bshow me (?:already|something already|finally)\b|\b(?:show me|let me see|let'?s see) something(?: already| real| good| now)?[.! ]*$|\b(?:it|this)(?:'s| is)? (?:so |very |a bit |kind of )?boring\b|\bi'?m bored\b|\bnot impress\w*\b|\bso what[.!? ]*$|\bwast(?:e|ing) (?:of )?(?:my |your )?time\b|\bstop (?:the )?talking\b|\bless talk\w*\b|\btoo much talk\w*\b|\byou(?:'re| are) (?:just|only) talking\b|\bi (?:want|came) to see\b.{0,20}\bnot (?:to )?(?:hear|talk|a conversation)\b/i;
/** The system itself. */
const IT = "(?:system|kleegr|clear|clever|kleeger|software|program|platform|app|product|demo|real thing|whole thing|dashboard|screen)";
const SYSTEM = new RegExp(`\\b(?:see|show(?: me| us)?|look at|check out|open)\\b.{0,24}\\b${IT}\\b|\\bhow (?:does )?(?:it|this|the ${IT}|kleegr) looks?\\b|\\bhow (?:does )?(?:it|this|the ${IT}|kleegr) works?\\b|\\bwhat (?:all |else )?(?:can|could|does|do|would) (?:you|it|this|he|kleegr|the ${IT})(?: guys| even| actually| really)? (?:do|offer|have|help|give)\\b(?! (?:with|if|when|about))|\\bhow (?:can|could|does|would|will) (?:you|it|this|he|kleegr|the ${IT}) (?:help|work for)\\b|\\bis (?:it|this|kleegr) (?:good |something )?for (?:me|us|my business)\\b|^(?:\\W*(?:ok(?:ay)?|hi|hey|hello|so|please|yes|yeah|go ahead|just|well|and)\\W+)*(?:show (?:me|us)|let me see|let'?s see|i (?:want|would like|'d like) to see)(?: (?:it|this|what you (?:have|got|do)|what (?:it|this) (?:does|can do|is)|something|around))?[.! ]*$`, 'i');
/** "Not a call", "no phone calls". */
const NOT = /\b(?:not|no|without|don'?t (?:want|need|show me)|instead of|stop (?:with )?(?:the|these|those)?|forget (?:about )?)\s*(?:to see |to hear |see |hear |about )?(?:(?:a|an|any|the|your|those|these|more|my|another|this|that) )?(?:phone |made[- ]up )?([a-z -]{3,24})/gi;
/** What's left when the names of the places are gone: small words only, then he named them and nothing else. */
const SMALL = new Set('a an the my our your his some any all and or of from to for with in on at it its this that them us me i we you he they show showing see look give get got go let lets want wants wanna need would like love can could will may do does did done doing have has having is are be was how what about which where when also too just only first then now next please okay ok yes yeah yep hey hi so well um uh etc etcetera cetera things thing stuff part parts side works work working handle handles handling manage manages managing management run runs running organize kleegr system software tell more little quick quickly here there really good better us page screen everything else maybe start starting interested money mostly main important most know learn hear something d s re ll ve m'.split(' '));

/** Does he want to see something? Not when he orders one certain thing ("send Klein the invoice") or asks for a number: that's for the hands and the brain. */
export function wishes(said: string): Wish | undefined {
  const w = said.replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim().replace(/^(?:(?:no+|nope|nah|stop|okay?|wait|please)[,.!?]+\s*|(?:no+ )?(?:not (?:that|this|it)(?: one)?|i don'?t (?:want|need|care about) (?:that|this|it))[,.!? ]+)+(?=\w)/i, ''); /* "No, not that. Show me my texts." */ if (!w || w.length > 400) return undefined;
  const no: Place[] = []; let rest = w; if (/^\W*(?:(?:ok(?:ay)?|so|and|now|please|can you)\W+)*(?:show(?: me)?|let me see|i want to see|open|what'?s (?:on|for)?|how does|what does)\b.{0,14}\b(?:today|tomorrow|this week|next week|sunday|monday|tuesday|wednesday|thursday|friday)\b.{0,12}$/i.test(w)) return { kind: 'places', places: ['day'] }; for (const m of w.matchAll(NOT)) { const l = places(m[1]).filter((x) => x !== 'work'); if (l.length && !/\bnot (?:only|just)\b|\b(?:show|see|give|let) me\b/i.test(m[0])) { no.push(l[0]); rest = rest.replace(m[0], ' '); } }
  const l = places(rest).filter((x) => !no.includes(x));
  if (ALARM.test(w)) return { kind: 'alarm', places: l }; const words = w.toLowerCase().match(/[a-z']+/g) ?? [], left = strip(rest).length;
  if (no.length && SYSTEM.test(rest)) return { kind: 'system', no }; if (no.length && (left < 3 || /^\W*(?:no|not|stop|i don'?t)\b/i.test(w))) return { kind: 'not', no, places: l };
  if (l.length > 2 && words.length < 60) return { kind: 'places', places: l }; if (l.length && left <= (l.length > 1 ? 3 : 0) && !/\bhow (?:much|many)\b/i.test(rest) && !(l.length === 1 && /\bwho (?:owes|called|wrote)\b/i.test(rest)) && !/\b(?:more|new|get|los(?:e|ing)|find|need|bring|my) (?:me )?(?:more |new )?(?:customers|clients|jobs|calls|leads|work|members|patients|people)\b(?! list)/i.test(rest.replace(/\b(?:show|see|where are|what about|how about) (?:me )?(?:all )?(?:of )?my /gi, ''))) return { kind: 'places', places: l };
  if (SYSTEM.test(w) && !l.filter((x) => x !== 'work' && x !== 'week').length && left < 5) return { kind: 'system', no }; return undefined;
}
const strip = (w: string) => { let t = w.toLowerCase(); for (const p of places.words(t)) t = t.replace(p, ' '); return (t.match(/[a-z']+/g) ?? []).flatMap((x) => x.split("'")).filter((x) => x && !SMALL.has(x)); };

/** What goes wrong by him, and the place in his own system that ends it. */
const TOLD: [RegExp, Place[]][] = [
  [/\b(?:nobody|no one|don'?t|doesn'?t|never|won'?t|not|slow|late|hard|wait\w*|forget\w*|half)\b.{0,24}\bpa(?:y|ys|id|ying|yments?)\b|\bow(?:e|es|ed|ing) me\b|\bchas\w+\b.{0,20}\b(?:money|people|customers|clients|payments?|bills?|invoices?)\b|\bmoney\b.{0,20}\b(?:out there|outside|stuck|late)\b|\bget(?:ting)? paid\b/i, ['owe', 'bill']],
  [/\b(?:forget|forgot|forgets|never|no time to|don'?t)\b.{0,20}\b(?:bill|invoice)\w*\b|\bbills?\b.{0,20}\b(?:at night|sunday|weeks?|late)\b/i, ['bill']],
  [/\b(?:show(?:s|ed)? up|no.?shows?|my (?:guys|men|workers|crew|drivers?)|who goes|where (?:they|everybody) (?:are|is)|double.?book\w*|mix(?:es|ed)? up)\b/i, ['day']],
  [/\b(?:can'?t|don'?t|never|nobody|no one|miss\w*|too many|all)\b.{0,20}\b(?:phone|calls?|pick(?:s|ed)? up|answers?|ring\w*)\b|\bphone\b.{0,16}\b(?:all day|crazy|non.?stop|never|rings?)\b|\bat night\b/i, ['night', 'talk']],
  [/\b(?:disappear\w*|ghost\w*|never (?:hear|call|answer|get)|los(?:e|es|ing|t)\b.{0,16}\b(?:customers?|clients?|jobs?|leads?|people|them)|don'?t (?:call|come|answer|write) back|think(?:ing)? about it|follow(?:ing)?.?up)\b/i, ['forgot', 'price', 'talk']],
  [/\b(?:whats ?app|texts?|messages?|emails?)\b.{0,24}\b(?:mess|crazy|everywhere|all over|lost|lose|too many|hundred|find|night)\b|\b(?:mess|crazy|everywhere|too many|find)\b.{0,24}\b(?:whats ?app|texts?|messages?|emails?)\b/i, ['talk']],
  [/\b(?:forget|forgot|remember|slips?|falls? (?:through|between)|sticky|post.?its?|in my head|on paper|notebook|excel|spreadsheets?)\b/i, ['forgot', 'people']],
  [/\b(?:mess|headache|crazy|chaos|out of control|organi[sz]\w*|no idea|don'?t know (?:where|what|who))\b/i, ['work', 'day', 'forgot']],
];
export const told = (said: string): Place[] => { const w = said.replace(/[’`]/g, "'"); return [...new Set(TOLD.filter(([r]) => r.test(w)).flatMap(([, l]) => l))].slice(0, 3); };

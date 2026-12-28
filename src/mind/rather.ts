/**
 * Is it a wish at all? "They call me at night, a leak, no heat, and then I forget who called" is his trouble, no order: nothing is made of it, and the mind hears what would show him the way out of it (`instead`).
 * The mind asks `do` with whatever he said; what isn't clear comes back as not done, and nothing half stays on the screen (main chat, Dec 27, 7:39 PM).
 */
import { isCase } from '@/agents/story/scene';
import { CANS } from '@/agents/profile/can';
import { meantBy } from '@/agents/profile/heard';
import { handOf } from '@/agents/profile/mind';
import { visitor } from '@/agents';
import { wishOf } from '@/assistant/wish';

const SOFT = /^\W*(?:(?:ok(?:ay)?|and|so|now|please|well|yes|yeah|then|also|hey|hi|just|let'?s|kleegr|maybe|alright|great|good|wow|look|listen)\b[,\s]*)+/i;
const VERB = 'put|add|make|move|send|text|whats ?app|call|write|show|open|change|set|turn|switch|delete|remove|take|give|book|schedule|build|create|find|search|print|export|import|assign|tag|pin|mark|close|start|stop|pause|post|share|copy|rename|sort|filter|invite|charge|refund|remind|tell|ask|let|do|read|play|record|transfer|forward|hide|lock|email|e-mail|answer|reply|pick|sign|bill|invoice|fill|clean|clear|cancel|connect|warn|notify|thank|figure|bring|get|check|note|save|upload|attach|drag|split|raise|lower|double|undo|update|edit|fix|replace|use|try|calculate|count|sum|collect|order|(?:no|never|don\'?t|stop|wait) \\S+ \\S';
const ORDER = new RegExp(`^(?:${VERB})\\b`, 'i');
const WANTS = /\b(?:can|could|would|will|should) (?:you|it|we|kleegr|they|he|she|the (?:system|customers?|office|crew|team|workers?))\b|\b(?:i|we)(?:'d| would| do)? (?:want|need|like|love|wish)\b|\b(?:it|they|he|she|the \w+|every \w+|everybody|somebody|customers?|workers?) (?:should|has to|have to|must|needs? to)\b|\b(?:make sure|have it|is it possible|how (?:can|do) i|i should)\b/i;
/** "When he pays, thank him", "every Friday send me the numbers": what starts it stands in front of the order. */
const STARTS = new RegExp(`^(?:when(?:ever)?|if|as soon as|every|each|once|after|before|the (?:day|moment|week)|on|at|in)\\b.*?(?:,|\\bthen\\b|\\s)\\s*(?:then |please |just |automatically )?(?:${VERB})\\s+(?:me|him|her|them|us|a|an|the|my|our|his|her|their|every|everybody|all|out|back|it|new|\\w+ (?:text|message|bill|review|reminder|task))\\b`, 'i');
/** "I need somebody who picks up the phone", "I want to know who is late": he wishes for a way out, he doesn't say what to do. */
const HOPES = /\b(?:want|need|like|love|wish)(?: for)? (?:somebody|someone|something|a way|help|to (?:know|see|find out|understand|hear))\b/i;
const TELLS = /^(?:i|we|they|he|she|it|my|our|people|customers?|nobody|somebody|everybody|there|the|a|an)\b/i;
export const isQuestion = (t: string): boolean => /\b(?:want|need|like|love)(?: to)? (?:know|see|find out|understand|hear)\b/i.test(t) || /^(?:who|what|where|why|how|which|does|do|is|are|did|was|were|has|have|when (?:do|does|is|are|did|will|can))\b/i.test(t.replace(SOFT, '')) && !/^(?:do|have) (?:it|that|this|a|an|the|them)\b/i.test(t.replace(SOFT, ''));
/** He wants something done: an order, a wish, a rule. Not his trouble, not a question, not a remark. */
export function isWish(said: string): boolean { const t = said.trim().replace(/[\u2018\u2019]/g, "'"), w = t.replace(SOFT, '') || t; if (ORDER.test(w)) return true; if (HOPES.test(t) || /^(?:who|what|where|why|which)\b/i.test(w)) return false; if (WANTS.test(t)) return true; if (TELLS.test(w)) return false; return STARTS.test(w) || (!isQuestion(t) && !!wishOf(w)); }
/** Without "Okay so" in front of it. */
export const bare = (said: string): string => said.trim().replace(SOFT, '') || said.trim();

/** Said so often, and so plain, that nobody has to think. */
const PLAIN: [RegExp, string][] = [
  [/\bwhat (?:else )?(?:can|does|do) (?:you|it|kleegr) (?:do|have)\b|\bwhat else\b/i, 'story start, about "all of Kleegr"'],
  [/\bow(?:e|es|ed|ing)\b|\bpa(?:y|ys|ying|id)\b.{0,16}\b(?:late|on time|after)\b|\b(?:don'?t|doesn'?t|didn'?t|never|won'?t|not|haven'?t) pa(?:y|id)\b|\bwho(?: is|'s) late\b/i, 'show bill, the late ones'], [/\b(?:bills?|invoices?|billing)\b/i, 'do send_bill'],
  [/\b(?:cancel\w*|no.?shows?|forget (?:to come|the appointment)|(?:don'?t|doesn'?t|never|didn'?t) (?:show up|come))\b/i, 'do remind'], [/\bwhere\b.{0,20}\b(?:guys|men|workers|crews?|drivers?|people|trucks?|vans?)\b/i, 'show crew_day'], [/\bin my head\b|\bit'?s a (?:whole )?mess\b|\bbig mess\b/i, 'show board'],
  [/\b(?:nobody|no one|they never|he never|she never) (?:tells?|told|lets?) (?:me|us)\b/i, 'do make_rule, words "when a job is done, tell me"'],
];
const LAST: [RegExp, string][] = [[/\b(?:hours|payroll|time ?sheets?)\b/i, 'show form'], [/\bbooks\b|\bbook ?keep\w*|\baccountant\b/i, 'show programs'], [/\bpaper(?:s|work)?\b|\bdocuments?\b/i, 'show customer'], [/\b(?:whats ?app|messages?|emails?|texts?)\b/i, 'do customer_writes']];

/** A rule needs its words: one that fits what he said. */
const RULE: Record<string, string> = { 'went.quiet': "if somebody doesn't answer a price in 3 days, write to him again", 'missed.text': 'if somebody misses a call, text them back' };
export const plainly = (said: string): string | undefined => PLAIN.find(([r]) => r.test(said.replace(/[\u2018\u2019]/g, "'")))?.[1];
/** What shows him the way out of the trouble he told, as a call: 'do his_call'. */
export function rather(said: string): string | undefined {
  /* a case of his own ("a pipe burst at a customer at 2 in the morning"): just that one happens */ if (isCase(said)) return 'story start, with the case he told in scene';
  const first = plainly(said); if (first) return first; const w = said.toLowerCase(), id = meantBy(said), him = visitor.get().profile, hers = (him?.sees ?? []).find((x) => id && CANS.find((c) => c.id === x.id)?.ends.includes(id)), c = hers ? CANS.find((x) => x.id === hers.id) : id ? CANS.filter((x) => x.ends.includes(id) && !x.for && x.wow > 0).sort((a, b) => a.ends.indexOf(id) - b.ends.indexOf(id) || b.wow - a.wow)[0] : undefined;
  /* he speaks of calls himself: nothing shows it like his own call */ if (/\bcall(?:s|ed|ing)?\b|\bphones?\b|\bpicks? up\b/.test(w) && !/\bcall(?:s|ed|ing)? (?:out|in sick)\b/.test(w)) return /\b(?:miss\w*|(?:nobody|no one|don'?t|can'?t) (?:called|calls?|pick\w*|answer\w*|get to)|call(?:ed)? back)\b/.test(w) ? 'do missed_call' : 'do customer_calls'; /* the call comes in, gets answered and stands there in writing. That he plays the customer himself comes only when he wants to (MIND, 8:30 PM: "I'm confused") */
  if (!c) return LAST.find(([r]) => r.test(said))?.[1]; const hand = handOf(c); return hand === 'do make_rule' ? `do make_rule, words "${RULE[c.id] ?? RULE['missed.text']}"` : hand === 'show other' ? `show other, "${c.name}"` : hand;
}
/** Not everything on a rule was clear: then there's none of it (work.ts). */
export const HALF = /\bnothing (?:starts it|happens) yet\b|\bI didn'?t understand\b/i;

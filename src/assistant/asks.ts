/* "Who owes me from last month?": a question about his own business goes straight to the head that looks everything up (ask/head.ts), so the voice says the same exact answer that Ask AI writes. */
import { callsHimself } from '@/people/himself';

const LEAD = /^(?:(?:and|so|ok|okay|but|now|alright|all right|well|hey|um|uh|hm|like|then|also|let'?s see|let me see|tell me|can you tell me|do you know|i want to (?:know|see)|i need to (?:know|see)|i'd like to (?:know|see)|show me|check|look|see)[,. ]+)+/i;
const ASKS = /^(?:who(?:'s|se)?|which|what(?:'s|s)?|when|where|how (?:much|many|long|often|was|is|are|did|does)|is (?:any|there|everything|anything|somebody|anybody)|are (?:any|there|we|they|all)|did|does|do (?:i|we)|has|have (?:i|we)|anything|anybody|am i|any)\b/i;
/** Follow-ups: "last week?", "and in November?", "only the late ones?" */
const AGAIN = /^(?:(?:in |on |for )?(?:last|this|next) (?:week|month|year)|today|tomorrow|yesterday|(?:on |for )?(?:sunday|monday|tuesday|wednesday|thursday)|(?:in |on )?(?:january|february|march|april|may|june|july|august|september|october|november|december)|only the|what about (?:last|this|next|today|tomorrow|yesterday|sunday|monday|tuesday|wednesday|thursday|january|november|december))\b/i;
/** About Kleegr, about the talk, or "what happens when...": that's not looked up in his lists. */
const OTHER = /\b((?:uses?|using|bought|made|built|pays? for|behind|sells?) (?:this|it|that)|kleegr|you|your|yours|yourself|the system|this system|the software|the app|this app|program|sign ?up|a demo|free demo|the raffle|the credit|set ?up|install|import|integrat\w*|connect\w*|whatsapp|can (?:it|this|that|he|she|they)|does (?:it|this|that) (?:do|work|also|cost|come|have)|(?:it|this|that|kleegr) cost|will (?:it|this)|would (?:it|this|that)|could (?:it|this)|what (?:happens|if)|what'?s (?:this|that|it)\b|what is (?:this|that|it)\b|what about|what else|what now|what do you|how (?:do|does|can|would|will) |where do i (?:see|find|click|press|go to)|(?:when|if) (?:somebody|someone|a customer|a client|he|she|they|people)\b.*\b(?:call|write|want|cancel|say|come))/i;
/** "I want every worker to get a text the evening before. Where he has to be." An order stays one, whatever question word stands behind it. */
const POLITE = '(?:(?:and|so|ok|okay|but|now|also|then|please|just|well|hey|yes|yeah|sure|alright|all right|listen)[,. ]+)*', KNOWS = '(?! (?:to )?(?:know|see|hear|check|look|find out|understand)\\b)';
const ORDER = new RegExp(`^${POLITE}(?:(?:can|could|will|would) you (?:please |also |just )*(?!tell me|show|look|check|see|find|say|know|explain)[a-z]+|(?:i|we)(?:'d|'ll)?(?: would| also| just| really)* (?:want|need|like|wish|must|should|have to)\\b${KNOWS}|i'?d like\\b${KNOWS}|let'?s (?!see|look|check|hear|say)[a-z]+|(?:make|send|set|put|add|remind|text|write|email|call|book|change|move|cancel|create|build|give|turn|switch|invoice|bill|charge|order|take|delete|remove|start|stop|let|mark|assign|schedule|print|post|share|reschedule|confirm|fix|finish|close)\\b(?! me (?:who|what|which|how|when|where))|(?:ask|tell) (?!me\\b)[a-z]+|(?:every(?:body|one)?|each|all)\\b.*\\b(?:gets?|should|shall|must|needs?|has to|have to)\\b)`, 'i');
/** Was something ordered in what he said last? */
export const orders = (said: string) => pieces(said).slice(-3).some((x) => ORDER.test(x));
/** "And what if nobody answers at night?" wants to be seen happening. It's never a count. */
export const whatIf = (said: string) => /\b(what (?:if|happens|would happen|do(?:es)? (?:it|kleegr) do (?:when|if))|and (?:if|when) (?:nobody|no one|somebody|someone|a \w+|he|she|they|it|my|the))\b/i.test(pieces(said).slice(-2).join(' '));
const pieces = (t: string) => t.replace(/\s+/g, ' ').split(/(?<=[.?!])(?<!\b(?:Mr|Mrs|Ms|Dr|St)\.)\s+/).map((x) => x.trim()).filter(Boolean);

/** The question about his business in what he just said, or ''. */
export function asking(said: string, /** something was asked before, so a short "and last week?" is one too */ follows = false): string {
  if (/\b(on paper|in my head|in (a|my) (notebook|note ?book|spread ?sheet|excel|head)|by hand|on the wall|on a (board|whiteboard))\b/i.test(said)) return ''; // he says what he still has beside it: that gets built, not looked up
  if (orders(said) || whatIf(said) || callsHimself(said) /* "what do my customers hear when they call": he calls himself, and hears it */) return '';
  const l = pieces(said).slice(-3); for (let i = l.length - 1; i >= 0; i--) {
    const x = l[i].replace(/[\s,]+([?.!])/g, '$1'), t = x.replace(LEAD, ''); if (t.split(' ').length > 26) continue;
    const n = t.split(' ').length, again = follows && AGAIN.test(t) && n < (/^(only|what about)/i.test(t) ? 9 : 4) && !/\b(is|works|good|fine|okay|great)\b/i.test(t);
    if (!again && OTHER.test(t)) return ''; if (ASKS.test(t) && (n > 2 || (n === 2 && /^(what|who)'s /i.test(t)))) return t[0].toUpperCase() + t.slice(1).replace(/[.!]*$/, '').replace(/([^?])$/, '$1?');
    if (again) return t[0].toUpperCase() + t.slice(1).replace(/[.!]*$/, '').replace(/([^?])$/, '$1?');
  } return '';
}

/** On the one page only a plain count goes to his lists by itself, and only when it's all he wrote: "how many jobs today", "who owes me the most". "And does the tenant hear when he's coming?" went there too and came back as "I found no tenant-notification setting" (Dec 27). */
export function aSum(said: string): boolean {
  const l = pieces(said); if (l.length > 1) return false; const t = (l[0] ?? '').replace(LEAD, '').replace(/[?.!]+$/, '');
  return t.split(' ').length < 16 && !/\b(?:can|could|does|do(?! (?:i|we)\b)|will|would|should|if|when (?:he|she|they|it|somebody|someone|a|the))\b/i.test(t) && (/^how (?:many|much)\b/i.test(t) || (/^(?:who|which|what)\b/i.test(t) && /\b(?:most|best|worst|least|biggest|highest|lowest|owes?|late|overdue|unpaid|paid|behind|free|open|today|tomorrow|yesterday|(?:this|last|next) (?:week|month|year))\b/i.test(t)));
}
/** His lists say that something isn't there. That's true for the made-up lists and never for what Kleegr can do. */
export const notThere = (v: string): boolean => /\b(?:no|not a|any)\b[^.!?]{0,50}\b(?:setting|feature|option|automation|function|notification|integration)s?\b|\b(?:not|isn['\u2019]?t|aren['\u2019]?t) (?:automatic|automatically|by itself|possible|available|supported|set up|built in)\b|\b(?:doesn['\u2019]?t|does not|can['\u2019]?t|cannot|won['\u2019]?t|will not) (?:\w+ ){0,2}(?:support|send|notify|remind|text|e-?mail|automatically|automate)\b|\bbased on what I found\b|\b(?:isn['\u2019]?t|aren['\u2019]?t|not) (?:tracked|recorded|listed|kept|shown|stored)(?: anywhere)? (?:here|in|yet)\b|\bthe closest (?:I|thing I) (?:can|have)\b|\bI (?:can['\u2019]?t|cannot|couldn['\u2019]?t) (?:find|tell|see|count|show)\b/i.test(v);

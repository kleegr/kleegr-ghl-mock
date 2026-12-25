/* "Who owes me from last month?": a question about his own business goes straight to the head that looks everything up (ask/head.ts), so the voice says the same exact answer that Ask AI writes. */
const LEAD = /^(?:(?:and|so|ok|okay|but|now|alright|all right|well|hey|um|uh|hm|like|then|also|let'?s see|let me see|tell me|can you tell me|do you know|i want to know|i'd like to know|show me|check|look|see)[,. ]+)+/i;
const ASKS = /^(?:who(?:'s|se)?|which|what(?:'s|s)?|when|where|how (?:much|many|long|often|was|is|are|did|does)|is (?:any|there|everything|anything|somebody|anybody)|are (?:any|there|we|they|all)|did|does|do (?:i|we)|has|have (?:i|we)|anything|anybody|am i|any)\b/i;
/** Follow-ups: "last week?", "and in November?", "only the late ones?" */
const AGAIN = /^(?:(?:in |on |for )?(?:last|this|next) (?:week|month|year)|today|tomorrow|yesterday|(?:on |for )?(?:sunday|monday|tuesday|wednesday|thursday)|(?:in |on )?(?:january|february|march|april|may|june|july|august|september|october|november|december)|only the|what about (?:last|this|next|today|tomorrow|yesterday|sunday|monday|tuesday|wednesday|thursday|january|november|december))\b/i;
/** About Kleegr, about the talk, or "what happens when...": that's not looked up in his lists. */
const OTHER = /\b(kleegr|you|your|yours|yourself|the system|this system|the software|the app|this app|program|sign ?up|a demo|free demo|the raffle|the credit|set ?up|install|import|integrat\w*|connect\w*|whatsapp|can (?:it|this|that|he|she|they)|does (?:it|this|that) (?:do|work|also|cost|come|have)|(?:it|this|that|kleegr) cost|will (?:it|this)|would (?:it|this|that)|could (?:it|this)|what (?:happens|if)|what'?s (?:this|that|it)\b|what is (?:this|that|it)\b|what about|what else|what now|what do you|how (?:do|does|can|would|will) |where do i (?:see|find|click|press|go to)|(?:when|if) (?:somebody|someone|a customer|a client|he|she|they|people)\b.*\b(?:call|write|want|cancel|say|come))/i;
const pieces = (t: string) => t.replace(/\s+/g, ' ').split(/(?<=[.?!])\s+/).map((x) => x.trim()).filter(Boolean);

/** The question about his business in what he just said, or ''. */
export function asking(said: string, /** something was asked before, so a short "and last week?" is one too */ follows = false): string {
  if (/\b(on paper|in my head|in (a|my) (notebook|note ?book|spread ?sheet|excel|head)|by hand|on the wall|on a (board|whiteboard))\b/i.test(said)) return ''; // he says what he still has beside it: that gets built, not looked up
  const l = pieces(said).slice(-3); for (let i = l.length - 1; i >= 0; i--) {
    const x = l[i].replace(/[\s,]+([?.!])/g, '$1'), t = x.replace(LEAD, ''); if (t.split(' ').length > 26) continue;
    const n = t.split(' ').length, again = follows && AGAIN.test(t) && n < (/^(only|what about)/i.test(t) ? 9 : 4) && !/\b(is|works|good|fine|okay|great)\b/i.test(t);
    if (!again && OTHER.test(t)) return ''; if (ASKS.test(t) && (n > 2 || (n === 2 && /^(what|who)'s /i.test(t)))) return t[0].toUpperCase() + t.slice(1).replace(/[.!]*$/, '').replace(/([^?])$/, '$1?');
    if (again) return t[0].toUpperCase() + t.slice(1).replace(/[.!]*$/, '').replace(/([^?])$/, '$1?');
  } return '';
}

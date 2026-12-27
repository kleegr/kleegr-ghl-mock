/**
 * He plays his own customer on the phone, and in the middle of it he talks to the helper at the screen again: "okay stop", "how much is Kleegr?",
 * "show me the calendar", "can she do that in Spanish?", "again, but angry". Then the call is over and the helper answers that. What a
 * customer could say too ("how much is it?", "hold on a second", "show me the apartment") is left alone.
 */
import { moodOf } from './moods';

/** Small words in front that say nothing. */
const LEAD = String.raw`^(?:(?:ok(?:ay)?|alright|all right|wow|um|uh|so|and|but|well|good|great|nice|perfect|fine|thanks?|thank you|no|yes|yeah|ha+|hm+|now|please)\b[,.! ]*)*`;
const KLEEGR = String.raw`(?:kleegr|clear|klee?ger|cleger|this (?:software|program|demo|app)|the (?:software|program|demo)|your (?:software|program|ai|system))`;
const THINGS = String.raw`(?:calendar|pipelines?|board|cards?|texts?|messages?|screen|page|invoices?|bills?|contacts?|customers|automations?|menu|whole thing|whole system|call log|recording|what (?:it|she|you) (?:wrote|did|booked))`;
const OUT: RegExp[] = [
  new RegExp(`${LEAD}(?:stop|enough|that'?s enough|pause|hang up|end (?:the|this) call|(?:let'?s )?go back(?: to (?:you|the (?:screen|demo|system)|kleegr))?|(?:get|come) back to (?:me|you|the (?:screen|demo|system)|kleegr)|i'?m (?:done|finished)(?: (?:with (?:this|the call)|talking))?|never ?mind (?:this|the call))\\b(?:[ ,]*(?:now|please|here|a (?:second|minute)|for (?:a (?:second|minute)|now)|with (?:this|the call|it)|thanks?|thank you|okay|ok|the call))*[.!, ]*$`, 'i'),
  /\bkleegr\b/i,
  new RegExp(`\\b(?:how much|what does|what'?s|what is|who (?:makes|made)|where (?:do|can) i (?:get|buy)|can i (?:get|buy|have)|i want)\\b.{0,24}\\b${KLEEGR}\\b`, 'i'),
  new RegExp(`\\b(?:show|open|let me see|take me to|go to|put up)\\b.{0,24}\\b${THINGS}\\b`, 'i'),
  /\b(?:how (?:does|did)|does|can|could|will|would|did|is) (?:the ai|your ai|this ai|this thing)\b.{0,60}\?/i,
  /\b(?:how (?:does|did)|does|can|could|will|would|did) she (?:also |really |even |always )?(?:speak|talk|understand|know|remember|handle|learn|get tired|do (?:this|that) (?:at night|all day|by herself)|answer (?:every|all|the phone))\b.{0,50}\?/i,
  /\bis this (?:recorded|scripted|a recording|a script|live|a real call|for real)\b/i,
  /\b(?:you'?re|she'?s|it'?s|this is) (?:really )?(?:the ai|only a demo|just a demo)\b/i,
];
/** "Again, but this time I'm angry." */
const AGAIN = /\b(?:again|once more|one more time|another (?:one|call|customer)|next one|start over|try (?:it|one|that)|let'?s (?:do|try|hear)|now)\b/i;
/** The words he means for the helper, or nothing: then he's still the customer. */
export function stepsOut(words: string): string | undefined {
  const w = words.trim(); if (!w) return undefined;
  if (AGAIN.test(w) && moodOf(w) && /\b(?:but|with|this time|customer|caller|one|be|somebody|someone)\b/i.test(w) && !/\b(?:my|we|our)\b/i.test(w)) return w;
  return OUT.some((re) => re.test(w)) ? w : undefined;
}

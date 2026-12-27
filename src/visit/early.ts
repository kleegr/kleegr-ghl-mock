/**
 * While he's still speaking (Chaim, Dec 25: "a person should be freaked out to see that while I'm talking he's actually accomplishing stuff for me"). His words come in
 * one by one. As soon as a part of the sentence stands, because he went on with something new behind it, it happens, and the rest comes on top of it: "I'm a plumber"
 * and his Kleegr is there while he says "and I have four guys". Only what he told about himself or wants to see, everything of it can be taken back. Never a yes, a no or a
 * question, those need the whole sentence. Words only in here, so that a check can read it without the page. leads.ts does it.
 */
/** Something new begins: after a comma or a full stop, or with one of these. "And" alone isn't one ("plumbing and heating"). */
const NEW = /[.!?;,]\s+|\s+(?=(?:(?:and|but|so|because|cause|'cause|now|then|also|plus|like)\s+)*(?:i|i'm|i've|i'd|we|we're|we've|my|our|they|it's|there's|you|how|what|can|could|show|with|because|cause|but|so|mostly|mainly|here in|in|for|for example)\b)/gi;
/** The part of it that stands already: up to where something new began, and at least one whole word of that is there. */
export function front(words: string): string {
  const w = words.replace(/[’`]/g, "'").trimEnd(); let cut = 0;
  for (const m of w.matchAll(NEW)) { const behind = w.slice(m.index + m[0].length).trim().split(/\s+/).filter(Boolean); if (behind.length > 1) cut = m.index + (/^[.!?;,]/.test(m[0]) ? 1 : 0); }
  return w.slice(0, cut).trim();
}
/** He's in the middle of it: that last word needs another one behind it. "I do", and a second later "software" (his talk of Dec 25, 1:41 PM: "do" became the business). */
const OPEN = /(?:^|\s)(?:a|an|the|my|our|your|his|her|their|this|these|some|any|and|or|but|so|because|for|of|with|from|to|in|on|at|by|about|like|i|we|i'm|we're|i've|we've|it's|is|are|am|do|does|doing|working|running|selling|making|have|has|run|own|sell|make|fix|build|got|want|need|can|could|will|would|really|very|mostly|mainly|also|then|when|if|how|how (?:much|many|long|often|soon|fast)|what|called)$/i;
export const hangs = (words: string): boolean => OPEN.test(words.replace(/[’`]/g, "'").trim().replace(/,$/, ''));
/** What he goes on with right behind it, up to where something new begins: "software" after "I do", "supply store" after "I'm a plumbing". '' = he begins something new. */
export function goesOn(rest: string): string {
  const w = rest.replace(/[’`]/g, "'").replace(/^[\s,]+/, ''), m = w.search(NEW), one = (m < 0 ? w : w.slice(0, m)).replace(/[.!?;,\s]+$/, ''); NEW.lastIndex = 0;
  return !one || one.split(/\s+/).length > 6 || /^(?:and|but|so|because|i|i'm|i've|we|we're|my|our|you|it|it's|that|this|show|can|could|what|how|who|why|where|when|yes|yeah|no|nope|nah|not|nobody|ok|okay|sure|please|hello|hi|just|only|me|wait|stop)\b/i.test(one) ? '' : one;
}
/** It's about somebody else, or about what was: that opens nothing. */
/** Somebody works for him: "I have one bookkeeper" makes nobody an accountant (his third try, Dec 25, 3:33 PM). A bookkeeping office is one. */
export const employs = (w: string): boolean => /\b(?:have|has|got|hired|use|pay|with)\s+(?:just |only )?(?:a|an|one|two|three|my|\d+)\s+(?:\w+\s+)?(?:book ?keepers?|secretar(?:y|ies)|accountants?|receptionists?|office managers?|managers?|cleaning (?:lady|ladies)|lawyers?|drivers?|web ?site|partners?)\b(?!\s+(?:office|business|firm|company|practice|shop|store))/i.test(w);
export const others = (w: string): boolean => employs(w) || /\b(?:brother|father|son|daughter|wife|husband|friend|cousin|uncle|partner|neighbou?r|he|she)(?:'s|s)?\b.{0,16}\b(?:is|has|does|was|owns|runs)\b|\b(?:used to|was an? |were |ex-|former|looking for an?|need an?|know an?|not an? |isn't|ain't|if i)\b/i.test(w);
/** What else may happen before he's done, by whoever hears it without thinking (team of so many, where his leads come from): add your own `hears` here. It has to be something that can be taken back. */
export const early: { hears: ((words: string) => boolean)[] } = { hears: [] };

/** He doesn't follow, or he asks back: "what do you mean guys", "I don't understand", "it's so complicated" (his talk of Dec 25, 3:33 PM: that became "3 guys", and the tour ran on). Never an answer, never an order: everything stops and it's said simpler. */
export const lost = (words: string): boolean => {
  const w = words.toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  return /\bwhat (?:do|did|does) (?:you|that|this|it) mean\b|\bwhat (?:are|r) you (?:doing|talking|saying|showing|trying)\b|\bwhat'?s (?:going on|happening)\b|\bwhat is (?:going on|happening)\b|\bwhat am i (?:looking at|seeing)\b|\b(?:don't|do not|didn't|can't|cannot) (?:really )?(?:understand|follow|get (?:it|this|that|you))\b|\bno (?:clue|idea) what\b|\bnot sure what (?:you|this|that|i'm)\b|\b(?:so|too|very|really|it's|this is|that's) (?:\w+ )?(?:complicated|confusing)\b|\b(?:i'm|you're|you are|i am) (?:\w+ )?(?:lost|confused|confusing)\b|\byou lost me\b|\b(?:makes|make|making) no sense\b|\bdoesn't make (?:any )?sense\b/.test(w)
    && !/\b(?:customers?|they|he|she|people|my wife|workers?) (?:don't|do not|can't|doesn't|didn't|always|never)\b/.test(w);      // his customers don't understand their bill: that's his trouble, not ours
};

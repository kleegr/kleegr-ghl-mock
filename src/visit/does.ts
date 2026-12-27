/**
 * The first thing somebody says while nothing of his stands there is nearly always what he does, and hardly anybody names his trade: "I fly people to Israel, tickets, hotels", "me and my
 * brother in law, we do roofs", "People bring me their taxes", "Car lot, forty cars". Everything he says after it lands in a Kleegr that isn't his when this gets lost (CHECK MIND, Dec 25:
 * 5 of 20). `node scripts/check-trades.mjs`. Only while no trade stands there: later "we do a dinner every year" is no other business.
 */
import { others } from './early';
import { aside, asksWhat, lost } from './calm';

const LEAD = /^(?:(?:so|well|no|actually|hi|hello|hey|yeah|yes|and|but|look|listen|okay|ok|um+|uh+|see|basically|mostly|mainly|really|honestly|for me|by us|with us|you know|nu)[, ]+)+/i;
/** With whom he does it, or since when: true, and not the business. */
const WITH = /^(?:(?:(?:me|i) and my|my) [\w' -]{2,22}?(?: and (?:i|me|myself))?|(?:it'?s|we'?re|we are|it is) a (?:small |little |big )?family (?:business|company|store)|my (?:father|grandfather|father in law|uncle|husband|wife)(?:'s)? (?:started|opened|built|had|founded) (?:it|this|the (?:business|store|company))|(?:it'?s |we'?re )?(?:just |only )?(?:(?:two|three|four|five|six) (?:brothers|partners|cousins|friends|sisters|of us))|we'?re \w+ (?:brothers|partners))(?:[,.;:]\s*(?:and )?|\s+(?=(?:we|i) ))/i;
/** What he wants, saw or feels is nothing he does. */
const FEELS = "(?:need|want|like|love|hate|know|think|see|saw|came|come|went|was|were|am|had|met|heard|hear|forgot|lost|lose|told|feel|hope|wish|live|sit|walk|drive here|parked|read|guess|mean|said|say|understand|believe|remember|look|looked|tried|try|used|use|call|called|just|only|don'?t|do not|can'?t|cannot|won'?t|didn'?t|never|would|could|should|will|might|may|have to|has to|got to|gotta|already|also|still|always)";
const DOES = new RegExp(`^(?:(?:i|we|they|people|customers?|everybody|my (?:wife|husband|son|father|brother|partner))(?:'m|'re| am| are)? (?!${FEELS}\\b)[a-z]{2,}|(?:it'?s|this is) (?:an?|my|our) |my (?:business|company|store|office|shop)\\b|(?:i'?m|we'?re|we are|i am) (?:in|an?|the)\\b)`, 'i');
const GONE = /\b(?:problems?|trouble|headache|minutes?|question|idea|drink|coffee|cold|hungry|tired|appointment with|on the way|the bathroom|leaks?|leaking|broke|broken|doesn'?t work|didn'?t come|never came|from the|to the|at the|in the (?:hospital|car))\b/i;
/** What he says it is not: "not really a store", "no, not insurance, mortgages". Only what's left can be his. */
export const denied = (w: string): string => w.replace(/\b(?:not|never|nisht|nit) (?!only\b|just\b)[^,.;!?]*(?:[,.;!?]+\s*)?/gi, '').replace(/^(?:(?:no+|nah|nope|neyn|well|so|but|and)\b[, .]*)+/i, '').trim();
/** His words without who he does it with, when he says in them what he does. Nothing: he says something else. `list`: only things, "suits and hats", so his trade has to be sure in them. */
export function does(words: string): { said: string; list: boolean } | undefined {
  let w = denied(words.replace(/[’`]/g, "'").trim()).replace(LEAD, ''); const all = w; if (!w || /\?\s*$/.test(w) || w.split(/\s+/).length > 26 || lost(w) || asksWhat(w) || aside(w)) return undefined;
  const with_ = w.match(WITH); if (with_ && with_[0].length < w.length - 3) { w = w.slice(with_[0].length).replace(LEAD, '').trim(); if (!/^(?:i|we|it'?s|my|she|he)\b/i.test(w)) w = `we have ${w}`; } else if (others(w)) return undefined;
  if (DOES.test(w)) return GONE.test(w.split(/[,.;]/)[0]) ? undefined : { said: w, list: false }; return !/^(?:i|we|he|she|they|you|it|my|this|that|what|who|how|why|where|when|is|are|do|does|can|could|show|open|give|let|go|tell|nice|good|big|very|no|yes|please|thanks?|look)\b/i.test(all) && all.split(/\s+/).length < 13 && !GONE.test(all) ? { said: w, list: true } : undefined;
}
/** The thinking part heard a business in it. While nothing stands there it's nearly always right. */
export const mayBe = (words: string): boolean => { const w = words.trim(); return !w || (!lost(w) && !aside(w) && !/\?\s*$/.test(w) && !/^(?:my|the|our) (?:\w+ )?(?:brother|friend|cousin|uncle|neighbou?r|father|son|wife|husband)(?:'s)? (?:is|has|was|works|does|owns|runs)\b/i.test(w.replace(/^my (?:wife|husband) (?:has|owns|runs|does)\b/i, 'we have')) && !/\b(?:need|looking for) an?\b/i.test(w)); };

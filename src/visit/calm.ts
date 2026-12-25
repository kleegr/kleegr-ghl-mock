/**
 * "What do you mean?", "I don't understand", "it's so complicated for me" (his third try, Dec 25, 3:33 PM): everything stops, the page stays where it is, and one plain sentence
 * says what he's looking at. Nothing is changed, nothing is asked, and it goes on only when he says or presses something. `node scripts/check-calm.mjs`.
 */
import { idea, type Idea } from '@/low/idea';

const LOST = /\b(?:what do you mean|what does (?:it|that|this) mean|(?:i )?(?:don'?t|do not|didn'?t|can'?t) (?:understand|get it|follow|know what (?:you|this|that))|no (?:clue|idea) what|what (?:are you|is it|is he|are they) (?:doing|talking|saying|showing)|(?:so|too|very|really|it'?s|this is|that'?s) (?:\w+ )?(?:complicated|confusing|hard|much for me|fast for me)|confus\w+|complicated|i'?m lost|you lost me|what am i (?:looking at|seeing)|what'?s (?:this|that|going on|happening|all this)|what is (?:this|that|going on|happening|all this)|what the heck|makes no sense|slow down,? what|in plain english|explain (?:it|this|that|me)|say (?:that|it) again|what was that|come again)\b|^\W*(?:huh|what|wait,? what|excuse me|sorry|vos|vus|vos meinstu)\W*$/i;
/** He wants to know what Kleegr is, before he saw anything of his: that has its own answer. */
/** "What do I do?", "what do I press?", "where do I start?": the one thing there is to do here. Until Dec 25 that opened the page Ask AI. "What do I do with late payers?" is something else. */
const DO = /\b(?:(?:so|now|and|okay|ok),? )?(?:what (?:do|should|can|must|am) (?:i|we) (?:supposed to |have to |need to |got to )?(?:do|press|touch|push|click|tap|say)|where (?:do|should|can) (?:i|we) (?:start|begin|press|touch|push|click|tap)|how (?:do|can|should) (?:i|we) (?:start|begin|use (?:it|this|that)|do (?:it|this|that))|what now)(?: (?:here|now|first|next|exactly|with (?:it|this|that)|on (?:it|this|here)))*\W*$/i;
export const asksHow = (words: string): boolean => DO.test(words.replace(/[’`]/g, '\'').trim());
export const HOW: Record<Idea, string> = { 1: 'Press the sun, and see what happens in your day.', 2: 'Press one switch, and look up.', 3: 'Press any paper, and look up.', 4: 'Press the big button, and look up.' };
export const lost = (words: string): boolean => { const w = words.replace(/[’`]/g, '\'').trim(); return asksHow(w) || w.split(/\s+/).length < 24 && LOST.test(w) && !/\bwhat(?:'?s| is) (?:this|that|it|a|the) (?:cost|price|number|address|phone|name)\b/i.test(w); };
const PAGES: [RegExp, string][] = [
  [/^\/(?:\?|$)/, 'This page shows your whole business at one look.'], [/^\/conversations/, 'Here you read and answer every customer, in one place.'], [/^\/(?:calendars|field-services\/schedule)/, 'This is your calendar, and every job stands on it.'], [/^\/opportunities/, 'This board shows you where every job stands.'],
  [/^\/payments.*estimates/, 'These are the prices you sent to your customers.'], [/^\/payments/, 'These are your bills, the paid and the unpaid.'], [/^\/contacts/, 'This is the list of all your customers.'], [/^\/automations/, 'Here Kleegr does things for you, all by itself.'], [/^\/documents/, 'These are your papers, signed and not signed yet.'],
  [/^\/settings\/staff/, 'These are the people who work for you.'], [/^\/settings\/integrations/, 'Here Kleegr connects to the programs you already have.'], [/^\/reputation/, 'These are the reviews your customers wrote about you.'], [/^\/reporting/, 'Here you see how much money came in.'], [/^\/productivity/, 'This is the list of what everybody has to do.'], [/^\/sites/, 'This is the form people fill in on your website.'],
];
export const SIMPLE = 'Kleegr keeps your customers, jobs and bills in one place.';
/** The third time he doesn't follow: how little he has to do. */ export const EASY = 'Just say what you need, and you see it happen.';
/** What he's looking at, in one sentence. The second time in a row: what the whole thing is. */
export const plainly = (path: string, again = false): string => (again ? SIMPLE : PAGES.find(([r]) => r.test(path))?.[1] ?? SIMPLE);

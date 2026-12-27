/**
 * Four completely different ideas for the space under the desktop, in one build (Chaim, Dec 25, 3:37 PM: "Have four separate lanes. Everyone should strategize a different idea for how
 * to fill up the bottom and build it out. Let me test all four options. All four should be completely different."). Which one stands there says the address: `idea=2` behind the ? or
 * the #. Nothing said: the second, since Dec 26, 9:15 PM (Chaim: "Number two is definitely the best starting point"; 1, 3 and 4 are out, they only stand here still). It never changes while the page runs; the four small buttons on his phone's page open it anew. The show's screen has no such buttons.
 *   1  show me          src/low/one     he picks his business, one thing happens, "Show me more"
 *   2  just press       src/low/two     what he wants, on big buttons, and it happens. No talking needed
 *   3  be the customer  src/low/three   a phone: he writes to his own business, and sees above what Kleegr does with it
 *   4  just say it      src/low/four    the ball and one example of what he can say
 * Every idea is a folder of its own with one entry, `Low`. What they may use together: shared.tsx.
 */
export type Idea = 1 | 2 | 3 | 4;
export const ideaIn = (address: string): Idea => { const m = /[?#&]idea=([1-4])\b/.exec(address); return (m ? Number(m[1]) : 2) as Idea; };
const said = (globalThis as { kleegrIdea?: number }).kleegrIdea;
export const idea: Idea = said && said >= 1 && said <= 4 ? (said as Idea) : ideaIn(typeof location === 'undefined' ? '' : `${location.search ?? ''}${location.hash ?? ''}`);

/** How the AI behaves in each of them (visit/leads.ts asks it, SALES owns the numbers of it). */
export interface Way { /** 'leads': she says what comes. 'answers': only when he says something. 'silent': not a word before he presses the ball. */ speaks: 'leads' | 'answers' | 'silent'; /** Something is shown to him without his asking. */ shows: boolean }
export const WAYS: Record<Idea, Way> = { 1: { speaks: 'leads', shows: true }, 2: { speaks: 'silent', shows: false }, 3: { speaks: 'silent', shows: false }, 4: { speaks: 'answers', shows: false } };
export const way = (): Way => WAYS[idea];

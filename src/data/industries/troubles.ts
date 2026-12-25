/**
 * What bothers him, and what gets built for it on the empty screen, one piece after the other (Chaim, Dec 24, 9:07 PM: "It should be a blank
 * screen: Tell me what you want. You want this? You want that?"). Words for the AI stand in PITCH.md, the pieces in src/canvas, the plan in TROUBLES.md.
 *
 * Always the same way: the one thing that hurts, alone · Kleegr does one thing about it and somebody answers · what came of it · from now on by itself.
 * At most one new thing at a time, and no bubble he should read has more than fourteen words. Everything here is made up, and every command really does it
 * in the demo's own store: `node scripts/check-troubles.mjs` plays them all.
 */
/** Three wants that fit every business (lane 4's words, PITCH.md). They come first, before anybody asks what he does. */
export type Want = 'more' | 'paid' | 'less';
export const WANTS: { key: Want; pick: string }[] = [{ key: 'more', pick: 'More customers' }, { key: 'paid', pick: 'Get paid' }, { key: 'less', pick: 'Less headache' }];

/** One real part of Kleegr, alone and big. Names are first and last name, a deal goes by the start of its name. */
export type Sight =
  | { card: string }
  | { talk: string }
  /** The board his card stands on, with only the steps around it. */
  | { board: string; card: string }
  | { bill: string }
  /** Everybody who owes, the oldest on top. `most` lines. */
  | { owing: true; most?: number }
  /** A paper, one line and a place for the name. The newest one, or the one with these words in its title. */
  | { paper: string; title?: string }
  /** One line of his own list with what hangs on it: the house and its steps. `most` steps, the ones that are still to come. */
  | { own: string; most?: number }
  /** One day of the calendar. */
  | { day: string; who?: string }
  | { call: string }
  | { rule: string };
/** What happens in a piece, one after the other. */
export type Move =
  /** One of the AI's commands (COMMANDS.md). */
  | { do: string; with?: Record<string, unknown> }
  /** What this person answers to the next message, so that it's the same every time. */
  | { says: string; words: string }
  /** Goes on when these words stand in this person's talk, on the bill or on the paper. */
  | { until: string; most?: number };
export interface Piece { sight: Sight; moves?: Move[]; /** What a finger can do here. It does the same as the moves, and comes only once. */ touch?: 'open' | 'send' | 'sign' | 'pay' | 'drag' | 'answer' | 'remind' | 'speak' | 'switch' | 'done'; /** Whose finger that is: he's this customer for a moment. */ as?: string }
export interface Trouble {
  key: string; want: Want;
  /** On a button, when he's asked what bothers him: five words at most, and one understands it without having heard the question. */
  pick: string;
  /** How he says it himself. */
  hears: RegExp;
  /** Three or four, one after the other. */
  pieces: Piece[];
  /** "By itself, please": the rule that does it from now on. */
  itself?: string;
}
/** For one business: one trouble for each want, what only comes when he says it, and somebody who calls while he's on a ladder. */
export interface Troubles { three: [Trouble, Trouble, Trouble]; more?: Trouble[]; phone: Piece }

const CONTRACTOR: Troubles = {
  three: [
    // Diane, the attic: they don't disappear, they have one small question
    { key: 'quiet', want: 'more', pick: 'They don\'t answer me', itself: 'Estimate, no answer',
      hears: /disappear|ghost|never (call|hear)|don'?t (hear|answer|call back|get back)|no answer|take my (price|quote)|send (a )?(price|quote|estimate)s?|went with|other guy|losing (customers|jobs|work)|more (customers|jobs|work)/i,
      pieces: [
        { sight: { card: 'Coleman, attic' }, touch: 'open' },
        { sight: { talk: 'Diane Coleman' }, touch: 'send', moves: [{ says: 'Diane Coleman', words: 'Can we do it without the bathroom for now?' }, { do: 'message.send', with: { who: 'Diane Coleman', channel: 'sms', words: 'Hi Diane, it\'s Mendy. Any questions on the attic?' } }, { until: 'without the bathroom' }] },
        { sight: { paper: 'Diane Coleman' }, touch: 'sign', as: 'Diane Coleman', moves: [{ do: 'estimate.change', with: { who: 'Diane Coleman', without: 'bathroom' } }, { do: 'paper.make', with: { who: 'Diane Coleman', kind: 'agreement', what: 'The attic', words: 'The attic, two bedrooms. $24,800.', amount: 24800 } }, { do: 'paper.sign', with: { who: 'Diane Coleman' } }, { until: 'Signed' }] },
        { sight: { board: 'Jobs', card: 'Coleman, attic' }, touch: 'drag', moves: [{ do: 'estimate.yes', with: { who: 'Diane Coleman' } }] },
      ] },
    // Sarah's deck, then Avrumy, who never agreed to the heated floor. He signed
    { key: 'pay', want: 'paid', pick: 'They don\'t pay me', itself: 'Invoice isn\'t paid',
      hears: /pay|paid|owe|money|bill|invoice|collect|chas|check'?s? in the mail/i,
      pieces: [
        { sight: { bill: 'Sarah Hirsch' }, touch: 'open' },
        { sight: { talk: 'Sarah Hirsch' }, touch: 'send', moves: [{ do: 'invoice.remind', with: { who: 'Sarah Hirsch', how: 'text', words: 'Hi Sarah, the deck is still open:' } }, { until: 'Paid $7,850' }] },
        { sight: { owing: true, most: 5 }, touch: 'remind', moves: [{ do: 'invoice.remind', with: { sure: 'yes' } }, { until: 'heated floor!' }] },
        { sight: { paper: 'Avrumy Green', title: 'heat under the floor' }, moves: [{ says: 'Avrumy Green', words: 'Oh. You\'re right, I signed that.' }, { do: 'message.send', with: { who: 'Avrumy Green', words: 'Hi Avrumy, here\'s your paper: heat under the floor, $1,150, signed.' } }, { until: 'I signed that' }, { do: 'invoice.paid', with: { who: 'Avrumy Green', how: 'card' } }] },
      ] },
    // Steven's truck: the headache is everybody one has to call after it
    { key: 'subs', want: 'less', pick: 'My guys don\'t show up', itself: 'We come tomorrow',
      hears: /\bsubs?\b|show up|no.?show|plumber|electrician|tile (guy|man)|\bcrew\b|my (guys|men|workers)|\blate\b|schedule|waiting (for|on)|who'?s where|delay|headache|nobody tells/i,
      pieces: [
        { sight: { talk: 'Steven Walsh' }, touch: 'answer', moves: [{ do: 'house.off', with: { who: 'Steven', job: 'Weiss' } }, { until: 'truck broke down' }] },
        { sight: { own: 'Weiss, kitchen', most: 4 }, touch: 'drag' },
        { sight: { talk: 'Shmuel Weiss' }, touch: 'answer', as: 'Shmuel Weiss', moves: [{ until: 'Good to know' }] },
      ] },
  ],
  more: [
    // the sink that moves for the third time
    { key: 'extras', want: 'paid', pick: 'Extras nobody pays for',
      hears: /extras?\b|chang(e|es|ed) (his|her|their|my)? ?mind|change orders?|in the middle|one more thing|never (signed|agreed)/i,
      pieces: [
        { sight: { talk: 'Shmuel Weiss' }, moves: [{ do: 'message.comes-in', with: { who: 'Shmuel Weiss', words: 'Can the sink go into the island?', channel: 'whatsapp' } }] },
        { sight: { paper: 'Shmuel Weiss' }, touch: 'sign', as: 'Shmuel Weiss', moves: [{ do: 'house.change', with: { job: 'Weiss', what: 'sink into the island', price: 1850 } }, { until: 'Signed' }] },
        { sight: { talk: 'Frank Castello' }, moves: [{ until: 'Signed. What day' }] },
      ] },
  ],
  // she has the price in writing, wants to know it again, and nobody has to come down from the ladder
  phone: { sight: { call: 'Rachel Neuman' }, touch: 'speak', as: 'Rachel Neuman', moves: [{ do: 'call.comes-in', with: { who: 'Rachel Neuman', why: 'Hi, it\'s Rachel. How much was the kitchen again?', answered: 'ai' } }] },
};
/** By the business's key in INDUSTRIES. Contractors first, the others come after Chaim has seen the first visit. */
export const TROUBLES: Record<string, Troubles> = { construction: CONTRACTOR };
export const troublesOf = (trade?: string): Troubles | undefined => (trade ? TROUBLES[trade] : undefined);
/** Which one he means when he says it his own way. */
export const troubleIn = (words: string, trade = 'construction'): Trouble | undefined => { const t = TROUBLES[trade]; return t && [...(t.more ?? []), ...t.three].find((x) => x.hears.test(words)); };
/** The one he picked with a want. */
export const troubleFor = (want: Want, trade = 'construction'): Trouble | undefined => TROUBLES[trade]?.three.find((x) => x.want === want);

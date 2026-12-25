/**
 * What bothers him, and what gets built for it on the empty screen, one piece after the other (Chaim, Dec 24, 9:07 PM: "It should be a blank
 * screen: Tell me what you want. You want this? You want that?"). Words for the AI stand in PITCH.md, the pieces in src/canvas, the plan in TROUBLES.md.
 *
 * Always the same way: the one thing that hurts, alone · Kleegr does one thing about it and somebody answers · what came of it · from now on by itself.
 * At most one new thing at a time, and no bubble he should read has more than fourteen words. Everything here is made up, and every command really does it
 * in the demo's own store: `node scripts/check-troubles.mjs` plays them all.
 */
/** Three wants that fit every business. They come first, before anybody asks what he does. */
export type Want = 'lose' | 'paid' | 'day';
export const WANTS: { key: Want; pick: string }[] = [{ key: 'lose', pick: 'Stop losing customers' }, { key: 'paid', pick: 'Get paid' }, { key: 'day', pick: 'Get my day under control' }];

/** One real part of Kleegr, alone and big. Names are first and last name, a deal goes by the start of its name. */
export type Sight =
  | { card: string }
  | { talk: string }
  /** The board his card stands on, with only the steps around it. */
  | { board: string; card: string }
  | { bill: string }
  /** Everybody who owes, the oldest on top. `most` lines. */
  | { owing: true; most?: number }
  /** A paper, one line and a place for the name. */
  | { paper: string }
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
  /** On the button, four words at most, and one understands it without having heard the question. */
  pick: string;
  /** How he says it himself. */
  hears: RegExp;
  pieces: Piece[];
  /** One more that fits, when he wants to go on. */
  then?: Piece;
}
/** For one business: the three to pick from, and what only comes when he says it. */
export interface Troubles { three: [Trouble, Trouble, Trouble]; more?: Trouble[] }

const CONTRACTOR: Troubles = {
  three: [
    { key: 'disappear', want: 'lose', pick: 'They don\'t answer me', hears: /disappear|ghost|never hear|don'?t (hear|answer|call back|get back)|no answer|take my price|send (a )?(price|quote|estimate)s?|went with|other guy|losing (customers|jobs|work)/i,
      pieces: [
        { sight: { card: 'Coleman, attic' }, touch: 'open' },
        { sight: { talk: 'Diane Coleman' }, moves: [{ says: 'Diane Coleman', words: 'Looks good. Where do I sign?' }, { do: 'message.send', with: { who: 'Diane Coleman', channel: 'sms', words: 'Hi Diane, any questions on the estimate?' } }, { until: 'Where do I sign?' }], touch: 'send' },
        { sight: { paper: 'Diane Coleman' }, moves: [{ do: 'paper.make', with: { who: 'Diane Coleman', kind: 'agreement', what: 'The attic', words: 'The attic: two bedrooms and a bathroom. $31,500.', amount: 31500 } }, { do: 'paper.sign', with: { who: 'Diane Coleman' } }, { until: 'Signed' }], touch: 'sign', as: 'Diane Coleman' },
        { sight: { board: 'Jobs', card: 'Coleman, attic' }, moves: [{ do: 'estimate.yes', with: { who: 'Diane Coleman' } }], touch: 'drag' },
      ],
      then: { sight: { call: 'Rachel Neuman' }, moves: [{ do: 'call.comes-in', with: { who: 'Rachel Neuman', why: 'Hi, it\'s Rachel. How much was the kitchen again?', answered: 'ai' } }], touch: 'speak', as: 'Rachel Neuman' } },
    { key: 'pay', want: 'paid', pick: 'They don\'t pay me', hears: /pay|paid|owe|money|bill|invoice|collect|chas|late payment|check'?s? in the mail/i,
      pieces: [
        { sight: { bill: 'Sarah Hirsch' }, touch: 'open' },
        { sight: { talk: 'Sarah Hirsch' }, moves: [{ do: 'invoice.remind', with: { who: 'Sarah Hirsch', how: 'text', words: 'Hi Sarah, the deck is still open.' } }, { until: 'Paid $7,850' }], touch: 'pay', as: 'Sarah Hirsch' },
        { sight: { owing: true, most: 6 }, moves: [{ do: 'invoice.remind', with: { sure: 'yes' } }, { until: 'Paid $' }], touch: 'remind' },
      ],
      then: { sight: { rule: "Invoice isn't paid" }, touch: 'switch' } },
    { key: 'subs', want: 'day', pick: 'My guys don\'t show up', hears: /\bsubs?\b|show up|no.?show|plumber|electrician|tile (guy|man)|\bcrew\b|my (guys|men|workers)|late|schedule|waiting (for|on)|who'?s where|delay/i,
      pieces: [
        { sight: { own: 'Weiss, kitchen', most: 4 }, touch: 'open' },
        { sight: { talk: 'Steven Walsh' }, moves: [{ do: 'house.off', with: { who: 'Steven', job: 'Weiss', words: 'Can\'t come Wednesday, my truck broke down. Thursday?' } }, { until: 'truck broke down' }] },
        { sight: { own: 'Weiss, kitchen', most: 4 }, touch: 'drag' },
        { sight: { talk: 'Shmuel Weiss' }, moves: [{ until: 'Good to know' }], touch: 'answer', as: 'Shmuel Weiss' },
      ],
      then: { sight: { rule: 'Insurance paper ends' }, touch: 'switch' } },
  ],
  more: [
    { key: 'extras', want: 'paid', pick: 'They want extras for free', hears: /extra|chang(e|es|ed) (his|her|their|my)? ?mind|change orders?|in the middle|on top|one more thing|never signed/i,
      pieces: [
        { sight: { talk: 'Shmuel Weiss' }, moves: [{ do: 'message.comes-in', with: { who: 'Shmuel Weiss', words: 'Can the sink go into the island?', channel: 'whatsapp' } }] },
        { sight: { paper: 'Shmuel Weiss' }, moves: [{ do: 'house.change', with: { job: 'Weiss', what: 'sink into the island', price: 1850 } }, { until: 'Signed' }], touch: 'sign', as: 'Shmuel Weiss' },
        { sight: { own: 'Weiss, kitchen', most: 4 }, touch: 'open' },
      ] },
  ],
};
/** By the business's key in INDUSTRIES. Contractors first, the others come after Chaim has seen the first visit. */
export const TROUBLES: Record<string, Troubles> = { construction: CONTRACTOR };
export const troublesOf = (trade?: string): Troubles | undefined => (trade ? TROUBLES[trade] : undefined);
/** Which one he means when he says it his own way. */
export const troubleIn = (words: string, trade = 'construction'): Trouble | undefined => { const t = TROUBLES[trade]; return t && [...(t.more ?? []), ...t.three].find((x) => x.hears.test(words)); };

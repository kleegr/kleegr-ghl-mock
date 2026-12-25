import { electricians } from './visits/electricians';
import { PROPERTY } from './visits/property-management';
import { homeServices } from './visits/home-services';
import { DEMO, ELSE, PHONE } from './visits/words';
import { madeOf } from './made/now';
import { FROM_CASES } from './cases/story';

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
  | { board: string; card: string; /** The step beside it: where it goes. */ to?: string }
  | { bill: string }
  /** Everybody who owes, the oldest on top. `most` lines. */
  | { owing: true; most?: number }
  /** A paper, one line and a place for the name. The newest one, or the one with these words in its title. */
  | { paper: string; title?: string; /** Words of the one paragraph that counts. */ line?: string }
  /** One line of his own list with what hangs on it: the house and its steps. `most` steps, the ones that are still to come. */
  | { own: string; most?: number }
  /** One day of the calendar. */
  | { day: string; who?: string }
  /** The price that's out to this customer: its lines and the sum. What comes off, goes in front of him. */
  | { price: string }
  /** One thing of the page only his trade has: a job, an apartment, a car. `only`: which lines of it, `press`: which buttons. */
  | { thing: string; only?: string[]; press?: string[] }
  /** What stands in one line on that page: his buildings. How each box begins. */
  | { lines: string[] }
  /** The next stop on a worker's phone, with one big button: this customer gets the text. */
  | { onway: string }
  | { call: string }
  | { rule: string }
  /** Any other piece by its own name (the `pieces.tsx` of the pages): { piece: 'form.answers', args: { which: 'Free class' } } */
  | { piece: string; args?: Record<string, unknown> };
/** What happens in a piece, one after the other. */
export type Move =
  /** One of the AI's commands (COMMANDS.md). */
  | { do: string; with?: Record<string, unknown> }
  /** What this person answers to the next message, so that it's the same every time. */
  | { says: string; words: string }
  /** Goes on when these words stand in this person's talk, on the bill or on the paper. */
  | { until: string; most?: number; /** What was there when he pressed doesn't count. */ fresh?: true; /** So often: two of them pay. */ times?: number }
  /** Quiet for so many seconds: he has to be able to read it. */
  | { rest: number }
  /** A button on that thing. */
  | { press: string; on: string }
  /** Another piece comes on top of it, or the one from before comes back. */
  | { show: Sight };
/** What's said with it: lane 4's words (PITCH.md), for the AI and for whoever only touches. Nothing of it is written on the screen, only the picks. */
export interface Lines {
  /** Before it comes: what's coming. */
  first: string;
  /** When it rests and his finger is what counts: "Now you're Diane. Sign." */
  turn?: string;
  /** When it's done: what that does for him. */
  then?: string;
  /** The question that leads on. */
  asks?: string;
  /** The answers to touch. The first one is always the next step, as something to do: whoever is deaf to the question presses that one. */
  picks?: Pick[];
  /** Other words for the second time, instead of `then`. */
  or?: string[];
}
/** Where a pick leads. Nothing = to what comes next. `end` = it comes together, `else` = the empty screen again. */
export interface Pick { say: string; goes?: 'itself' | 'phone' | 'end' | 'demo' | 'else'; /** What it means for what comes: { price: 8900 }, { day: 'tomorrow at 11' } */ sets?: Record<string, string | number>; /** What it changes on the piece that stands there, in front of him, and what she says about it. After that comes what comes next. */ does?: Move[]; good?: string }
/** Under a question every pick is an answer to it. What he may say too, to go on ("text her"), stands in `also`. */
export interface Piece extends Lines {
  sight: Sight;
  /** Before it comes, she offers it and waits: "Should I text her for you?" (Chaim, Dec 25: "You want me to add this?"). None: he said yes to it with his answer to the piece before. */
  offer?: string;
  /** The yes on the button, beside "Not now". */
  yes?: string;
  also?: Pick[];
  /** Done before it comes, so that it stands there finished: the paper is written. */
  ready?: Move[];
  moves?: Move[];
  /** Nothing happens before he presses this one, here or on the piece itself. */
  press?: string;
  /** It asks nothing itself: what comes next is offered as soon as this one stands there. */
  on?: true;
  /** What a finger can do here. It does the same as the moves, and comes only once. */
  touch?: 'open' | 'send' | 'sign' | 'pay' | 'drag' | 'answer' | 'remind' | 'speak' | 'switch' | 'done';
  /** Whose finger that is: he's this customer for a moment. */
  as?: string;
}
export interface Trouble {
  key: string; want: Want;
  /** On a button, when he's asked what bothers him: five words at most, and one understands it without having heard the question. */
  pick: string;
  /** How he says it himself. */
  hears: RegExp;
  /** Three, one after the other. Then comes the phone, and then it comes together. */
  pieces: Piece[];
  /** It comes together: one picture, big, with the one move of his story. */
  end: Piece;
  /** Told short while nobody stands there: her words first, then what came of it, last the money (CHECK.md, 178). A number is one of the pieces above. */
  story?: (number | Piece)[];
  /** "By itself, please": the rule that does it from now on, or the whole piece when it's said another way. */
  itself?: string | Piece;
  /** What stands for {price}, {$price}, {day} in all of it, until he says something else. */
  his?: Record<string, string | number>;
}
/** For one business: one trouble for each want, what only comes when he says it, and somebody who calls while he's on a ladder. */
export interface Troubles { three: [Trouble, Trouble, Trouble]; more?: Trouble[]; phone: Piece }

const CONTRACTOR: Troubles = {
  three: [
    // Diane, the attic: they don't disappear, they have one small question
    { key: 'quiet', want: 'more', pick: 'They don\'t answer me', itself: 'Estimate, no answer',
      hears: /disappear|ghost|never (call|hear)|don'?t (hear|answer|call back|get back)|no answer|take my (price|quote)|send (a )?(price|quote|estimate)s?|went with|other guy|losing (customers|jobs|work)|more (customers|jobs|work)/i,
      pieces: [
        { sight: { card: 'Coleman, attic' }, touch: 'open',
          offer: 'A customer of yours went quiet. Want to see?', yes: 'Show me', first: 'Say this is Diane Coleman. She wants her attic done.', then: 'Twenty-three days ago you sent a price. And then? Nothing.', asks: 'You have some like that?', picks: [{ say: 'I have ten like that' }, { say: 'One or two' }], also: [{ say: 'Text her' }],
          or: ['Three weeks. Did anybody call her? No.'] },
        { sight: { talk: 'Diane Coleman' }, touch: 'send',
          offer: 'Should I text Diane Coleman for you?', yes: 'Yes, text Diane', first: 'Watch, I\'m texting her.', then: 'She didn\'t disappear. It was the bathroom.', asks: 'Should I take it out?', picks: [{ say: 'Take the bathroom out' }, { say: 'If it gets the job' }],
          or: ['One question. Three weeks.', 'She was waiting for you to ask.'],
          moves: [{ says: 'Diane Coleman', words: 'Can we do it without the bathroom for now?' }, { do: 'message.send', with: { who: 'Diane Coleman', channel: 'sms', words: 'Hi Diane, it\'s Mendy. Any questions on the attic?' } }, { until: 'without the bathroom' }] },
        // he said it, so he sees it go: two lines, the bathroom goes, the sum runs down. Then the paper to sign
        { sight: { price: 'Diane Coleman' }, touch: 'sign', as: 'Diane Coleman',
          first: 'Watch the price.', turn: 'Now you\'re Diane. Sign.', then: 'Thank you, Diane. Back to you.', picks: [PHONE, { say: 'By itself, please', goes: 'itself' }, DEMO],
          or: ['That was dead this morning.'],
          moves: [{ rest: 1.6 }, { do: 'estimate.change', with: { who: 'Diane Coleman', without: 'bathroom' } }, { rest: 3.8 }, { do: 'paper.make', with: { who: 'Diane Coleman', kind: 'agreement', what: 'The attic', words: 'The attic, two bedrooms. $24,800.', amount: 24800 } }, { do: 'paper.sign', with: { who: 'Diane Coleman' } }, { show: { paper: 'Diane Coleman', title: 'agreement' } }, { until: 'Signed' }] },
      ],
      end: { sight: { board: 'Jobs', card: 'Coleman, attic' }, touch: 'drag',
        offer: 'Want to see all of it together?', yes: 'Put it together', first: 'Now I put it together. Watch the attic.', then: 'Twenty-three days quiet. Now she\'s a job.', picks: [DEMO, ELSE], or: ['You see who\'s quiet, before the other guy calls her.'],
        moves: [{ rest: 1 }, { do: 'estimate.yes', with: { who: 'Diane Coleman' } }] },
      story: [1, { sight: { paper: 'Diane Coleman' }, touch: 'sign', as: 'Diane Coleman', first: 'Watch the price.', turn: 'Now you\'re Diane. Sign.', then: 'Thank you, Diane. Back to you.',
        ready: [{ do: 'estimate.change', with: { who: 'Diane Coleman', without: 'bathroom' } }, { do: 'paper.make', with: { who: 'Diane Coleman', kind: 'agreement', what: 'The attic', words: 'The attic, two bedrooms. $24,800.', amount: 24800 } }, { do: 'paper.sign', with: { who: 'Diane Coleman' } }], moves: [{ until: 'Signed' }] },
        { sight: { bill: 'Diane Coleman' }, first: '', ready: [{ do: 'estimate.yes', with: { who: 'Diane Coleman' } }], moves: [{ until: 'Paid $' }] }] },
    // Sarah's deck, then Kevin, who never agreed to the heated floor. He signed
    { key: 'pay', want: 'paid', pick: 'They don\'t pay me', itself: 'Invoice isn\'t paid',
      hears: /pay|paid|owe|money|bill|invoice|collect|chas|check'?s? in the mail/i,
      pieces: [
        { sight: { bill: 'Sarah Hirsch' }, touch: 'open',
          offer: 'A customer still owes you. Want to see?', yes: 'Show me', first: 'Say this is Sarah Hirsch. You built her deck.', then: 'The deck is finished. The money isn\'t here.', asks: 'Do you like calling people for money?', picks: [{ say: 'I hate it' }, { say: 'My wife does it' }], also: [{ say: 'Text her' }],
          or: ['Nineteen days late. She\'s nice, so you don\'t say anything.'] },
        { sight: { talk: 'Sarah Hirsch' }, touch: 'send',
          offer: 'Should I ask Sarah for you, nicely?', yes: 'Yes, ask Sarah', first: 'Then I ask her. Nicely.', then: 'Paid. And you\'re still friends.', asks: 'You know the customer who says: I never agreed to that?', picks: [{ say: 'I know him well' }, { say: 'On every job' }], also: [{ say: 'Show me that one' }, { say: 'Who else owes me?', goes: 'end' }],
          or: ['You didn\'t ask. I did.'],
          moves: [{ do: 'invoice.remind', with: { who: 'Sarah Hirsch', how: 'text', words: 'Hi Sarah, the deck is still open:' } }, { until: 'Paid $7,850' }, { rest: 1.6 }, { show: { bill: 'Sarah Hirsch' } }] },
        { sight: { talk: 'Kevin Howard' },
          offer: 'Want to see how that ends?', yes: 'Show me that one', first: 'Here he is.', then: 'No fight. He signed, he pays.', picks: [PHONE, DEMO],
          or: ['He forgot. The paper didn\'t.'],
          moves: [{ do: 'message.comes-in', with: { who: 'Kevin Howard', words: 'Hello? Who ordered a heated floor? Not me!' } }, { rest: 2 }, { show: { paper: 'Kevin Howard', title: 'heat under the floor' } }, { rest: 3 }, { show: { talk: 'Kevin Howard' } }, { says: 'Kevin Howard', words: 'Oh. You\'re right, I signed that.' }, { do: 'message.send', with: { who: 'Kevin Howard', words: 'Hi Kevin, here\'s your paper: heat under the floor, $1,150, signed.' } }, { until: 'I signed that' }] },
      ],
      end: { sight: { owing: true, most: 5 }, touch: 'remind', press: 'Remind them all',
        offer: 'Want to see everybody who\'s late?', yes: 'Yes, all of them', first: 'Now everybody who\'s late. One press.', then: 'You didn\'t call anybody.', picks: [DEMO, ELSE], or: ['That\'s all yours. It just isn\'t here yet.'],
        ready: [{ do: 'invoice.paid', with: { who: 'Kevin Howard', how: 'card' } }], moves: [{ do: 'invoice.remind', with: { sure: 'yes' } }, { until: 'Paid $', fresh: true, times: 2 }] },
      story: [0, 1] },
    // Steven's truck: the headache is everybody one has to call after it
    { key: 'subs', want: 'less', pick: 'My guys don\'t show up', itself: 'We come tomorrow',
      hears: /\bsubs?\b|show up|no.?show|plumber|electrician|tile (guy|man)|\bcrew\b|my (guys|men|workers)|\blate\b|schedule|waiting (for|on)|who'?s where|delay|headache|nobody tells/i,
      pieces: [
        { sight: { talk: 'Steven Walsh' }, touch: 'answer',
          offer: 'Want to see a day when a worker doesn\'t come?', yes: 'Show me', first: 'You know this text.', then: 'There\'s always a truck.', asks: 'How many people do you call now?', picks: [{ say: 'Three, four people' }, { say: 'I lost count' }], also: [{ say: 'Move the days' }],
          or: ['This one everybody has on his phone.'],
          moves: [{ do: 'message.comes-in', with: { who: 'Steven Walsh', words: 'Can\'t make it for the tile, my truck broke down. One day later ok?', channel: 'whatsapp' } }] },
        { sight: { own: 'Weiss, kitchen', most: 3 }, touch: 'drag',
          offer: 'Should I move the days for you?', yes: 'Move the days', first: 'Watch the days.', then: 'He moves, everybody after him moves.', asks: 'Should they all get a text?', picks: [{ say: 'Text them all' }, { say: 'Of course' }],
          or: ['One truck, and your whole week walks.'],
          moves: [{ rest: 1.4 }, { do: 'house.move', with: { job: 'Weiss', step: 'tile', days: 1, tell: 'later' } }, { rest: 0.8 }] },
        { sight: { talk: 'Shmuel Weiss' }, touch: 'answer', as: 'Shmuel Weiss',
          first: 'They all get a text. Now look at Weiss, the customer.', then: 'He knew it before he could call you.', picks: [PHONE, DEMO],
          or: ['Now he calls you to say thank you.'],
          ready: [{ says: 'Shmuel Weiss', words: 'Good to know, thank you.' }, { do: 'house.tell', with: { job: 'Weiss' } }, { rest: 2 }], moves: [{ until: 'Good to know' }] },
      ],
      end: { sight: { own: 'Weiss, kitchen', most: 3 }, touch: 'open',
        offer: 'Want all your jobs on one page?', yes: 'Put it together', first: 'Now all your jobs, on one page.', then: 'One truck. Three texts went out. You wrote none.', picks: [DEMO, ELSE],
        moves: [{ do: 'house.open', with: { job: 'Weiss' } }] } },
  ],
  more: [
    // the sink that moves for the third time
    { key: 'extras', want: 'paid', pick: 'Extras nobody pays for', his: { price: 1850 },
      hears: /extras?\b|chang(e|es|ed) (his|her|their|my)? ?mind|change orders?|in the middle|one more thing|never (signed|agreed)|in my head/i,
      pieces: [
        { sight: { talk: 'Shmuel Weiss' },
          offer: 'Want to see an extra that gets paid?', yes: 'Show me', first: 'Here comes Weiss. Middle of the kitchen.', then: 'Third time this sink moved.', asks: 'What do you take for that?', picks: [{ say: '$1,850' }, { say: '$1,200' }, { say: '$2,500' }],
          moves: [{ do: 'message.comes-in', with: { who: 'Shmuel Weiss', words: 'Can the sink go into the island?', channel: 'whatsapp' } }] },
        { sight: { paper: 'Shmuel Weiss' }, touch: 'sign', as: 'Shmuel Weiss',
          first: 'Then he gets it on paper. Now.', turn: 'Now you\'re Weiss. Sign.', then: 'Signed. Before anybody picked up a wrench. Back to you.', picks: [{ say: 'Tell my plumber' }],
          ready: [{ do: 'house.change', with: { job: 'Weiss', what: 'sink into the island', price: '{price}' } }],
          moves: [{ until: 'Signed' }] },
        { sight: { talk: 'Frank Castello' },
          first: 'And only now your plumber hears it.', then: 'No signature, and the sink stays where it is.', asks: 'The last extra, who paid it? He or you?', picks: [{ say: 'I did' }, { say: 'He did' }], also: [PHONE, DEMO],
          moves: [{ until: 'Signed. What day' }] },
      ],
      end: { sight: { own: 'Weiss, kitchen', most: 3 }, touch: 'open',
        offer: 'Want to see all of it together?', yes: 'Put it together', first: 'Now I put it together.', then: 'Every extra on paper, before anybody picks up a tool.', picks: [DEMO, ELSE],
        moves: [{ do: 'house.open', with: { job: 'Weiss' } }] } },
  ],
  // she has the price in writing, wants to know it again, and nobody has to come down from the ladder
  phone: { sight: { call: 'Rachel Neuman' }, touch: 'speak', as: 'Rachel Neuman',
    first: 'One more. You\'re on a ladder, and the phone rings.', then: 'She\'s in for tomorrow at ten. And nobody got up.', asks: 'How many called you since you walked in here?', picks: [{ say: 'Two or three', goes: 'end' }, { say: 'Too many', goes: 'end' }], also: [{ say: 'Put it together', goes: 'end' }, DEMO],
    moves: [{ do: 'call.comes-in', with: { who: 'Rachel Neuman', why: 'Hi, it\'s Rachel. How much was the kitchen again?', answered: 'ai' } }] },
};
/** By the business's key in INDUSTRIES. Four are written by hand, the others tell their real cases (cases/story.ts). */
export const TROUBLES: Record<string, Troubles> = { ...FROM_CASES, construction: CONTRACTOR, 'home-services': homeServices, electricians, 'property-management': PROPERTY };
export const troublesOf = (trade?: string): Troubles | undefined => (trade ? TROUBLES[trade] ?? madeOf(trade)?.troubles() : undefined);
/** Which one he means when he says it his own way. */
export const troubleIn = (words: string, trade = 'construction'): Trouble | undefined => { const t = troublesOf(trade); const l = t ? [...(t.more ?? []), ...t.three] : [], w = words.trim().toLowerCase(); return l.find((x) => x.pick.toLowerCase() === w) ?? l.find((x) => x.hears.test(words)); };
/** The one he picked with a want. */
export const troubleFor = (want: Want, trade = 'construction'): Trouble | undefined => troublesOf(trade)?.three.find((x) => x.want === want);

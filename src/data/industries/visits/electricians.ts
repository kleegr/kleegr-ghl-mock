/** Electricians: a visit (PITCH.md, "Electricians"). Diane said half, the inspector holds the money, and at ten to nine at night a panel is warm. */
import type { Troubles } from '../troubles';
import { BY_ITSELF, DEMO, ELSE, hears, LATE, PHONE } from './words';

export const electricians: Troubles = {
  three: [
    { key: 'half', want: 'more', pick: 'They don\'t answer me', itself: 'Price, no answer', his: { price: 3900 }, hears: hears('more'),
      pieces: [
        { sight: { card: 'Coleman, charger and panel' }, touch: 'open',
          offer: 'A customer of yours went quiet. Want to see?', yes: 'Show me', first: 'Say this is Diane Coleman. A new panel, and a car charger.', then: 'Seventeen days ago you sent a price. And then? Nothing.', asks: 'You have some like that?', picks: [{ say: 'Too many' }, { say: 'One or two' }], also: [{ say: 'Text her' }], or: ['Two and a half weeks. Did anybody call her? No.'] },
        { sight: { talk: 'Diane Coleman' }, touch: 'send',
          offer: 'Should I text Diane Coleman for you?', yes: 'Yes, text Diane', first: 'Watch, I\'m texting her.', then: 'She didn\'t say no. She said half.', asks: 'The panel alone, how much?', picks: [{ say: '$3,900', sets: { price: 3900 } }, { say: '$4,200', sets: { price: 4200 } }], or: ['One question. Two and a half weeks.'],
          moves: [{ says: 'Diane Coleman', words: 'Can I do the panel now, and the charger in the spring?' }, { do: 'message.send', with: { who: 'Diane Coleman', channel: 'sms', words: 'Hi Diane, it\'s Mendy. Any questions on the panel?' } }, { until: 'in the spring' }] },
        { sight: { price: 'Diane Coleman' }, touch: 'sign', as: 'Diane Coleman',
          first: 'Watch the price.', turn: 'Now you\'re Diane. Sign.', then: 'Half now, the other half in spring. Back to you.', picks: [PHONE, BY_ITSELF, DEMO], or: ['That was dead this morning.'],
          moves: [{ rest: 1.6 }, { do: 'estimate.change', with: { who: 'Diane Coleman', without: 'charger', amount: '{price}' } }, { rest: 3.2 }, { do: 'paper.make', with: { who: 'Diane Coleman', kind: 'agreement', what: 'The new panel', words: 'A new panel, 200 amps, with the permit. {$price}.', amount: '{price}' } }, { do: 'paper.sign', with: { who: 'Diane Coleman' } }, { show: { paper: 'Diane Coleman', title: 'agreement' } }, { until: 'Signed' }] },
      ],
      end: { sight: { board: 'Jobs', card: 'Coleman, charger and panel' }, touch: 'drag',
        offer: 'Want to see all of it together?', yes: 'Put it together', first: 'Now I put it together. Watch the panel.', then: 'Seventeen days quiet. Now she\'s a job.', picks: [DEMO, ELSE], or: ['You see who\'s quiet, before the other guy calls her.'],
        moves: [{ rest: 1 }, { do: 'estimate.yes', with: { who: 'Diane Coleman' } }] } },
    // the work is done, and the money waits for one man with a stamp. Then the freezer: he signed that the power goes off
    { key: 'inspector', want: 'paid', pick: 'My money takes forever', itself: 'Invoice isn\'t paid', hears: hears('paid', 'inspector|inspection|permit|the town|forever'),
      pieces: [
        { sight: { thing: 'Goldberger, kitchen', only: ['Price', 'Paid'], press: ['It passed'] }, touch: 'open',
          offer: 'Want to see a job that waits for the inspector?', yes: 'Show me', first: 'Say this is Goldberger\'s kitchen. The work is done.', then: 'The money isn\'t here. One man has to come and look.', asks: 'How many of those do you have?', picks: [{ say: 'Three or four' }, { say: 'Too many' }], also: [{ say: 'He was here' }] },
        { sight: { thing: 'Goldberger, kitchen', only: ['Price', 'Paid'], press: ['It passed'] }, press: 'It passed',
          offer: 'Want to see the day the inspector comes?', yes: 'Show me that day', first: 'Say the inspector was here. Press It passed.', turn: 'Go ahead, press it.', then: 'Passed, and billed in the same minute.', asks: 'And the customer who complains?', picks: [{ say: 'Show me that one' }, { say: 'I know him well' }], also: [{ say: 'Who else owes me?', goes: 'end' }],
          ready: [{ says: 'Leah Goldberger', words: 'Just paid it. Finally light in my kitchen!' }],
          moves: [{ press: 'It passed', on: 'Goldberger, kitchen' }, { rest: 1.2 }, { show: { talk: 'Leah Goldberger' } }, { until: 'Paid $1,600' }, { rest: 1.6 }, { show: { bill: 'Leah Goldberger' } }] },
        { sight: { talk: 'Kevin Howard' },
          offer: 'Want to see how a complaint ends?', yes: 'Show me that one', first: 'This one wants four hundred dollars. For his meat.', then: 'He read it, and he signed it.', asks: 'Do all of yours sign that?', picks: [{ say: 'I wish' }, { say: 'They all do' }], also: [PHONE, DEMO], or: ['He forgot. The paper didn\'t.'],
          moves: [{ rest: 2.4 }, { show: { paper: 'Kevin Howard', title: 'freezer', line: 'power is off' } }, { rest: 3.4 }, { show: { talk: 'Kevin Howard' } }, { says: 'Kevin Howard', words: 'You\'re right. I should have kept it closed.' }, { do: 'message.send', with: { who: 'Kevin Howard', channel: 'sms', words: 'Hi Kevin, it\'s in your paper: the power is off from 8 to 2.' } }, { until: 'kept it closed' }] },
      ],
      end: LATE },
    // first she's safe, then she knows the price, then his man comes. Never a hand on the panel
    { key: 'warm', want: 'less', pick: 'Emergencies at night', his: { price: 245 }, hears: hears('less', 'no power|dark|sparks?|on call'),
      pieces: [
        { sight: { talk: 'Malky Stern' },
          offer: 'Want to see a call at ten to nine at night?', yes: 'Show me', first: 'Say it\'s Sunday, ten to nine at night.', then: 'This one can\'t wait.', asks: 'Who tells the customer what to do?', picks: [{ say: 'Me, I hope' }, { say: 'Nobody, at night' }], also: [{ say: 'Answer her' }],
          ready: [{ do: 'automation.switch', with: { name: 'No power', on: 'no' } }], moves: [{ do: 'message.comes-in', with: { who: 'Malky Stern', words: 'Half the house is dark and the panel is warm', channel: 'whatsapp' } }] },
        { sight: { talk: 'Malky Stern' }, touch: 'send',
          offer: 'Should Malky get an answer right away?', yes: 'Yes, answer Malky', first: 'She gets an answer. Now.', then: 'First she\'s safe. Then comes your man.', asks: 'What do you take at night?', picks: [{ say: '$245', sets: { price: 245 } }, { say: '$195', sets: { price: 195 } }],
          ready: [{ do: 'automation.switch', with: { name: 'No power', on: 'yes' } }],
          moves: [{ says: 'Malky Stern', words: 'We\'re all outside. They\'re on the way. Thank you!' }, { do: 'message.send', with: { who: 'Malky Stern', channel: 'whatsapp', words: 'Don\'t touch the panel. Everybody out, call 911. Yossi calls you now.' } }, { until: 'all outside' }] },
        { sight: { talk: 'Malky Stern' }, touch: 'send',
          first: 'And the price, before he rings the bell.', then: 'No surprise, no argument.', asks: 'And if she calls instead?', picks: [PHONE, { say: 'I pick up', goes: 'phone' }], also: [DEMO],
          moves: [{ says: 'Malky Stern', words: 'That\'s fine. Just come!' }, { do: 'message.send', with: { who: 'Malky Stern', channel: 'whatsapp', words: 'Yossi is on the way. It\'s {$price} at night.' } }, { until: 'Just come' }] },
      ],
      end: { sight: { board: 'Service calls', card: 'Stern, warm panel', to: 'On the way' }, touch: 'drag',
        offer: 'Want all your calls on one page?', yes: 'Put it together', first: 'Now all your calls, on one page.', then: 'You were at supper. She was safe.', picks: [DEMO, ELSE],
        ready: [{ do: 'deal.add', with: { who: 'Malky Stern', what: 'warm panel', amount: '{price}', board: 'Service calls', step: 'Called in' } }],
        moves: [{ rest: 1 }, { do: 'deal.move', with: { who: 'Stern, warm panel', step: 'On the way' } }] } },
  ],
  phone: { sight: { call: 'Esty Lefkowitz' }, touch: 'speak', as: 'Esty Lefkowitz',
    first: 'And when they call? Say you\'re up on a ladder.', then: 'She\'s in, and nobody got off the ladder.', asks: 'How many called you since you walked in here?', picks: [{ say: 'Two or three', goes: 'end' }, { say: 'Too many', goes: 'end' }], also: [{ say: 'Put it together', goes: 'end' }, DEMO],
    moves: [{ do: 'call.comes-in', with: { who: 'Esty Lefkowitz', why: 'Hi, it\'s Esty. Two outlets in my kitchen don\'t work.', answered: 'ai' } }] },
};

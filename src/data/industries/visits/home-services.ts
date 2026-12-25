/** Heating and plumbing: a visit (PITCH.md, "Home services"). Diane waits for a winter price, Tom wants the man back for free, and Chany's emergency is a switch. */
import type { Troubles } from '../troubles';
import { BY_ITSELF, DEMO, ELSE, hears, LATE, PHONE } from './words';

export const homeServices: Troubles = {
  three: [
    { key: 'winter', want: 'more', pick: 'They don\'t answer me', itself: 'New unit, no answer', his: { price: 8900 }, hears: hears('more'),
      pieces: [
        { sight: { card: 'Coleman, air conditioner' }, touch: 'open',
          offer: 'A customer of yours went quiet. Want to see?', yes: 'Show me', first: 'Say this is Diane Coleman. Upstairs it never gets cool.', then: 'Twenty-six days ago you sent a price. And then? Nothing.', asks: 'You have some like that?', picks: [{ say: 'I have ten like that' }, { say: 'One or two' }], also: [{ say: 'Text her' }], or: ['Almost four weeks. Did anybody call her? No.'] },
        { sight: { talk: 'Diane Coleman' }, touch: 'send',
          offer: 'Should I text Diane Coleman for you?', yes: 'Yes, text Diane', first: 'Watch, I\'m texting her.', then: 'She didn\'t disappear. She wants a winter price.', asks: 'What\'s your winter price?', picks: [{ say: '$8,900', sets: { price: 8900 } }, { say: 'Same price', sets: { price: 9400 } }], or: ['One question. Almost four weeks.'],
          moves: [{ says: 'Diane Coleman', words: 'Is it cheaper if I do it now, in the winter?' }, { do: 'message.send', with: { who: 'Diane Coleman', channel: 'sms', words: 'Hi Diane, it\'s Mendy. Any questions on the air conditioner?' } }, { until: 'in the winter' }] },
        { sight: { price: 'Diane Coleman' }, touch: 'sign', as: 'Diane Coleman',
          first: 'Watch the price.', turn: 'Now you\'re Diane. Sign.', then: 'You just sold an air conditioner in {month}. Back to you.', picks: [PHONE, BY_ITSELF, DEMO], or: ['That was dead this morning.'],
          moves: [{ rest: 1.6 }, { do: 'estimate.change', with: { who: 'Diane Coleman', amount: '{price}' } }, { rest: 3.2 }, { do: 'paper.make', with: { who: 'Diane Coleman', kind: 'agreement', what: 'The air conditioner', words: 'A new air conditioner upstairs, in two days. {$price}.', amount: '{price}' } }, { do: 'paper.sign', with: { who: 'Diane Coleman' } }, { show: { paper: 'Diane Coleman', title: 'agreement' } }, { until: 'Signed' }] },
      ],
      end: { sight: { board: 'New units', card: 'Coleman, air conditioner', to: 'Yes' }, touch: 'drag',
        offer: 'Want to see all of it together?', yes: 'Put it together', first: 'Now I put it together. Watch the air conditioner.', then: 'Twenty-six days quiet. Now she\'s a job.', picks: [DEMO, ELSE], or: ['You see who\'s quiet, before the other guy calls her.'],
        moves: [{ rest: 1 }, { do: 'estimate.yes', with: { who: 'Diane Coleman' } }] } },
    // the leak is closed and the bill isn't, then the one who wants the man back for free. He signed no
    { key: 'leak', want: 'paid', pick: 'They don\'t pay me', itself: 'Invoice isn\'t paid', hears: hears('paid', 'for free|broke it'),
      pieces: [
        { sight: { bill: 'Shloime Brach' }, touch: 'open',
          offer: 'A customer still owes you. Want to see?', yes: 'Show me', first: 'Say this is Shloime Brach. His leak doesn\'t leak anymore.', then: 'The pipe is closed. The bill is still open.', asks: 'Do you like calling people for money?', picks: [{ say: 'I hate it' }, { say: 'My wife does it' }], also: [{ say: 'Text him' }], or: ['Nineteen days late. And you have a truck to fill.'] },
        { sight: { talk: 'Shloime Brach' }, touch: 'send',
          offer: 'Should I ask Shloime for you, nicely?', yes: 'Yes, ask Shloime', first: 'Then I ask him. Nicely.', then: 'First the leak is closed. Now the bill is.', asks: 'You know the customer who wants you back for free?', picks: [{ say: 'I know him well' }, { say: 'Every week' }], also: [{ say: 'Show me that one' }, { say: 'Who else owes me?', goes: 'end' }], or: ['You didn\'t ask. I did.'],
          moves: [{ says: 'Shloime Brach', words: 'Sorry, hectic week. Just paid it!' }, { do: 'invoice.remind', with: { who: 'Shloime Brach', how: 'text', words: 'Hi Shloime, the leak is still open:' } }, { until: 'Paid $370' }, { rest: 1.6 }, { show: { bill: 'Shloime Brach' } }] },
        { sight: { talk: 'Tom Bennett' },
          offer: 'Want to see how that ends?', yes: 'Show me that one', first: 'This one says your man broke it.', then: 'Your man told him. He signed no.', asks: 'Does every man of yours write that down?', picks: [{ say: 'I wish' }, { say: 'They all do' }], also: [PHONE, DEMO], or: ['He forgot. The paper didn\'t.'],
          moves: [{ do: 'message.comes-in', with: { who: 'Tom Bennett', words: 'Since your visit the heat goes off. Your man broke it.', channel: 'text' } }, { rest: 2 }, { show: { paper: 'Tom Bennett', title: 'what we found', line: 'I don\'t want it' } }, { rest: 3.4 }, { show: { talk: 'Tom Bennett' } }, { says: 'Tom Bennett', words: 'I see it. Fine, put it in.' }, { do: 'message.send', with: { who: 'Tom Bennett', channel: 'sms', words: 'Hi Tom, here\'s your paper: a new pump, $385. You signed no.' } }, { until: 'put it in' }] },
      ],
      end: LATE },
    // Chany's red switch, Angela who waits for the man, and the bill that goes out from the driveway (lane 4, VISIT-2.md)
    { key: 'cold', want: 'less', pick: 'Everybody calls me', itself: 'No heat', hears: hears('less', 'calls? me|phone (never|doesn\'?t) stop|no heat|wakes? me|where (is|are) (he|they|my)|who\'?s where|show up|\\bcrew\\b|my (guys|men|techs|workers)'),
      pieces: [
        { sight: { talk: 'Chany Moskowitz' }, touch: 'answer',
          offer: 'Want to see an emergency that solves itself?', yes: 'Show me', first: 'First cold morning. This comes in.', then: 'It was the switch. You didn\'t even wake up.', asks: 'How many of those did you drive to last winter?', picks: [{ say: 'Too many' }, { say: 'One or two' }], also: [{ say: 'And when you do drive?' }], or: ['One question. That\'s the whole emergency.'],
          moves: [{ says: 'Chany Moskowitz', words: 'The switch was off! It\'s running now, thank you!!' }, { do: 'message.comes-in', with: { who: 'Chany Moskowitz', words: 'We have no heat, it\'s 58 in here and the baby is up', channel: 'whatsapp' } }, { until: 'running now' }] },
        // the next stop on Luis's phone and one big button. He's Luis for a moment
        { sight: { onway: 'Angela Russo' }, touch: 'send', press: 'On my way',
          offer: 'Should Angela know when your man is coming?', yes: 'Yes, tell Angela', first: 'Now the one who asks: where is he?', turn: 'You\'re Luis, in the van. Press.', then: 'One button in the van. She doesn\'t call you.', asks: 'The work is done. Who writes the bill?', picks: [{ say: 'My wife, at night' }, { say: 'Me, on Sunday' }], also: [{ say: 'The bill, by itself' }], or: ['She knows. So she doesn\'t call.'],
          ready: [{ says: 'Angela Russo', words: 'Great, the door is open!' }], moves: [{ do: 'job.status', with: { who: 'Angela Russo', is: 'on the way' } }, { until: 'the door is open' }] },
        { sight: { talk: 'Angela Russo' },
          offer: 'Want the bill to write itself?', yes: 'Yes, please', first: 'He\'s done. Don\'t do anything.', then: 'He\'s still in the driveway, and it\'s paid.', picks: [PHONE, DEMO], or: ['You didn\'t write it. You didn\'t send it.'],
          moves: [{ do: 'job.done', with: { who: 'Angela Russo' } }, { do: 'job.invoice', with: { who: 'Angela Russo', send: 'yes' } }, { until: 'Paid $125' }, { rest: 1.6 }, { show: { bill: 'Angela Russo' } }] },
      ],
      end: { sight: { board: 'Service calls', card: 'Loud pipes', to: 'Fixed' }, touch: 'drag',
        offer: 'Want all your calls on one page?', yes: 'Put it together', first: 'Now all your calls, on one page.', then: 'One switch, one button, one bill. And your phone was quiet.', picks: [DEMO, ELSE],
        moves: [{ rest: 1 }, { do: 'deal.move', with: { who: 'Loud pipes', step: 'Fixed' } }] } },
  ],
  // no hot water, and nobody has to come out from under the boiler
  phone: { sight: { call: 'Malky Stern' }, touch: 'speak', as: 'Malky Stern',
    first: 'You\'re under a boiler. The phone rings.', then: 'She has a time. And nobody got up.', asks: 'How many called you since you walked in here?', picks: [{ say: 'Two or three', goes: 'end' }, { say: 'Too many', goes: 'end' }], also: [{ say: 'Put it together', goes: 'end' }, DEMO],
    moves: [{ do: 'call.comes-in', with: { who: 'Malky Stern', why: 'Hi, it\'s Malky. We have no hot water.', answered: 'ai' } }] },
};

/** Heating and plumbing: a visit (PITCH.md, "Home services"). Diane waits for a winter price, Tom wants the man back for free, and Chany has no heat at ten to six. */
import type { Troubles } from '../troubles';
import { BY_ITSELF, DEMO, ELSE, hears, LATE, PHONE } from './words';

export const homeServices: Troubles = {
  three: [
    { key: 'winter', want: 'more', pick: 'They don\'t answer me', itself: 'New unit, no answer', his: { price: 8900 }, hears: hears('more'),
      pieces: [
        { sight: { card: 'Coleman, air conditioner' }, touch: 'open',
          first: 'Say this is Diane Coleman. Upstairs it never gets cool.', then: 'Twenty-six days ago you sent a price. And then? Nothing.', asks: 'You have some like that?', picks: [{ say: 'Text her' }, { say: 'I have ten like that' }], or: ['Almost four weeks. Did anybody call her? No.'] },
        { sight: { talk: 'Diane Coleman' }, touch: 'send',
          first: 'Watch, I\'m texting her.', then: 'She didn\'t disappear. She wants a winter price.', asks: 'What\'s your winter price?', picks: [{ say: '$8,900', sets: { price: 8900 } }, { say: 'Same price', sets: { price: 9400 } }], or: ['One question. Almost four weeks.'],
          moves: [{ says: 'Diane Coleman', words: 'Is it cheaper if I do it now, in the winter?' }, { do: 'message.send', with: { who: 'Diane Coleman', channel: 'sms', words: 'Hi Diane, it\'s Mendy. Any questions on the air conditioner?' } }, { until: 'in the winter' }] },
        { sight: { price: 'Diane Coleman' }, touch: 'sign', as: 'Diane Coleman',
          first: 'Watch the price.', turn: 'Now you\'re Diane. Sign.', then: 'You just sold an air conditioner in {month}. Back to you.', picks: [PHONE, BY_ITSELF, DEMO], or: ['That was dead this morning.'],
          moves: [{ rest: 1.6 }, { do: 'estimate.change', with: { who: 'Diane Coleman', amount: '{price}' } }, { rest: 3.2 }, { do: 'paper.make', with: { who: 'Diane Coleman', kind: 'agreement', what: 'The air conditioner', words: 'A new air conditioner upstairs, in two days. {$price}.', amount: '{price}' } }, { do: 'paper.sign', with: { who: 'Diane Coleman' } }, { show: { paper: 'Diane Coleman' } }, { until: 'Signed' }] },
      ],
      end: { sight: { board: 'New units', card: 'Coleman, air conditioner' }, touch: 'drag',
        first: 'Now I put it together. Watch the air conditioner.', then: 'Twenty-six days quiet. Now she\'s a job.', picks: [DEMO, ELSE], or: ['You see who\'s quiet, before the other guy calls her.'],
        moves: [{ rest: 1 }, { do: 'estimate.yes', with: { who: 'Diane Coleman' } }] } },
    // the leak is closed and the bill isn't, then the one who wants the man back for free. He signed no
    { key: 'leak', want: 'paid', pick: 'They don\'t pay me', itself: 'Invoice isn\'t paid', hears: hears('paid', 'for free|broke it'),
      pieces: [
        { sight: { bill: 'Shloime Brach' }, touch: 'open',
          first: 'Say this is Shloime Brach. His leak doesn\'t leak anymore.', then: 'The pipe is closed. The bill is still open.', asks: 'Do you like calling people for money?', picks: [{ say: 'Text him' }, { say: 'I hate it' }], or: ['Nineteen days late. And you have a truck to fill.'] },
        { sight: { talk: 'Shloime Brach' }, touch: 'send',
          first: 'Then I ask him. Nicely.', then: 'First the leak is closed. Now the bill is.', asks: 'You know the one who wants you back for free?', picks: [{ say: 'Show me that one' }, { say: 'Who else owes me?', goes: 'end' }], or: ['You didn\'t ask. I did.'],
          moves: [{ says: 'Shloime Brach', words: 'Sorry, hectic week. Just paid it!' }, { do: 'invoice.remind', with: { who: 'Shloime Brach', how: 'text', words: 'Hi Shloime, the leak is still open:' } }, { until: 'Paid $370' }, { rest: 1.6 }, { show: { bill: 'Shloime Brach' } }] },
        { sight: { talk: 'Tom Bennett' },
          first: 'This one says your man broke it.', then: 'Your man told him. He signed no.', asks: 'Does every man of yours write that down?', picks: [PHONE, { say: 'I wish' }, DEMO], or: ['He forgot. The paper didn\'t.'],
          moves: [{ do: 'message.comes-in', with: { who: 'Tom Bennett', words: 'Since your visit the heat goes off. Your man broke it.', channel: 'text' } }, { rest: 2 }, { show: { paper: 'Tom Bennett', title: 'what we found' } }, { rest: 3.4 }, { show: { talk: 'Tom Bennett' } }, { says: 'Tom Bennett', words: 'I see it. Fine, put it in.' }, { do: 'message.send', with: { who: 'Tom Bennett', channel: 'sms', words: 'Hi Tom, here\'s your paper: a new pump, $385. You signed no.' } }, { until: 'put it in' }] },
      ],
      end: LATE },
    // half the emergencies are one question, and nobody drives
    { key: 'cold', want: 'less', pick: 'Emergencies at night', hears: hears('less', 'no heat|no hot water|cold|on call|drive'),
      pieces: [
        { sight: { talk: 'Chany Moskowitz' },
          first: 'Say it\'s ten to six in the morning. You\'re asleep.', then: 'You know this one.', asks: 'What does she get from you now?', picks: [{ say: 'Answer her' }, { say: 'She waits till eight' }], or: ['And the baby is up.'],
          ready: [{ do: 'automation.switch', with: { name: 'No heat', on: 'no' } }], moves: [{ do: 'message.comes-in', with: { who: 'Chany Moskowitz', words: 'We have no heat, it\'s 58 in here and the baby is up', channel: 'whatsapp' } }] },
        { sight: { talk: 'Chany Moskowitz' }, touch: 'send',
          first: 'She gets an answer. Now.', then: 'It was the switch. Nobody got out of bed.', asks: 'How many of those did you drive to last winter?', picks: [{ say: 'Free up seven o\'clock' }, { say: 'Too many' }], or: ['One question. And you sleep.'],
          ready: [{ do: 'automation.switch', with: { name: 'No heat', on: 'yes' } }, { do: 'calendar.book', with: { who: 'Chany Moskowitz', when: 'tomorrow at 7 am', what: 'No heat', with: 'Yossi', minutes: 60 } }],
          moves: [{ says: 'Chany Moskowitz', words: 'The switch was off! It\'s running now, thank you!!' }, { do: 'message.send', with: { who: 'Chany Moskowitz', channel: 'whatsapp', words: 'You\'re first, Yossi comes at seven. Is the red switch by the stairs on?' } }, { until: 'running now' }] },
        { sight: { day: 'tomorrow' }, touch: 'drag',
          first: 'So seven o\'clock is open again.', then: 'One more customer before breakfast.', asks: 'And if they all call at once?', picks: [PHONE, DEMO],
          moves: [{ rest: 1.6 }, { do: 'calendar.cancel', with: { who: 'Chany Moskowitz', which: 'No heat' } }, { rest: 1.6 }, { do: 'calendar.move', with: { who: 'Angela Russo', when: 'tomorrow at 7 am' } }, { rest: 1 }] },
      ],
      end: { sight: { day: 'tomorrow' },
        first: 'Now I put it together. Your morning, tomorrow.', then: 'The switch was off, and nobody drove.', picks: [DEMO, ELSE] } },
  ],
  // the first cold morning: everybody calls at once
  phone: { sight: { call: 'Esty Lefkowitz' }, touch: 'speak', as: 'Esty Lefkowitz',
    first: 'First cold morning, everybody calls at once. You\'re on a job.', then: 'She\'s in, and nobody got off the ladder.', asks: 'How many called you since you walked in here?', picks: [{ say: 'Put it together', goes: 'end' }, { say: 'Too many' }, DEMO],
    moves: [{ do: 'call.comes-in', with: { who: 'Esty Lefkowitz', why: 'Hi, it\'s Esty. We have no heat since this morning.', answered: 'ai' } }] },
};
